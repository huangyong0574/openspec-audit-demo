#!/usr/bin/env node

import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const AUDIT_DIR = resolve(SCRIPT_DIR, "..");
const KIT_ROOT = resolve(AUDIT_DIR, "..");
const LEDGER_DIR = join(AUDIT_DIR, "ledger");
const EVIDENCE_DIR = join(AUDIT_DIR, "evidence");
const CONFIG_PATH = join(AUDIT_DIR, "audit.config.json");
const CONFIG = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));
const CONSOLE_DIR = join(KIT_ROOT, CONFIG.consolePath || "audit-console");
const REPORT_PATH = join(CONSOLE_DIR, "audit-report.json");
const DATA_JS_PATH = join(CONSOLE_DIR, "audit-data.js");
const RESERVED_EVENT_TYPES = new Set([
  "INTENT_SUBMITTED",
  "CHANGE_CREATED",
  "SPEC_APPROVED",
  "SPEC_DRIFT_DETECTED",
  "SOURCE_DRIFT_DETECTED",
  "BUILD_READY",
  "COMMIT_LOCKED",
  "EVAL_COMPLETED",
  "ARTIFACT_LOCKED",
  "ENV_DEPLOYED",
  "PROD_DEPLOYED",
  "PROD_ACCEPTED"
]);
const OPERATIONAL_PATHS = [
  "audit/ledger/",
  "audit/evidence/",
  "audit-console/audit-data.js",
  "audit-console/audit-report.json"
];

mkdirSync(LEDGER_DIR, { recursive: true });
mkdirSync(EVIDENCE_DIR, { recursive: true });
mkdirSync(CONSOLE_DIR, { recursive: true });

function usage(exitCode = 0) {
  const text = `
OpenSpec Audit CLI

Usage:
  audit.mjs init <change-id> --title <title> --actor <name> [--owner <name>] [--risk low|medium|high]
  audit.mjs record <change-id> <EVENT_TYPE> [--stage <stage>] [--result observed|passed|failed] [--finding <id>] [--causation <event-id>]
  audit.mjs lock-spec <change-id> <spec-path> --actor <approver> [--role <role>]
  audit.mjs ready <change-id> --actor <technical-approver> [--role <role>]
  audit.mjs lock-commit <change-id> [commit-oid] --actor <name>
  audit.mjs eval <change-id> --name <eval-name> [--type candidate|runtime] [--requirements ID1,ID2] [--finding <id>] -- <command> [args...]
  audit.mjs lock-artifact <change-id> <artifact-path> --actor <name> -- <build-command> [args...]
  audit.mjs deploy <change-id> --environment <env> --target <target> [--deployment-id <id>] [-- <command> args...]
  audit.mjs accept <change-id> --actor <name> [--role <role>]
  audit.mjs verify [change-id]
  audit.mjs build
  audit.mjs demo
  audit.mjs serve [--port 4173]

All commands append events and rebuild the read-only Audit Console.
`;
  process.stdout.write(text);
  process.exit(exitCode);
}

function parseArgs(argv) {
  const positional = [];
  const options = {};
  let commandArgs = [];
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--") {
      commandArgs = argv.slice(i + 1);
      break;
    }
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        options[key] = next;
        i += 1;
      } else {
        options[key] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, options, commandArgs };
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function sha256Buffer(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function sha256Text(text) {
  return sha256Buffer(Buffer.from(text, "utf8"));
}

function walkFiles(root, current = root) {
  const entries = readdirSync(current, { withFileTypes: true })
    .filter((entry) => ![".git", "node_modules", ".DS_Store"].includes(entry.name))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const files = [];
  for (const entry of entries) {
    const absolute = join(current, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(root, absolute));
    if (entry.isFile()) files.push(absolute);
  }
  return files;
}

function digestPath(inputPath) {
  const absolute = resolve(process.cwd(), inputPath);
  if (!existsSync(absolute)) throw new Error(`Path does not exist: ${inputPath}`);
  const stats = statSync(absolute);
  if (stats.isFile()) return sha256Buffer(readFileSync(absolute));
  if (!stats.isDirectory()) throw new Error(`Unsupported path type: ${inputPath}`);
  const hash = createHash("sha256");
  for (const file of walkFiles(absolute)) {
    const rel = relative(absolute, file).split(sep).join("/");
    hash.update(`path:${rel}\nsize:${statSync(file).size}\n`);
    hash.update(readFileSync(file));
    hash.update("\n");
  }
  return hash.digest("hex");
}

function slug(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "event";
}

function ledgerPath(changeId) {
  return join(LEDGER_DIR, `${slug(changeId)}.jsonl`);
}

function readLedger(changeId) {
  const path = ledgerPath(changeId);
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8").split(/\r?\n/).filter(Boolean).map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (error) {
      throw new Error(`Invalid JSON at ${relative(KIT_ROOT, path)}:${index + 1}: ${error.message}`);
    }
  });
}

function allLedgers() {
  return readdirSync(LEDGER_DIR)
    .filter((name) => name.endsWith(".jsonl"))
    .sort()
    .flatMap((name) => readFileSync(join(LEDGER_DIR, name), "utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse));
}

function verifyEvents(events) {
  const errors = [];
  const eventIds = new Set();
  const ledgerChangeId = events[0]?.changeId || null;
  let previousHash = null;
  for (const [index, event] of events.entries()) {
    const label = event.eventId || `line ${index + 1}`;
    if (event.schemaVersion !== 1) errors.push(`${label}: unsupported schemaVersion`);
    if (!event.eventId || eventIds.has(event.eventId)) errors.push(`${label}: missing or duplicate eventId`);
    eventIds.add(event.eventId);
    if (!event.changeId || event.changeId !== ledgerChangeId) errors.push(`${label}: inconsistent changeId`);
    if (!/^[A-Z][A-Z0-9_]*$/.test(event.eventType || "")) errors.push(`${label}: invalid eventType`);
    if (Number.isNaN(Date.parse(event.occurredAt)) || Number.isNaN(Date.parse(event.recordedAt))) errors.push(`${label}: invalid timestamp`);
    if (!["observed", "passed", "failed"].includes(event.result)) errors.push(`${label}: invalid result`);
    if (event.attributes?.dataMode !== "synthetic") {
      if (event.eventType === "SPEC_APPROVED" && (!event.object?.digest || event.anchors?.specDigest !== event.object.digest)) errors.push(`${label}: invalid Spec anchor`);
      if (event.eventType === "BUILD_READY" && !event.anchors?.specDigest) errors.push(`${label}: BUILD_READY missing specDigest`);
      if (event.eventType === "COMMIT_LOCKED" && (!event.anchors?.specDigest || event.anchors?.commitOid !== event.object?.digest || !/^[a-f0-9]{40,64}$/i.test(event.object?.digest || ""))) errors.push(`${label}: invalid Commit anchors`);
      if (event.eventType === "EVAL_COMPLETED" && (!event.anchors?.specDigest || !event.anchors?.commitOid || !event.evidence?.length)) errors.push(`${label}: Eval missing anchors or evidence`);
      if (event.eventType === "ARTIFACT_LOCKED" && (!event.anchors?.specDigest || !event.anchors?.commitOid || !event.anchors?.candidateEvalDigest || event.anchors?.artifactDigest !== event.object?.digest || !event.evidence?.length)) errors.push(`${label}: invalid Artifact provenance`);
      if (["ENV_DEPLOYED", "PROD_DEPLOYED"].includes(event.eventType) && (!event.anchors?.specDigest || !event.anchors?.commitOid || !event.anchors?.artifactDigest || !event.evidence?.length)) errors.push(`${label}: deployment missing anchors or evidence`);
      if (event.eventType === "PROD_ACCEPTED" && (!event.anchors?.specDigest || !event.anchors?.commitOid || !event.anchors?.artifactDigest || !event.anchors?.deploymentId || !event.anchors?.runtimeEvalDigest)) errors.push(`${label}: acceptance missing full anchor chain`);
    }
    if (event.previousEventHash !== previousHash) {
      errors.push(`${label}: previousEventHash mismatch`);
    }
    const { eventHash, ...unsigned } = event;
    const expected = sha256Text(canonical(unsigned));
    if (eventHash !== expected) errors.push(`${label}: eventHash mismatch`);
    for (const evidence of event.evidence || []) {
      if (/^https?:\/\//i.test(evidence.uri || "")) continue;
      const absolute = resolve(KIT_ROOT, evidence.uri || "");
      const insideKit = absolute.startsWith(`${KIT_ROOT}${sep}`);
      if (!insideKit || !existsSync(absolute) || !statSync(absolute).isFile()) {
        errors.push(`${label}: local evidence missing or outside kit (${evidence.uri || "empty uri"})`);
      } else if (digestPath(absolute) !== evidence.digest) {
        errors.push(`${label}: evidence digest mismatch (${evidence.uri})`);
      }
    }
    previousHash = eventHash;
  }
  return errors;
}

function latest(events, eventType, predicate = () => true) {
  return [...events].reverse().find((event) => event.eventType === eventType && predicate(event));
}

function git(...args) {
  const result = spawnSync("git", args, { cwd: process.cwd(), encoding: "utf8" });
  if (result.status !== 0) throw new Error((result.stderr || result.stdout || `git ${args.join(" ")} failed`).trim());
  return result.stdout.trim();
}

function sourceState() {
  const head = git("rev-parse", "HEAD^{commit}");
  const status = spawnSync("git", ["status", "--porcelain=v1", "--untracked-files=all"], { cwd: process.cwd(), encoding: "utf8" });
  if (status.status !== 0) throw new Error((status.stderr || status.stdout || "git status failed").trim());
  const lines = String(status.stdout || "").trimEnd().split(/\r?\n/).filter(Boolean);
  const dirty = lines.filter((line) => {
    let path = line.slice(3).trim().replace(/^"|"$/g, "");
    if (path.includes(" -> ")) path = path.split(" -> ").at(-1);
    return !OPERATIONAL_PATHS.some((operational) => operational.endsWith("/") ? path.startsWith(operational) : path === operational);
  });
  return { head, dirty };
}

function requireCleanSource(changeId, events, commit, actor, phase) {
  if (!commit) throw new Error(`${phase} requires a Commit locked to the current approved Spec.`);
  const state = sourceState();
  if (state.head === commit.object.digest && state.dirty.length === 0) return state;
  const previous = latest(events, "SOURCE_DRIFT_DETECTED");
  const signature = sha256Text(canonical({ expectedCommit: commit.object.digest, currentHead: state.head, dirty: state.dirty, phase }));
  let drift = previous;
  if (previous?.attributes?.signature !== signature) {
    drift = appendEvent(changeId, {
      eventType: "SOURCE_DRIFT_DETECTED",
      stage: "Code",
      actor,
      actorType: "system",
      role: "control",
      sourceSystem: "git",
      objectType: "worktree",
      objectRef: state.head,
      objectDigest: state.head,
      result: "failed",
      reasonCode: state.head !== commit.object.digest ? "HEAD_MISMATCH" : "WORKTREE_DIRTY",
      message: `${phase} rejected because the worktree does not equal the locked Commit`,
      anchors: { expectedCommitOid: commit.object.digest, currentCommitOid: state.head },
      attributes: { phase, dirty: state.dirty, signature, dataMode: "real" }
    });
    rebuildQuietly();
  }
  throw new Error(`${drift?.eventId || "SOURCE_DRIFT_DETECTED"}: source state does not equal locked Commit ${commit.object.digest}.`);
}

function isProduction(environment) {
  return ["prod", "production"].includes(String(environment || "").trim().toLowerCase());
}

function resolveChain(events) {
  const created = latest(events, "CHANGE_CREATED");
  const specApproved = latest(events, "SPEC_APPROVED", (event) => event.result === "passed");
  const specDecision = [...events].reverse().find((event) => ["SPEC_APPROVED", "SPEC_DRIFT_DETECTED"].includes(event.eventType)) || null;
  const spec = specDecision?.eventType === "SPEC_APPROVED" && specDecision.result === "passed" ? specDecision : null;
  const commit = spec ? latest(events, "COMMIT_LOCKED", (event) => event.result === "passed" && event.anchors.specDigest === spec.object.digest) : null;
  const candidateDecision = commit ? [...events].reverse().find((event) => (
    event.eventType === "EVAL_COMPLETED"
      && event.attributes.evalType !== "runtime"
      && event.anchors.specDigest === spec.object.digest
      && event.anchors.commitOid === commit.object.digest
  )) || null : null;
  const candidateEval = candidateDecision?.result === "passed" ? candidateDecision : null;
  const artifact = candidateEval ? latest(events, "ARTIFACT_LOCKED", (event) => (
    event.result === "passed"
      && event.anchors.specDigest === spec.object.digest
      && event.anchors.commitOid === commit.object.digest
      && (event.anchors.candidateEvalDigest === candidateEval.object.digest || event.attributes.dataMode === "synthetic")
  )) : null;
  const productionDecision = artifact ? [...events].reverse().find((event) => (
    ["PROD_DEPLOYED", "ROLLBACK"].includes(event.eventType)
      && (event.eventType === "ROLLBACK" || (
        event.anchors.specDigest === spec.object.digest
        && event.anchors.commitOid === commit.object.digest
        && event.anchors.artifactDigest === artifact.object.digest
      ))
  )) || null : null;
  const deployment = productionDecision?.eventType === "PROD_DEPLOYED" && productionDecision.result === "passed" ? productionDecision : null;
  const runtimeDecision = deployment ? [...events].reverse().find((event) => (
    event.eventType === "EVAL_COMPLETED"
      && event.attributes.evalType === "runtime"
      && event.anchors.specDigest === spec.object.digest
      && event.anchors.commitOid === commit.object.digest
      && event.anchors.artifactDigest === artifact.object.digest
      && event.anchors.deploymentId === deployment.attributes.deploymentId
  )) || null : null;
  const runtimeEval = runtimeDecision?.result === "passed" ? runtimeDecision : null;
  const acceptanceDecision = runtimeEval ? [...events].reverse().find((event) => (
    ["PROD_ACCEPTED", "INCIDENT"].includes(event.eventType)
      && (event.eventType === "INCIDENT" || (
        event.anchors.specDigest === spec.object.digest
        && event.anchors.commitOid === commit.object.digest
        && event.anchors.artifactDigest === artifact.object.digest
        && event.anchors.deploymentId === deployment.attributes.deploymentId
        && (event.anchors.runtimeEvalDigest === runtimeEval.object.digest || event.attributes?.dataMode === "synthetic")
      ))
  )) || null : null;
  const accepted = acceptanceDecision?.eventType === "PROD_ACCEPTED" && acceptanceDecision.result === "passed" ? acceptanceDecision : null;
  return {
    created,
    specApproved,
    specDecision,
    spec,
    commit,
    candidateDecision,
    candidateEval,
    artifact,
    productionDecision,
    deployment,
    runtimeDecision,
    runtimeEval,
    acceptanceDecision,
    accepted
  };
}

function compactOutput(text) {
  const max = Number(CONFIG.maxCapturedOutputBytes || 32768);
  const value = String(text || "");
  if (Buffer.byteLength(value, "utf8") <= max) return value;
  return `${Buffer.from(value, "utf8").subarray(0, max).toString("utf8")}\n...[truncated by audit kit]`;
}

function writeEvidence(changeId, kind, payload) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `${slug(changeId)}-${slug(kind)}-${stamp}.json`;
  const absolute = join(EVIDENCE_DIR, filename);
  writeFileSync(absolute, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return {
    uri: relative(KIT_ROOT, absolute).split(sep).join("/"),
    digest: digestPath(absolute)
  };
}

function appendEvent(changeId, input) {
  const events = readLedger(changeId);
  const recordedAt = new Date().toISOString();
  const occurredAt = input.occurredAt || recordedAt;
  if (!/^[A-Z][A-Z0-9_]*$/.test(input.eventType || "")) throw new Error(`Invalid event type: ${input.eventType || "missing"}`);
  if (Number.isNaN(Date.parse(occurredAt))) throw new Error(`Invalid occurredAt timestamp: ${occurredAt}`);
  if (!["observed", "passed", "failed"].includes(input.result || "observed")) throw new Error(`Invalid event result: ${input.result}`);
  const unsigned = {
    schemaVersion: 1,
    eventId: input.eventId || `EVT-${recordedAt.replace(/\D/g, "").slice(0, 17)}-${randomUUID().slice(0, 8)}`,
    changeId,
    eventType: input.eventType,
    stage: input.stage || "Other",
    occurredAt,
    recordedAt,
    actor: {
      type: input.actorType || "human",
      id: input.actor || "unknown",
      role: input.role || "unspecified"
    },
    sourceSystem: input.sourceSystem || "audit-cli",
    sourceEventId: input.sourceEventId || null,
    object: {
      type: input.objectType || "change",
      ref: input.objectRef || changeId,
      digest: input.objectDigest || null
    },
    result: input.result || "observed",
    reasonCode: input.reasonCode || null,
    message: input.message || "",
    evidence: input.evidence || [],
    anchors: input.anchors || {},
    attributes: input.attributes || {},
    correlationId: input.correlationId || changeId,
    causationId: input.causationId || null,
    policyVersion: input.policyVersion || "audit-minimal-v1",
    previousEventHash: events.at(-1)?.eventHash || null
  };
  const event = { ...unsigned, eventHash: sha256Text(canonical(unsigned)) };
  appendFileSync(ledgerPath(changeId), `${JSON.stringify(event)}\n`, "utf8");
  return event;
}

function runEvidenceCommand(changeId, name, commandArgs, context = {}, inspectAfter = null) {
  if (!commandArgs.length) return null;
  const [command, ...args] = commandArgs;
  const startedAt = new Date().toISOString();
  const started = Date.now();
  const execution = spawnSync(command, args, {
    cwd: process.cwd(),
    encoding: "utf8",
    env: { ...process.env, AUDIT_CHANGE_ID: changeId }
  });
  const endedAt = new Date().toISOString();
  const postContext = inspectAfter ? inspectAfter() : {};
  const evidence = writeEvidence(changeId, name, {
    schemaVersion: 1,
    changeId,
    name,
    command: [command, ...args],
    cwd: process.cwd(),
    startedAt,
    endedAt,
    durationMs: Date.now() - started,
    exitCode: execution.status,
    signal: execution.signal,
    error: execution.error?.message || null,
    stdout: compactOutput(execution.stdout),
    stderr: compactOutput(execution.stderr),
    context: { ...context, ...postContext }
  });
  return { execution, evidence, startedAt, endedAt, durationMs: Date.now() - started, postContext };
}

function requireChangeOpened(changeId, events) {
  const created = latest(events, "CHANGE_CREATED");
  if (!created) throw new Error(`No initialized Change found for ${changeId}. Run audit.mjs init first.`);
  return created;
}

function requireCurrentSpec(changeId, events, actor = "audit-cli") {
  requireChangeOpened(changeId, events);
  const spec = latest(events, "SPEC_APPROVED", (event) => event.result === "passed");
  if (!spec) throw new Error("No approved Spec digest found. Run lock-spec first.");
  const latestDecision = [...events].reverse().find((event) => ["SPEC_APPROVED", "SPEC_DRIFT_DETECTED"].includes(event.eventType));
  if (latestDecision?.eventType === "SPEC_DRIFT_DETECTED") {
    throw new Error(`${latestDecision.eventId}: previous Spec drift requires explicit re-review and a new lock-spec event.`);
  }
  let currentSpecDigest = null;
  let driftReason = "APPROVED_SPEC_MISSING";
  try {
    currentSpecDigest = digestPath(spec.object.ref);
    driftReason = "APPROVED_SPEC_CHANGED";
  } catch {
    currentSpecDigest = null;
  }
  if (currentSpecDigest !== spec.object.digest) {
    const previousDrift = latest(events, "SPEC_DRIFT_DETECTED");
    const alreadyRecorded = previousDrift
      && previousDrift.anchors?.approvedSpecDigest === spec.object.digest
      && previousDrift.anchors?.currentSpecDigest === currentSpecDigest;
    let drift = previousDrift;
    if (!alreadyRecorded) {
      drift = appendEvent(changeId, {
        eventType: "SPEC_DRIFT_DETECTED",
        stage: "Spec",
        actor,
        actorType: "system",
        role: "control",
        sourceSystem: "audit-cli",
        objectType: "spec",
        objectRef: spec.object.ref,
        objectDigest: currentSpecDigest,
        result: "failed",
        reasonCode: driftReason,
        message: currentSpecDigest
          ? "Current Spec digest no longer matches the approved digest"
          : "Approved Spec path is missing or unreadable",
        anchors: { approvedSpecDigest: spec.object.digest, currentSpecDigest }
      });
      rebuildQuietly();
    }
    throw new Error(`${drift?.eventId || "SPEC_DRIFT_DETECTED"}: Spec drift detected; re-review and run lock-spec again.`);
  }
  return spec;
}

function sourceCoverage(events) {
  const expected = ["OpenSpec", "Git", "Eval", "Artifact", "Deployment", "Acceptance"];
  const map = new Map(expected.map((name) => [name, { source: name, observed: 0, verified: 0, synthetic: 0, lastEventAt: null }]));
  const classify = (event) => {
    if (["SPEC_APPROVED", "BUILD_READY", "OPENSPEC_VERIFY_COMPLETED"].includes(event.eventType)) return "OpenSpec";
    if (event.eventType === "COMMIT_LOCKED") return "Git";
    if (event.eventType === "EVAL_COMPLETED") return "Eval";
    if (event.eventType === "ARTIFACT_LOCKED") return "Artifact";
    if (["ENV_DEPLOYED", "PROD_DEPLOYED", "ROLLBACK"].includes(event.eventType)) return "Deployment";
    if (event.eventType === "PROD_ACCEPTED") return "Acceptance";
    return null;
  };
  for (const event of events) {
    const name = classify(event);
    if (!name) continue;
    const item = map.get(name);
    item.observed += 1;
    if (event.attributes?.dataMode === "synthetic") item.synthetic += 1;
    const strong = (
      (name === "OpenSpec" && event.eventType === "SPEC_APPROVED" && Boolean(event.object?.digest))
      || (name === "Git" && /^[a-f0-9]{40,64}$/i.test(event.object?.digest || "") && Boolean(event.anchors?.specDigest))
      || (name === "Eval" && Boolean(event.evidence?.length) && Boolean(event.anchors?.specDigest) && Boolean(event.anchors?.commitOid))
      || (name === "Artifact" && Boolean(event.evidence?.length) && Boolean(event.anchors?.artifactDigest) && Boolean(event.anchors?.candidateEvalDigest))
      || (name === "Deployment" && Boolean(event.evidence?.length) && Boolean(event.anchors?.artifactDigest))
      || (name === "Acceptance" && Boolean(event.anchors?.runtimeEvalDigest) && event.actor?.id !== "unknown")
    );
    if (strong) item.verified += 1;
    item.lastEventAt = event.occurredAt;
  }
  return [...map.values()].map((item) => ({
    ...item,
    status: !item.observed ? "missing" : item.synthetic === item.observed ? "synthetic" : item.verified ? "verified" : "asserted"
  }));
}

function humanDuration(ms) {
  if (ms == null || Number.isNaN(ms)) return "—";
  const minutes = Math.max(0, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours < 24) return rest ? `${hours}h ${rest}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
}

function compileChange(changeId, events, integrityErrors = []) {
  const chain = resolveChain(events);
  const { created, specApproved, specDecision, spec, commit, candidateDecision, candidateEval, artifact, productionDecision, deployment, accepted } = chain;
  const buildReady = spec ? latest(events, "BUILD_READY", (event) => event.anchors?.specDigest === spec.object.digest || event.attributes?.dataMode === "synthetic") : null;
  const milestoneDefs = [
    { key: "change", label: "Change", event: created },
    { key: "spec", label: "Spec", event: specDecision, valid: Boolean(spec) },
    { key: "code", label: "Code", event: commit },
    { key: "test", label: "Test", event: candidateDecision, valid: Boolean(candidateEval) },
    { key: "artifact", label: "Artifact", event: artifact },
    { key: "deployment", label: "Deployment", event: productionDecision, valid: Boolean(deployment) }
  ];
  const milestones = milestoneDefs.map((definition) => {
    const event = definition.event || null;
    const valid = definition.valid ?? Boolean(event && event.result !== "failed");
    return {
      key: definition.key,
      label: definition.label,
      status: !event ? "pending" : valid ? "verified" : "failed",
      event,
      digest: event?.object?.digest || event?.attributes?.deploymentId || null
    };
  });
  for (let index = 0; index < milestones.length - 1; index += 1) {
    const current = milestones[index];
    const next = milestones[index + 1];
    const verified = current.status === "verified" && next.status === "verified";
    current.edge = current.event && next.event ? {
      fromEventId: current.event.eventId,
      toEventId: next.event.eventId,
      durationMs: new Date(next.event.occurredAt) - new Date(current.event.occurredAt),
      duration: humanDuration(new Date(next.event.occurredAt) - new Date(current.event.occurredAt)),
      verified
    } : { verified: false, durationMs: null, duration: "—" };
  }

  const evals = events.filter((event) => event.eventType === "EVAL_COMPLETED");
  const firstByName = new Map();
  for (const event of evals) if (!firstByName.has(event.attributes.evalName)) firstByName.set(event.attributes.evalName, event);
  const firstRunPassed = [...firstByName.values()].filter((event) => event.result === "passed").length;
  const failedEvents = events.filter((event) => event.result === "failed");
  const initAttrs = created?.attributes || {};
  const synthetic = initAttrs.dataMode === "synthetic";
  const findingEvents = events.filter((event) => ["SPEC_DRIFT_DETECTED", "SOURCE_DRIFT_DETECTED", "INCIDENT", "ROLLBACK", "GATE_FAILED"].includes(event.eventType) || event.result === "failed");
  const findings = findingEvents.map((failure) => {
    const findingId = failure.attributes?.findingId || failure.eventId;
    let cause = latest(events, "CAUSAL_REVIEW_COMPLETED", (event) => event.attributes?.findingId === findingId && event.causationId === failure.eventId);
    if (!cause && synthetic) cause = events.find((event) => event.eventType === "CAUSAL_REVIEW_COMPLETED" && new Date(event.occurredAt) >= new Date(failure.occurredAt));
    let improvement = cause ? latest(events, "IMPROVEMENT_RECORDED", (event) => event.attributes?.findingId === findingId && event.causationId === cause.eventId) : null;
    if (!improvement && cause && synthetic) improvement = events.find((event) => event.eventType === "IMPROVEMENT_RECORDED" && new Date(event.occurredAt) >= new Date(cause.occurredAt));
    const closure = improvement ? latest(events, "CORRECTIVE_ACTION_CLOSED", (event) => event.attributes?.findingId === findingId && event.causationId === improvement.eventId) : null;
    return {
      ...failure,
      findingId,
      findingStatus: closure ? "closed" : improvement ? "improving" : cause ? "analyzed" : "open",
      causeEventId: cause?.eventId || null,
      improvementEventId: improvement?.eventId || null,
      closureEventId: closure?.eventId || null,
      linkMode: synthetic && cause ? "synthetic-inferred" : "explicit"
    };
  });

  const coverage = sourceCoverage(events);
  const dataCompleteness = Math.round((coverage.filter((item) => item.observed).length / coverage.length) * 100);
  const evidenceStrength = Math.round((coverage.filter((item) => item.status === "verified").length / coverage.length) * 100);
  const traceNodes = [created, spec, commit, candidateEval, artifact, deployment, accepted];
  const traceCompleteness = Math.round((traceNodes.filter(Boolean).length / traceNodes.length) * 100);
  const gate = (id, label, event, passed) => ({ id, label, status: !event ? "pending" : passed ? "passed" : "failed", event: event || null });
  const gates = [
    gate("G0", "Change accepted", created, Boolean(created)),
    gate("G1", "Spec approved", specDecision, Boolean(spec)),
    gate("G2", "Build ready", buildReady, buildReady?.result === "passed"),
    gate("G3", "Candidate verified", candidateDecision, Boolean(candidateEval)),
    gate("G4", "Artifact locked", artifact, Boolean(artifact)),
    gate("G5", "Production deployed", productionDecision, Boolean(deployment)),
    gate("G6", "Production accepted", chain.acceptanceDecision, Boolean(accepted))
  ];
  const hasLinkedCause = findings.some((finding) => finding.causeEventId);
  const hasLinkedImprovement = findings.some((finding) => finding.improvementEventId || finding.closureEventId);
  const integrity = { valid: integrityErrors.length === 0, errors: integrityErrors };
  const allGatesPassed = gates.every((item) => item.status === "passed");
  const status = !integrity.valid || gates.some((item) => item.status === "failed") || (accepted && !allGatesPassed) ? "blocked" : accepted ? "accepted" : deployment ? "deployed" : commit ? "implementing" : spec ? "specified" : "proposed";

  return {
    id: changeId,
    title: initAttrs.title || changeId,
    owner: initAttrs.owner || created?.actor?.id || "unknown",
    risk: initAttrs.risk || "unclassified",
    dataMode: initAttrs.dataMode || "real",
    status,
    generatedAt: new Date().toISOString(),
    integrity,
    locks: {
      specDigest: specApproved?.object?.digest || null,
      commitOid: commit?.object?.digest || null,
      artifactDigest: artifact?.object?.digest || null,
      deploymentId: deployment?.attributes?.deploymentId || null
    },
    milestones,
    gates,
    evals,
    findings,
    sourceCoverage: coverage,
    metrics: {
      endToEndMs: created && accepted ? new Date(accepted.occurredAt) - new Date(created.occurredAt) : null,
      endToEnd: created && accepted ? humanDuration(new Date(accepted.occurredAt) - new Date(created.occurredAt)) : "—",
      traceCompleteness,
      dataCompleteness,
      evidenceStrength,
      evalPasses: evals.filter((event) => event.result === "passed").length,
      evalAttempts: evals.length,
      firstRunPassRate: firstByName.size ? Math.round((firstRunPassed / firstByName.size) * 100) : null,
      reworkCount: events.filter((event) => ["CHANGES_REQUESTED", "RESUBMITTED", "REWORK_STARTED"].includes(event.eventType) || event.result === "failed").length,
      evidenceCount: events.reduce((sum, event) => sum + (event.evidence?.length || 0), 0),
      failedEventCount: failedEvents.length
    },
    cognitiveLoop: [
      { key: "observe", label: "观", complete: Boolean(created), eventTypes: ["INTENT_SUBMITTED", "CHANGE_CREATED"] },
      { key: "review", label: "审", complete: Boolean(spec), eventTypes: ["PLAN_REVIEW_REQUESTED", "SPEC_APPROVED"] },
      { key: "verify", label: "验", complete: Boolean(candidateEval && chain.runtimeEval), eventTypes: ["EVAL_COMPLETED", "OPENSPEC_VERIFY_COMPLETED"] },
      { key: "cause", label: "因", complete: hasLinkedCause, eventTypes: ["GATE_FAILED", "INCIDENT", "CAUSAL_REVIEW_COMPLETED"] },
      { key: "improve", label: "改", complete: hasLinkedImprovement, eventTypes: ["IMPROVEMENT_RECORDED", "CORRECTIVE_ACTION_CLOSED"] }
    ],
    events
  };
}

function buildReport() {
  const events = allLedgers();
  const grouped = new Map();
  for (const event of events) {
    if (!grouped.has(event.changeId)) grouped.set(event.changeId, []);
    grouped.get(event.changeId).push(event);
  }
  const integrityErrors = [];
  const errorsByChange = new Map();
  for (const [changeId, changeEvents] of grouped) {
    const errors = verifyEvents(changeEvents);
    errorsByChange.set(changeId, errors);
    integrityErrors.push(...errors.map((error) => `${changeId}: ${error}`));
  }
  const report = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    integrity: {
      valid: integrityErrors.length === 0,
      checkedEvents: events.length,
      errors: integrityErrors
    },
    changes: [...grouped.entries()].map(([changeId, changeEvents]) => compileChange(changeId, changeEvents, errorsByChange.get(changeId) || []))
  };
  writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  writeFileSync(DATA_JS_PATH, `window.__AUDIT_DATA__ = ${JSON.stringify(report, null, 2)};\n`, "utf8");
  return report;
}

function rebuildQuietly() {
  if (existsSync(join(CONSOLE_DIR, "index.html"))) buildReport();
}

function required(value, label) {
  if (!value) throw new Error(`Missing required ${label}`);
  return value;
}

function syntheticDigest(label) {
  return sha256Text(`synthetic-demo:${label}`);
}

function seedDemo() {
  const changeId = "demo-minimal-loop";
  if (existsSync(ledgerPath(changeId))) throw new Error(`Demo ledger already exists: ${relative(KIT_ROOT, ledgerPath(changeId))}`);
  const base = new Date();
  base.setMinutes(base.getMinutes() - 164);
  const at = (minutes) => new Date(base.getTime() + minutes * 60000).toISOString();
  const specDigest = syntheticDigest("approved-spec-v1");
  const commitOid = syntheticDigest("candidate-commit").slice(0, 40);
  const artifactDigest = syntheticDigest("artifact-dist");
  const candidateEvalDigest = syntheticDigest("eval-107");
  const runtimeEvalDigest = syntheticDigest("eval-145");
  const deploymentId = `DEP-${base.toISOString().slice(0, 10).replaceAll("-", "")}-001`;
  const demo = [
    ["INTENT_SUBMITTED", "Change", 0, "observed", "提出一个可观察、可回滚的最小功能变更"],
    ["CHANGE_CREATED", "Change", 6, "observed", "OpenSpec Change 已创建"],
    ["PLAN_REVIEW_REQUESTED", "Spec", 18, "observed", "Proposal、Delta Spec、Design 与 Tasks 提交审查"],
    ["SPEC_APPROVED", "Spec", 31, "passed", "产品负责人批准精确 Spec digest"],
    ["BUILD_READY", "Govern", 36, "passed", "G2：测试计划与回滚方式已确认"],
    ["COMMIT_LOCKED", "Code", 72, "passed", "候选源码 Commit OID 已锁定"],
    ["EVAL_COMPLETED", "Test", 88, "failed", "首次候选 Eval 发现边界场景失败"],
    ["CHANGES_REQUESTED", "Test", 89, "observed", "返回实现阶段修正"],
    ["EVAL_COMPLETED", "Test", 107, "passed", "第二次候选 Eval 通过"],
    ["ARTIFACT_LOCKED", "Artifact", 119, "passed", "制品 digest 与 Commit OID 建立溯源"],
    ["PROD_DEPLOYED", "Deployment", 137, "passed", "制品部署到 production"],
    ["EVAL_COMPLETED", "Test", 145, "passed", "Runtime Eval 验证运行行为与 Spec 一致"],
    ["PROD_ACCEPTED", "Deployment", 151, "passed", "服务负责人完成生产验收"],
    ["CAUSAL_REVIEW_COMPLETED", "Manage", 158, "observed", "首次失败起因确认为边界条件实现遗漏"],
    ["IMPROVEMENT_RECORDED", "Manage", 164, "observed", "将边界 Scenario 纳入模板与回归集"]
  ];
  for (const [eventType, stage, minute, result, message] of demo) {
    const input = {
      eventType,
      stage,
      occurredAt: at(minute),
      actor: eventType === "SPEC_APPROVED" ? "Product Owner" : eventType === "PROD_ACCEPTED" ? "Service Owner" : "Qoder + Human",
      actorType: eventType.includes("EVAL") ? "system" : "human-agent",
      role: eventType === "SPEC_APPROVED" ? "approver" : "experimenter",
      result,
      message,
      sourceSystem: eventType.startsWith("SPEC") || eventType.includes("PLAN") ? "openspec" : eventType.includes("COMMIT") ? "git" : eventType.includes("ARTIFACT") ? "build" : eventType.includes("DEPLOY") || eventType.includes("ACCEPTED") ? "deployment" : eventType.includes("EVAL") ? "eval" : "audit-cli",
      attributes: { dataMode: "synthetic" }
    };
    if (eventType === "CHANGE_CREATED") input.attributes = { title: "最小可审计闭环（示例）", owner: "实验负责人", risk: "low", dataMode: "synthetic" };
    if (eventType === "SPEC_APPROVED") Object.assign(input, { objectType: "spec", objectRef: "openspec/changes/demo-minimal-loop/specs/demo/spec.md", objectDigest: specDigest, anchors: { specDigest } });
    if (eventType === "BUILD_READY") Object.assign(input, { objectType: "spec-readiness", objectRef: "demo-minimal-loop", objectDigest: specDigest, anchors: { specDigest } });
    if (eventType === "COMMIT_LOCKED") Object.assign(input, { objectType: "commit", objectRef: commitOid, objectDigest: commitOid, anchors: { specDigest, commitOid } });
    if (eventType === "EVAL_COMPLETED") {
      const runtime = minute === 145;
      Object.assign(input, {
        objectType: "eval-run",
        objectRef: `EVAL-${minute}`,
        objectDigest: syntheticDigest(`eval-${minute}`),
        anchors: { specDigest, commitOid, ...(runtime ? { artifactDigest, deploymentId } : {}) },
        attributes: { dataMode: "synthetic", evalName: runtime ? "runtime-smoke" : "candidate-contract", evalType: runtime ? "runtime" : "candidate", requirements: ["REQ-DEMO-001", "SCN-DEMO-001"], durationMs: runtime ? 9200 : 42000 }
      });
    }
    if (eventType === "ARTIFACT_LOCKED") Object.assign(input, { objectType: "artifact", objectRef: "dist/demo.tgz", objectDigest: artifactDigest, anchors: { specDigest, commitOid, candidateEvalDigest, artifactDigest } });
    if (eventType === "PROD_DEPLOYED") Object.assign(input, { objectType: "deployment", objectRef: deploymentId, objectDigest: artifactDigest, anchors: { specDigest, commitOid, artifactDigest }, attributes: { dataMode: "synthetic", deploymentId, environment: "production", target: "https://example.invalid/demo" } });
    if (eventType === "PROD_ACCEPTED") Object.assign(input, { objectType: "acceptance", objectRef: deploymentId, objectDigest: artifactDigest, anchors: { specDigest, commitOid, artifactDigest, deploymentId, runtimeEvalDigest }, attributes: { dataMode: "synthetic", deploymentId, observationWindowHours: 24 } });
    appendEvent(changeId, input);
  }
  const report = buildReport();
  return report.changes.find((change) => change.id === changeId);
}

function serve(port) {
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml"
  };
  const server = createServer((request, response) => {
    const requested = decodeURIComponent((request.url || "/").split("?")[0]);
    const requestPath = requested.replace(/^\/+/, "");
    const evidenceRequest = requestPath.startsWith("audit/evidence/");
    const allowedRoot = evidenceRequest ? KIT_ROOT : CONSOLE_DIR;
    const relativePath = requested === "/" ? "index.html" : requestPath;
    const absolute = resolve(allowedRoot, relativePath);
    const insideAllowedRoot = absolute === allowedRoot || absolute.startsWith(`${allowedRoot}${sep}`);
    if (!insideAllowedRoot || !existsSync(absolute) || statSync(absolute).isDirectory()) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    response.writeHead(200, { "content-type": mime[extname(absolute)] || "application/octet-stream", "cache-control": "no-store" });
    response.end(readFileSync(absolute));
  });
  server.listen(port, "127.0.0.1", () => {
    process.stdout.write(`Audit Console: http://127.0.0.1:${port}/\nPress Ctrl+C to stop.\n`);
  });
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || ["help", "-h", "--help"].includes(command)) usage(0);
  const { positional, options, commandArgs } = parseArgs(rest);

  if (command === "init") {
    const changeId = required(positional[0], "change-id");
    if (existsSync(ledgerPath(changeId))) throw new Error(`Ledger already exists for ${changeId}`);
    appendEvent(changeId, {
      eventType: "INTENT_SUBMITTED",
      stage: "Change",
      actor: options.actor || options.owner || "experimenter",
      role: "requester",
      result: "observed",
      message: options.title || changeId,
      attributes: { title: options.title || changeId, owner: options.owner || options.actor || "experimenter", risk: options.risk || "unclassified", dataMode: "real" }
    });
    const event = appendEvent(changeId, {
      eventType: "CHANGE_CREATED",
      stage: "Change",
      actor: options.actor || options.owner || "experimenter",
      role: "change-owner",
      result: "observed",
      message: `Audit chain opened for ${changeId}`,
      attributes: { title: options.title || changeId, owner: options.owner || options.actor || "experimenter", risk: options.risk || "unclassified", dataMode: "real" }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} CHANGE_CREATED ${changeId}\n`);
    return;
  }

  if (command === "record") {
    const changeId = required(positional[0], "change-id");
    requireChangeOpened(changeId, readLedger(changeId));
    const eventType = required(positional[1], "event type").toUpperCase();
    if (RESERVED_EVENT_TYPES.has(eventType)) throw new Error(`${eventType} is a controlled event; use its dedicated audit command.`);
    const event = appendEvent(changeId, {
      eventType,
      stage: options.stage || "Other",
      occurredAt: options.at,
      actor: options.actor,
      actorType: options["actor-type"],
      role: options.role,
      sourceSystem: options.source || "manual",
      objectType: options["object-type"],
      objectRef: options["object-ref"],
      objectDigest: options.digest,
      result: options.result || "observed",
      reasonCode: options.reason,
      message: options.message || "",
      causationId: options.causation || null,
      attributes: { dataMode: options["data-mode"] || "real", ...(options.finding ? { findingId: options.finding } : {}) }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} ${event.eventType} ${event.result}\n`);
    return;
  }

  if (command === "lock-spec") {
    const changeId = required(positional[0], "change-id");
    requireChangeOpened(changeId, readLedger(changeId));
    const specPath = required(positional[1], "spec-path");
    const digest = digestPath(specPath);
    const event = appendEvent(changeId, {
      eventType: "SPEC_APPROVED",
      stage: "Spec",
      actor: required(options.actor, "--actor"),
      role: options.role || "spec-approver",
      sourceSystem: "openspec+git",
      objectType: "spec",
      objectRef: specPath,
      objectDigest: digest,
      result: "passed",
      message: options.message || "Approved Spec revision locked by digest",
      anchors: { specDigest: digest },
      attributes: { approvalBoundToDigest: true, dataMode: "real" }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} SPEC_APPROVED sha256:${digest}\n`);
    return;
  }

  if (command === "ready") {
    const changeId = required(positional[0], "change-id");
    const events = readLedger(changeId);
    const spec = requireCurrentSpec(changeId, events, options.actor || "technical-approver");
    const event = appendEvent(changeId, {
      eventType: "BUILD_READY",
      stage: "Govern",
      actor: required(options.actor, "--actor"),
      role: options.role || "technical-approver",
      sourceSystem: "human-approval",
      objectType: "spec-readiness",
      objectRef: spec.object.ref,
      objectDigest: spec.object.digest,
      result: "passed",
      message: options.message || "Test, observability, release and rollback plan approved",
      anchors: { specDigest: spec.object.digest },
      attributes: { approvalBoundToDigest: true, dataMode: "real" }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} BUILD_READY spec=${spec.object.digest}\n`);
    return;
  }

  if (command === "lock-commit") {
    const changeId = required(positional[0], "change-id");
    const events = readLedger(changeId);
    const spec = requireCurrentSpec(changeId, events, options.actor || "audit-cli");
    const buildReady = latest(events, "BUILD_READY", (event) => event.result === "passed" && event.anchors?.specDigest === spec.object.digest);
    if (!buildReady) throw new Error("Commit lock requires BUILD_READY recorded after the current Spec approval.");
    const ref = positional[1] || "HEAD";
    const oid = git("rev-parse", `${ref}^{commit}`);
    const state = sourceState();
    if (state.head !== oid) throw new Error(`Ref ${ref} resolves to ${oid}, but the checked-out HEAD is ${state.head}. Check out the candidate commit first.`);
    if (state.dirty.length) throw new Error(`Worktree is not clean outside audit operational files:\n${state.dirty.join("\n")}`);
    const event = appendEvent(changeId, {
      eventType: "COMMIT_LOCKED",
      stage: "Code",
      actor: required(options.actor, "--actor"),
      role: options.role || "implementer",
      sourceSystem: "git",
      objectType: "commit",
      objectRef: oid,
      objectDigest: oid,
      result: "passed",
      message: options.message || "Candidate source locked by Git commit OID",
      anchors: { specDigest: spec.object.digest, commitOid: oid },
      attributes: { branch: git("branch", "--show-current"), sourceClean: true, dataMode: "real" }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} COMMIT_LOCKED ${oid}\n`);
    return;
  }

  if (command === "eval") {
    const changeId = required(positional[0], "change-id");
    const evalName = required(options.name, "--name");
    if (!commandArgs.length) throw new Error("Provide an executable after --");
    const events = readLedger(changeId);
    const spec = requireCurrentSpec(changeId, events, options.actor || "eval-runner");
    const chain = resolveChain(events);
    const commit = chain.commit;
    if (!commit || commit.anchors.specDigest !== spec.object.digest) throw new Error("Eval requires a Commit locked to the current approved Spec.");
    const evalType = options.type || "candidate";
    if (!["candidate", "runtime"].includes(evalType)) throw new Error("--type must be candidate or runtime");
    const artifact = evalType === "runtime" ? chain.artifact : null;
    const deployment = evalType === "runtime" ? chain.deployment : null;
    if (evalType === "runtime" && (!deployment || !artifact)) throw new Error("Runtime eval requires the current Artifact to be deployed successfully to production.");
    const sourceBefore = requireCleanSource(changeId, events, commit, options.actor || "eval-runner", `${evalType} eval`);
    const attempt = events.filter((event) => event.eventType === "EVAL_COMPLETED" && event.attributes.evalName === evalName).length + 1;
    const run = runEvidenceCommand(changeId, `eval-${evalName}-attempt-${attempt}`, commandArgs, {
      evalType,
      attempt,
      specDigest: spec.object.digest,
      commitOid: commit.object.digest,
      artifactDigest: artifact?.object?.digest || null,
      deploymentId: deployment?.attributes?.deploymentId || null,
      sourceHeadBefore: sourceBefore.head,
      sourceDirtyBefore: sourceBefore.dirty,
      requirements: String(options.requirements || "").split(",").filter(Boolean)
    }, () => {
      const after = sourceState();
      return { sourceHeadAfter: after.head, sourceDirtyAfter: after.dirty };
    });
    const sourceConsistent = run.postContext.sourceHeadAfter === commit.object.digest && run.postContext.sourceDirtyAfter.length === 0;
    const result = run.execution.status === 0 && sourceConsistent ? "passed" : "failed";
    const reasonCode = !sourceConsistent ? "SOURCE_CHANGED_DURING_EVAL" : result === "failed" ? "NON_ZERO_EXIT" : null;
    const event = appendEvent(changeId, {
      eventType: "EVAL_COMPLETED",
      stage: "Test",
      actor: options.actor || "eval-runner",
      actorType: "system",
      role: "independent-verifier",
      sourceSystem: "eval",
      objectType: "eval-run",
      objectRef: run.evidence.uri,
      objectDigest: run.evidence.digest,
      result,
      reasonCode,
      message: `${evalType} eval ${evalName} attempt ${attempt} ${result}`,
      evidence: [run.evidence],
      anchors: {
        specDigest: spec.object.digest,
        commitOid: commit.object.digest,
        ...(artifact ? { artifactDigest: artifact.object.digest } : {}),
        ...(deployment ? { deploymentId: deployment.attributes.deploymentId } : {})
      },
      attributes: {
        evalName,
        evalType,
        attempt,
        requirements: String(options.requirements || "").split(",").filter(Boolean),
        durationMs: run.durationMs,
        exitCode: run.execution.status,
        sourceCleanBefore: true,
        sourceCleanAfter: sourceConsistent,
        ...(options.finding ? { findingId: options.finding } : {}),
        dataMode: "real"
      }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} EVAL_COMPLETED ${result} evidence=${run.evidence.uri}\n`);
    if (result === "failed") process.exit(run.execution.status || 1);
    return;
  }

  if (command === "lock-artifact") {
    const changeId = required(positional[0], "change-id");
    const artifactPath = required(positional[1], "artifact-path");
    if (!commandArgs.length) throw new Error("Artifact lock requires a build/package command after -- so provenance is captured.");
    const events = readLedger(changeId);
    const spec = requireCurrentSpec(changeId, events, options.actor || "audit-cli");
    const chain = resolveChain(events);
    const commit = chain.commit;
    const passedEval = chain.candidateEval;
    if (!commit || !passedEval || commit.anchors.specDigest !== spec.object.digest) throw new Error("Artifact lock requires the current Spec, its locked Commit and the latest passing candidate Eval to form one chain.");
    const sourceBefore = requireCleanSource(changeId, events, commit, options.actor || "builder", "artifact build");
    const run = runEvidenceCommand(changeId, `build-${slug(artifactPath)}`, commandArgs, {
      specDigest: spec.object.digest,
      commitOid: commit.object.digest,
      candidateEvalDigest: passedEval.object.digest,
      artifactPath,
      sourceHeadBefore: sourceBefore.head,
      sourceDirtyBefore: sourceBefore.dirty
    }, () => {
      const after = sourceState();
      return { sourceHeadAfter: after.head, sourceDirtyAfter: after.dirty };
    });
    const sourceConsistent = run.postContext.sourceHeadAfter === commit.object.digest && run.postContext.sourceDirtyAfter.length === 0;
    const artifactAbsolute = resolve(process.cwd(), artifactPath);
    const artifactReady = existsSync(artifactAbsolute) && statSync(artifactAbsolute).isFile();
    if (run.execution.status !== 0 || !sourceConsistent || !artifactReady) {
      const failed = appendEvent(changeId, {
        eventType: "ARTIFACT_BUILD_COMPLETED",
        stage: "Artifact",
        actor: options.actor || "builder",
        actorType: "system",
        role: options.role || "builder",
        sourceSystem: "build",
        objectType: "artifact-candidate",
        objectRef: artifactPath,
        result: "failed",
        reasonCode: run.execution.status !== 0 ? "BUILD_COMMAND_FAILED" : !sourceConsistent ? "SOURCE_CHANGED_DURING_BUILD" : "ARTIFACT_FILE_MISSING",
        message: "Artifact was not locked because build provenance checks failed",
        evidence: [run.evidence],
        anchors: { specDigest: spec.object.digest, commitOid: commit.object.digest, candidateEvalDigest: passedEval.object.digest },
        attributes: { exitCode: run.execution.status, sourceCleanAfter: sourceConsistent, dataMode: "real" }
      });
      rebuildQuietly();
      process.stderr.write(`${failed.eventId} ARTIFACT_BUILD_COMPLETED failed evidence=${run.evidence.uri}\n`);
      process.exit(run.execution.status || 1);
    }
    const digest = digestPath(artifactPath);
    const event = appendEvent(changeId, {
      eventType: "ARTIFACT_LOCKED",
      stage: "Artifact",
      actor: required(options.actor, "--actor"),
      actorType: options["actor-type"] || "system",
      role: options.role || "builder",
      sourceSystem: "build",
      objectType: "artifact",
      objectRef: artifactPath,
      objectDigest: digest,
      result: "passed",
      message: options.message || "Artifact locked by deterministic SHA-256 digest",
      evidence: [run.evidence],
      anchors: { specDigest: spec.object.digest, commitOid: commit.object.digest, candidateEvalDigest: passedEval.object.digest, artifactDigest: digest },
      attributes: { buildEvidenceDigest: run.evidence.digest, sourceCleanBefore: true, sourceCleanAfter: true, dataMode: "real" }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} ARTIFACT_LOCKED sha256:${digest}\n`);
    return;
  }

  if (command === "deploy") {
    const changeId = required(positional[0], "change-id");
    if (!commandArgs.length) throw new Error("Deploy requires a platform command or evidence-fetching wrapper after --.");
    const events = readLedger(changeId);
    const spec = requireCurrentSpec(changeId, events, options.actor || "release-operator");
    const chain = resolveChain(events);
    const commit = chain.commit;
    const artifact = chain.artifact;
    if (!commit || !artifact || artifact.anchors.specDigest !== spec.object.digest || artifact.anchors.commitOid !== commit.object.digest) {
      throw new Error("Deploy requires the current Spec, Commit, candidate Eval and Artifact to form one verified chain.");
    }
    const environment = required(options.environment, "--environment");
    const deploymentId = options["deployment-id"] || `DEP-${new Date().toISOString().replace(/\D/g, "").slice(0, 14)}`;
    const sourceBefore = requireCleanSource(changeId, events, commit, options.actor || "release-operator", `${environment} deploy`);
    const commandRun = runEvidenceCommand(changeId, `deploy-${deploymentId}`, commandArgs, {
      deploymentId,
      environment,
      target: options.target,
      specDigest: spec.object.digest,
      commitOid: commit.object.digest,
      artifactDigest: artifact.object.digest,
      sourceHeadBefore: sourceBefore.head,
      sourceDirtyBefore: sourceBefore.dirty
    }, () => {
      const after = sourceState();
      return { sourceHeadAfter: after.head, sourceDirtyAfter: after.dirty };
    });
    const sourceConsistent = commandRun.postContext.sourceHeadAfter === commit.object.digest && commandRun.postContext.sourceDirtyAfter.length === 0;
    const result = commandRun.execution.status === 0 && sourceConsistent ? "passed" : "failed";
    const production = isProduction(environment);
    const eventType = production ? "PROD_DEPLOYED" : "ENV_DEPLOYED";
    const event = appendEvent(changeId, {
      eventType,
      stage: "Deployment",
      actor: options.actor || "release-operator",
      actorType: "system",
      role: options.role || "deployer",
      sourceSystem: "deployment-command",
      objectType: "deployment",
      objectRef: deploymentId,
      objectDigest: artifact.object.digest,
      result,
      reasonCode: !sourceConsistent ? "SOURCE_CHANGED_DURING_DEPLOY" : result === "failed" ? "DEPLOY_COMMAND_FAILED" : null,
      message: options.message || `Artifact deployed to ${environment}`,
      evidence: [commandRun.evidence],
      anchors: { specDigest: spec.object.digest, commitOid: commit.object.digest, artifactDigest: artifact.object.digest },
      attributes: { deploymentId, environment, target: options.target || "unspecified", commandWrapped: true, production, sourceCleanBefore: true, sourceCleanAfter: sourceConsistent, dataMode: "real" }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} ${eventType} ${result} deployment=${deploymentId}\n`);
    if (result === "failed") process.exit(commandRun.execution.status || 1);
    return;
  }

  if (command === "accept") {
    const changeId = required(positional[0], "change-id");
    const events = readLedger(changeId);
    const spec = requireCurrentSpec(changeId, events, options.actor || "service-owner");
    const chain = resolveChain(events);
    const { commit, artifact, deployment, runtimeEval } = chain;
    if (!commit || !artifact || !deployment || !runtimeEval || !isProduction(deployment.attributes.environment)) {
      throw new Error("Acceptance requires one consistent Spec → Commit → Artifact → production Deployment → Runtime Eval chain.");
    }
    if (deployment.anchors.specDigest !== spec.object.digest) throw new Error("Production deployment is not bound to the current approved Spec.");
    requireCleanSource(changeId, events, commit, options.actor || "service-owner", "production acceptance");
    const observationWindowHours = Number(options["observation-hours"] ?? CONFIG.observationWindowHours ?? 24);
    if (!Number.isFinite(observationWindowHours) || observationWindowHours < 0) throw new Error("--observation-hours must be a non-negative number.");
    const observationElapsedMs = Date.now() - new Date(deployment.occurredAt).getTime();
    const requiredObservationMs = observationWindowHours * 60 * 60 * 1000;
    if (observationElapsedMs < requiredObservationMs) {
      const remainingMinutes = Math.ceil((requiredObservationMs - observationElapsedMs) / 60000);
      throw new Error(`Observation window not complete; approximately ${remainingMinutes} minute(s) remain.`);
    }
    const event = appendEvent(changeId, {
      eventType: "PROD_ACCEPTED",
      stage: "Deployment",
      actor: required(options.actor, "--actor"),
      role: options.role || "service-owner",
      sourceSystem: "human-acceptance",
      objectType: "acceptance",
      objectRef: deployment.attributes.deploymentId,
      objectDigest: deployment.object.digest,
      result: "passed",
      message: options.message || "Production behavior accepted against the approved Spec",
      anchors: { specDigest: spec.object.digest, commitOid: commit.object.digest, artifactDigest: artifact.object.digest, deploymentId: deployment.attributes.deploymentId, runtimeEvalDigest: runtimeEval.object.digest },
      attributes: { deploymentId: deployment.attributes.deploymentId, observationWindowHours, observationElapsedMs, dataMode: "real" }
    });
    rebuildQuietly();
    process.stdout.write(`${event.eventId} PROD_ACCEPTED deployment=${deployment.attributes.deploymentId}\n`);
    return;
  }

  if (command === "verify") {
    const changeId = positional[0];
    const changeIds = changeId ? [changeId] : readdirSync(LEDGER_DIR).filter((name) => name.endsWith(".jsonl")).map((name) => name.replace(/\.jsonl$/, ""));
    let errorCount = 0;
    for (const id of changeIds) {
      const errors = verifyEvents(readLedger(id));
      errorCount += errors.length;
      process.stdout.write(`${id}: ${errors.length ? `INVALID (${errors.length})` : "VALID"}\n`);
      for (const error of errors) process.stdout.write(`  - ${error}\n`);
    }
    if (errorCount) process.exit(1);
    return;
  }

  if (command === "build") {
    const report = buildReport();
    process.stdout.write(`Built ${relative(KIT_ROOT, REPORT_PATH)} for ${report.changes.length} change(s), ${report.integrity.checkedEvents} event(s).\n`);
    return;
  }

  if (command === "demo") {
    const demo = seedDemo();
    process.stdout.write(`Seeded ${demo.id}; open ${relative(KIT_ROOT, join(CONSOLE_DIR, "index.html"))}.\n`);
    return;
  }

  if (command === "serve") {
    buildReport();
    serve(Number(options.port || 4173));
    return;
  }

  usage(1);
}

main().catch((error) => {
  process.stderr.write(`audit: ${error.message}\n`);
  process.exit(1);
});
