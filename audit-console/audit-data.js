window.__AUDIT_DATA__ = {
  "schemaVersion": 1,
  "generatedAt": "2026-08-30T07:45:17.632Z",
  "integrity": {
    "valid": true,
    "checkedEvents": 15,
    "errors": []
  },
  "changes": [
    {
      "id": "demo-minimal-loop",
      "title": "最小可审计闭环（示例）",
      "owner": "实验负责人",
      "risk": "low",
      "dataMode": "synthetic",
      "status": "accepted",
      "generatedAt": "2026-08-30T07:45:17.633Z",
      "integrity": {
        "valid": true,
        "errors": []
      },
      "locks": {
        "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
        "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
        "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278",
        "deploymentId": "DEP-20260830-001"
      },
      "milestones": [
        {
          "key": "change",
          "label": "Change",
          "status": "verified",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-7a924a18",
            "changeId": "demo-minimal-loop",
            "eventType": "CHANGE_CREATED",
            "stage": "Change",
            "occurredAt": "2026-08-30T02:15:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "audit-cli",
            "sourceEventId": null,
            "object": {
              "type": "change",
              "ref": "demo-minimal-loop",
              "digest": null
            },
            "result": "observed",
            "reasonCode": null,
            "message": "OpenSpec Change 已创建",
            "evidence": [],
            "anchors": {},
            "attributes": {
              "title": "最小可审计闭环（示例）",
              "owner": "实验负责人",
              "risk": "low",
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "23036aa935984b2c128e67f438f435356632c7088a9f165539b4fc41f4d6210f",
            "eventHash": "eae12fc3d0695aba09f5d7a2df701218503cf98cf9467e8175a1674c3861d6ee"
          },
          "digest": null,
          "edge": {
            "fromEventId": "EVT-20260830045308113-7a924a18",
            "toEventId": "EVT-20260830045308113-e160fdb3",
            "durationMs": 1500000,
            "duration": "25m",
            "verified": true
          }
        },
        {
          "key": "spec",
          "label": "Spec",
          "status": "verified",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-e160fdb3",
            "changeId": "demo-minimal-loop",
            "eventType": "SPEC_APPROVED",
            "stage": "Spec",
            "occurredAt": "2026-08-30T02:40:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Product Owner",
              "role": "approver"
            },
            "sourceSystem": "openspec",
            "sourceEventId": null,
            "object": {
              "type": "spec",
              "ref": "openspec/changes/demo-minimal-loop/specs/demo/spec.md",
              "digest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "产品负责人批准精确 Spec digest",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a"
            },
            "attributes": {
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "ed805b47cb1e2819e9e1eb68410e621d5b63bee9f2bcbe1ad6a333b5cca2bf37",
            "eventHash": "cd9143862f253428cf1ae763538c4ea56afaf3dbcda654a18c55bf3d82d2bb76"
          },
          "digest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
          "edge": {
            "fromEventId": "EVT-20260830045308113-e160fdb3",
            "toEventId": "EVT-20260830045308113-0c6d5559",
            "durationMs": 2460000,
            "duration": "41m",
            "verified": true
          }
        },
        {
          "key": "code",
          "label": "Code",
          "status": "verified",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-0c6d5559",
            "changeId": "demo-minimal-loop",
            "eventType": "COMMIT_LOCKED",
            "stage": "Code",
            "occurredAt": "2026-08-30T03:21:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "git",
            "sourceEventId": null,
            "object": {
              "type": "commit",
              "ref": "6c6e251611bf486022828bc20e9607cf1c309c9a",
              "digest": "6c6e251611bf486022828bc20e9607cf1c309c9a"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "候选源码 Commit OID 已锁定",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
            },
            "attributes": {
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "2c4c8096ebd8c941ab39ce2e194feed810de8f1c6a042d76e6a06c30befc48a5",
            "eventHash": "37d9df048b018df4911b07f27dd514e3f2ef63f2a7e837b1c7d7e00dd2fc3751"
          },
          "digest": "6c6e251611bf486022828bc20e9607cf1c309c9a",
          "edge": {
            "fromEventId": "EVT-20260830045308113-0c6d5559",
            "toEventId": "EVT-20260830045308113-60edb833",
            "durationMs": 2100000,
            "duration": "35m",
            "verified": true
          }
        },
        {
          "key": "test",
          "label": "Test",
          "status": "verified",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-60edb833",
            "changeId": "demo-minimal-loop",
            "eventType": "EVAL_COMPLETED",
            "stage": "Test",
            "occurredAt": "2026-08-30T03:56:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "system",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "eval",
            "sourceEventId": null,
            "object": {
              "type": "eval-run",
              "ref": "EVAL-107",
              "digest": "004fd52a9220516a55e815b546e122599603e1d320c50c4eedeb4107cd96c678"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "第二次候选 Eval 通过",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
            },
            "attributes": {
              "dataMode": "synthetic",
              "evalName": "candidate-contract",
              "evalType": "candidate",
              "requirements": [
                "REQ-DEMO-001",
                "SCN-DEMO-001"
              ],
              "durationMs": 42000
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "80c62bc41f94459ae0fe1a4342979e71b484fe0c207d15df204650a100d9d091",
            "eventHash": "93be44362457d660d0f5fdc532bc011aa2baff00a1ad069d11d17a0d6a003ce1"
          },
          "digest": "004fd52a9220516a55e815b546e122599603e1d320c50c4eedeb4107cd96c678",
          "edge": {
            "fromEventId": "EVT-20260830045308113-60edb833",
            "toEventId": "EVT-20260830045308113-536457a2",
            "durationMs": 720000,
            "duration": "12m",
            "verified": true
          }
        },
        {
          "key": "artifact",
          "label": "Artifact",
          "status": "verified",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-536457a2",
            "changeId": "demo-minimal-loop",
            "eventType": "ARTIFACT_LOCKED",
            "stage": "Artifact",
            "occurredAt": "2026-08-30T04:08:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "build",
            "sourceEventId": null,
            "object": {
              "type": "artifact",
              "ref": "dist/",
              "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "制品 digest 与 Commit OID 建立溯源",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
              "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "attributes": {
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "93be44362457d660d0f5fdc532bc011aa2baff00a1ad069d11d17a0d6a003ce1",
            "eventHash": "1056aa74d551b55f5fe160dd57e7a36cb5f250c429fcf70017b66f81cdf52904"
          },
          "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278",
          "edge": {
            "fromEventId": "EVT-20260830045308113-536457a2",
            "toEventId": "EVT-20260830045308114-13ab0d61",
            "durationMs": 1080000,
            "duration": "18m",
            "verified": true
          }
        },
        {
          "key": "deployment",
          "label": "Deployment",
          "status": "verified",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308114-13ab0d61",
            "changeId": "demo-minimal-loop",
            "eventType": "PROD_DEPLOYED",
            "stage": "Deployment",
            "occurredAt": "2026-08-30T04:26:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.114Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "deployment",
            "sourceEventId": null,
            "object": {
              "type": "deployment",
              "ref": "DEP-20260830-001",
              "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "制品部署到 production",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
              "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "attributes": {
              "dataMode": "synthetic",
              "deploymentId": "DEP-20260830-001",
              "environment": "production",
              "target": "https://example.invalid/demo"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "1056aa74d551b55f5fe160dd57e7a36cb5f250c429fcf70017b66f81cdf52904",
            "eventHash": "c7a76fabafb9e37f8846576437f2991733062920385c84ea7c295ff2cffedd76"
          },
          "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
        }
      ],
      "gates": [
        {
          "id": "G0",
          "label": "Change accepted",
          "status": "passed",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-7a924a18",
            "changeId": "demo-minimal-loop",
            "eventType": "CHANGE_CREATED",
            "stage": "Change",
            "occurredAt": "2026-08-30T02:15:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "audit-cli",
            "sourceEventId": null,
            "object": {
              "type": "change",
              "ref": "demo-minimal-loop",
              "digest": null
            },
            "result": "observed",
            "reasonCode": null,
            "message": "OpenSpec Change 已创建",
            "evidence": [],
            "anchors": {},
            "attributes": {
              "title": "最小可审计闭环（示例）",
              "owner": "实验负责人",
              "risk": "low",
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "23036aa935984b2c128e67f438f435356632c7088a9f165539b4fc41f4d6210f",
            "eventHash": "eae12fc3d0695aba09f5d7a2df701218503cf98cf9467e8175a1674c3861d6ee"
          }
        },
        {
          "id": "G1",
          "label": "Spec approved",
          "status": "passed",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-e160fdb3",
            "changeId": "demo-minimal-loop",
            "eventType": "SPEC_APPROVED",
            "stage": "Spec",
            "occurredAt": "2026-08-30T02:40:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Product Owner",
              "role": "approver"
            },
            "sourceSystem": "openspec",
            "sourceEventId": null,
            "object": {
              "type": "spec",
              "ref": "openspec/changes/demo-minimal-loop/specs/demo/spec.md",
              "digest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "产品负责人批准精确 Spec digest",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a"
            },
            "attributes": {
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "ed805b47cb1e2819e9e1eb68410e621d5b63bee9f2bcbe1ad6a333b5cca2bf37",
            "eventHash": "cd9143862f253428cf1ae763538c4ea56afaf3dbcda654a18c55bf3d82d2bb76"
          }
        },
        {
          "id": "G2",
          "label": "Build ready",
          "status": "passed",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-69364f64",
            "changeId": "demo-minimal-loop",
            "eventType": "BUILD_READY",
            "stage": "Govern",
            "occurredAt": "2026-08-30T02:45:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "audit-cli",
            "sourceEventId": null,
            "object": {
              "type": "change",
              "ref": "demo-minimal-loop",
              "digest": null
            },
            "result": "passed",
            "reasonCode": null,
            "message": "G2：测试计划与回滚方式已确认",
            "evidence": [],
            "anchors": {},
            "attributes": {
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "cd9143862f253428cf1ae763538c4ea56afaf3dbcda654a18c55bf3d82d2bb76",
            "eventHash": "2c4c8096ebd8c941ab39ce2e194feed810de8f1c6a042d76e6a06c30befc48a5"
          }
        },
        {
          "id": "G3",
          "label": "Candidate verified",
          "status": "passed",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-60edb833",
            "changeId": "demo-minimal-loop",
            "eventType": "EVAL_COMPLETED",
            "stage": "Test",
            "occurredAt": "2026-08-30T03:56:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "system",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "eval",
            "sourceEventId": null,
            "object": {
              "type": "eval-run",
              "ref": "EVAL-107",
              "digest": "004fd52a9220516a55e815b546e122599603e1d320c50c4eedeb4107cd96c678"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "第二次候选 Eval 通过",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
            },
            "attributes": {
              "dataMode": "synthetic",
              "evalName": "candidate-contract",
              "evalType": "candidate",
              "requirements": [
                "REQ-DEMO-001",
                "SCN-DEMO-001"
              ],
              "durationMs": 42000
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "80c62bc41f94459ae0fe1a4342979e71b484fe0c207d15df204650a100d9d091",
            "eventHash": "93be44362457d660d0f5fdc532bc011aa2baff00a1ad069d11d17a0d6a003ce1"
          }
        },
        {
          "id": "G4",
          "label": "Artifact locked",
          "status": "passed",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308113-536457a2",
            "changeId": "demo-minimal-loop",
            "eventType": "ARTIFACT_LOCKED",
            "stage": "Artifact",
            "occurredAt": "2026-08-30T04:08:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.113Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "build",
            "sourceEventId": null,
            "object": {
              "type": "artifact",
              "ref": "dist/",
              "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "制品 digest 与 Commit OID 建立溯源",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
              "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "attributes": {
              "dataMode": "synthetic"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "93be44362457d660d0f5fdc532bc011aa2baff00a1ad069d11d17a0d6a003ce1",
            "eventHash": "1056aa74d551b55f5fe160dd57e7a36cb5f250c429fcf70017b66f81cdf52904"
          }
        },
        {
          "id": "G5",
          "label": "Production deployed",
          "status": "passed",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308114-13ab0d61",
            "changeId": "demo-minimal-loop",
            "eventType": "PROD_DEPLOYED",
            "stage": "Deployment",
            "occurredAt": "2026-08-30T04:26:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.114Z",
            "actor": {
              "type": "human-agent",
              "id": "Qoder + Human",
              "role": "experimenter"
            },
            "sourceSystem": "deployment",
            "sourceEventId": null,
            "object": {
              "type": "deployment",
              "ref": "DEP-20260830-001",
              "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "制品部署到 production",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
              "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "attributes": {
              "dataMode": "synthetic",
              "deploymentId": "DEP-20260830-001",
              "environment": "production",
              "target": "https://example.invalid/demo"
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "1056aa74d551b55f5fe160dd57e7a36cb5f250c429fcf70017b66f81cdf52904",
            "eventHash": "c7a76fabafb9e37f8846576437f2991733062920385c84ea7c295ff2cffedd76"
          }
        },
        {
          "id": "G6",
          "label": "Production accepted",
          "status": "passed",
          "event": {
            "schemaVersion": 1,
            "eventId": "EVT-20260830045308114-13782ffe",
            "changeId": "demo-minimal-loop",
            "eventType": "PROD_ACCEPTED",
            "stage": "Deployment",
            "occurredAt": "2026-08-30T04:40:08.111Z",
            "recordedAt": "2026-08-30T04:53:08.114Z",
            "actor": {
              "type": "human-agent",
              "id": "Service Owner",
              "role": "experimenter"
            },
            "sourceSystem": "deployment",
            "sourceEventId": null,
            "object": {
              "type": "acceptance",
              "ref": "DEP-20260830-001",
              "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
            },
            "result": "passed",
            "reasonCode": null,
            "message": "服务负责人完成生产验收",
            "evidence": [],
            "anchors": {
              "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
              "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
              "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278",
              "deploymentId": "DEP-20260830-001"
            },
            "attributes": {
              "dataMode": "synthetic",
              "deploymentId": "DEP-20260830-001",
              "observationWindowHours": 24
            },
            "correlationId": "demo-minimal-loop",
            "causationId": null,
            "policyVersion": "audit-minimal-v1",
            "previousEventHash": "a0e093fb7547e47458d2b8bf551c6638dc789a2b68f5c2d220d60b6b5e3bd3da",
            "eventHash": "e0b8bda9ca7598d719dd37ae165854eafbce2e300628fbd8c71b4c53b6781a3c"
          }
        }
      ],
      "evals": [
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-e6bb1c7d",
          "changeId": "demo-minimal-loop",
          "eventType": "EVAL_COMPLETED",
          "stage": "Test",
          "occurredAt": "2026-08-30T03:37:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "system",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "eval",
          "sourceEventId": null,
          "object": {
            "type": "eval-run",
            "ref": "EVAL-88",
            "digest": "9499b4a07d49bd68db1ea7ed7aa7ff16082b59e50717929cec7c6731b936947a"
          },
          "result": "failed",
          "reasonCode": null,
          "message": "首次候选 Eval 发现边界场景失败",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
          },
          "attributes": {
            "dataMode": "synthetic",
            "evalName": "candidate-contract",
            "evalType": "candidate",
            "requirements": [
              "REQ-DEMO-001",
              "SCN-DEMO-001"
            ],
            "durationMs": 42000
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "37d9df048b018df4911b07f27dd514e3f2ef63f2a7e837b1c7d7e00dd2fc3751",
          "eventHash": "d8d40bc567aebe32fba69b91364addc9e441c177de643ace928eb4d5d6664ff4"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-60edb833",
          "changeId": "demo-minimal-loop",
          "eventType": "EVAL_COMPLETED",
          "stage": "Test",
          "occurredAt": "2026-08-30T03:56:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "system",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "eval",
          "sourceEventId": null,
          "object": {
            "type": "eval-run",
            "ref": "EVAL-107",
            "digest": "004fd52a9220516a55e815b546e122599603e1d320c50c4eedeb4107cd96c678"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "第二次候选 Eval 通过",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
          },
          "attributes": {
            "dataMode": "synthetic",
            "evalName": "candidate-contract",
            "evalType": "candidate",
            "requirements": [
              "REQ-DEMO-001",
              "SCN-DEMO-001"
            ],
            "durationMs": 42000
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "80c62bc41f94459ae0fe1a4342979e71b484fe0c207d15df204650a100d9d091",
          "eventHash": "93be44362457d660d0f5fdc532bc011aa2baff00a1ad069d11d17a0d6a003ce1"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308114-8e51a565",
          "changeId": "demo-minimal-loop",
          "eventType": "EVAL_COMPLETED",
          "stage": "Test",
          "occurredAt": "2026-08-30T04:34:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.114Z",
          "actor": {
            "type": "system",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "eval",
          "sourceEventId": null,
          "object": {
            "type": "eval-run",
            "ref": "EVAL-145",
            "digest": "6700230bcd77abfa98ea590e6ccc6fd466b8900a128a529e81d0a37dcc50ae96"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "Runtime Eval 验证运行行为与 Spec 一致",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
            "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278",
            "deploymentId": "DEP-20260830-001"
          },
          "attributes": {
            "dataMode": "synthetic",
            "evalName": "runtime-smoke",
            "evalType": "runtime",
            "requirements": [
              "REQ-DEMO-001",
              "SCN-DEMO-001"
            ],
            "durationMs": 9200
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "c7a76fabafb9e37f8846576437f2991733062920385c84ea7c295ff2cffedd76",
          "eventHash": "a0e093fb7547e47458d2b8bf551c6638dc789a2b68f5c2d220d60b6b5e3bd3da"
        }
      ],
      "findings": [
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-e6bb1c7d",
          "changeId": "demo-minimal-loop",
          "eventType": "EVAL_COMPLETED",
          "stage": "Test",
          "occurredAt": "2026-08-30T03:37:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "system",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "eval",
          "sourceEventId": null,
          "object": {
            "type": "eval-run",
            "ref": "EVAL-88",
            "digest": "9499b4a07d49bd68db1ea7ed7aa7ff16082b59e50717929cec7c6731b936947a"
          },
          "result": "failed",
          "reasonCode": null,
          "message": "首次候选 Eval 发现边界场景失败",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
          },
          "attributes": {
            "dataMode": "synthetic",
            "evalName": "candidate-contract",
            "evalType": "candidate",
            "requirements": [
              "REQ-DEMO-001",
              "SCN-DEMO-001"
            ],
            "durationMs": 42000
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "37d9df048b018df4911b07f27dd514e3f2ef63f2a7e837b1c7d7e00dd2fc3751",
          "eventHash": "d8d40bc567aebe32fba69b91364addc9e441c177de643ace928eb4d5d6664ff4",
          "findingId": "EVT-20260830045308113-e6bb1c7d",
          "findingStatus": "improving",
          "causeEventId": "EVT-20260830045308114-310355c8",
          "improvementEventId": "EVT-20260830045308114-8450248e",
          "closureEventId": null,
          "linkMode": "synthetic-inferred"
        }
      ],
      "sourceCoverage": [
        {
          "source": "OpenSpec",
          "observed": 2,
          "verified": 1,
          "synthetic": 2,
          "lastEventAt": "2026-08-30T02:45:08.111Z",
          "status": "synthetic"
        },
        {
          "source": "Git",
          "observed": 1,
          "verified": 1,
          "synthetic": 1,
          "lastEventAt": "2026-08-30T03:21:08.111Z",
          "status": "synthetic"
        },
        {
          "source": "Eval",
          "observed": 3,
          "verified": 0,
          "synthetic": 3,
          "lastEventAt": "2026-08-30T04:34:08.111Z",
          "status": "synthetic"
        },
        {
          "source": "Artifact",
          "observed": 1,
          "verified": 0,
          "synthetic": 1,
          "lastEventAt": "2026-08-30T04:08:08.111Z",
          "status": "synthetic"
        },
        {
          "source": "Deployment",
          "observed": 1,
          "verified": 0,
          "synthetic": 1,
          "lastEventAt": "2026-08-30T04:26:08.111Z",
          "status": "synthetic"
        },
        {
          "source": "Acceptance",
          "observed": 1,
          "verified": 0,
          "synthetic": 1,
          "lastEventAt": "2026-08-30T04:40:08.111Z",
          "status": "synthetic"
        }
      ],
      "metrics": {
        "endToEndMs": 8700000,
        "endToEnd": "2h 25m",
        "traceCompleteness": 100,
        "dataCompleteness": 100,
        "evidenceStrength": 0,
        "evalPasses": 2,
        "evalAttempts": 3,
        "firstRunPassRate": 50,
        "reworkCount": 2,
        "evidenceCount": 0,
        "failedEventCount": 1
      },
      "cognitiveLoop": [
        {
          "key": "observe",
          "label": "观",
          "complete": true,
          "eventTypes": [
            "INTENT_SUBMITTED",
            "CHANGE_CREATED"
          ]
        },
        {
          "key": "review",
          "label": "审",
          "complete": true,
          "eventTypes": [
            "PLAN_REVIEW_REQUESTED",
            "SPEC_APPROVED"
          ]
        },
        {
          "key": "verify",
          "label": "验",
          "complete": true,
          "eventTypes": [
            "EVAL_COMPLETED",
            "OPENSPEC_VERIFY_COMPLETED"
          ]
        },
        {
          "key": "cause",
          "label": "因",
          "complete": true,
          "eventTypes": [
            "GATE_FAILED",
            "INCIDENT",
            "CAUSAL_REVIEW_COMPLETED"
          ]
        },
        {
          "key": "improve",
          "label": "改",
          "complete": true,
          "eventTypes": [
            "IMPROVEMENT_RECORDED",
            "CORRECTIVE_ACTION_CLOSED"
          ]
        }
      ],
      "events": [
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308112-8992fe45",
          "changeId": "demo-minimal-loop",
          "eventType": "INTENT_SUBMITTED",
          "stage": "Change",
          "occurredAt": "2026-08-30T02:09:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.112Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "audit-cli",
          "sourceEventId": null,
          "object": {
            "type": "change",
            "ref": "demo-minimal-loop",
            "digest": null
          },
          "result": "observed",
          "reasonCode": null,
          "message": "提出一个可观察、可回滚的最小功能变更",
          "evidence": [],
          "anchors": {},
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": null,
          "eventHash": "23036aa935984b2c128e67f438f435356632c7088a9f165539b4fc41f4d6210f"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-7a924a18",
          "changeId": "demo-minimal-loop",
          "eventType": "CHANGE_CREATED",
          "stage": "Change",
          "occurredAt": "2026-08-30T02:15:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "audit-cli",
          "sourceEventId": null,
          "object": {
            "type": "change",
            "ref": "demo-minimal-loop",
            "digest": null
          },
          "result": "observed",
          "reasonCode": null,
          "message": "OpenSpec Change 已创建",
          "evidence": [],
          "anchors": {},
          "attributes": {
            "title": "最小可审计闭环（示例）",
            "owner": "实验负责人",
            "risk": "low",
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "23036aa935984b2c128e67f438f435356632c7088a9f165539b4fc41f4d6210f",
          "eventHash": "eae12fc3d0695aba09f5d7a2df701218503cf98cf9467e8175a1674c3861d6ee"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-d2ba9005",
          "changeId": "demo-minimal-loop",
          "eventType": "PLAN_REVIEW_REQUESTED",
          "stage": "Spec",
          "occurredAt": "2026-08-30T02:27:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "openspec",
          "sourceEventId": null,
          "object": {
            "type": "change",
            "ref": "demo-minimal-loop",
            "digest": null
          },
          "result": "observed",
          "reasonCode": null,
          "message": "Proposal、Delta Spec、Design 与 Tasks 提交审查",
          "evidence": [],
          "anchors": {},
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "eae12fc3d0695aba09f5d7a2df701218503cf98cf9467e8175a1674c3861d6ee",
          "eventHash": "ed805b47cb1e2819e9e1eb68410e621d5b63bee9f2bcbe1ad6a333b5cca2bf37"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-e160fdb3",
          "changeId": "demo-minimal-loop",
          "eventType": "SPEC_APPROVED",
          "stage": "Spec",
          "occurredAt": "2026-08-30T02:40:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "human-agent",
            "id": "Product Owner",
            "role": "approver"
          },
          "sourceSystem": "openspec",
          "sourceEventId": null,
          "object": {
            "type": "spec",
            "ref": "openspec/changes/demo-minimal-loop/specs/demo/spec.md",
            "digest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "产品负责人批准精确 Spec digest",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a"
          },
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "ed805b47cb1e2819e9e1eb68410e621d5b63bee9f2bcbe1ad6a333b5cca2bf37",
          "eventHash": "cd9143862f253428cf1ae763538c4ea56afaf3dbcda654a18c55bf3d82d2bb76"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-69364f64",
          "changeId": "demo-minimal-loop",
          "eventType": "BUILD_READY",
          "stage": "Govern",
          "occurredAt": "2026-08-30T02:45:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "audit-cli",
          "sourceEventId": null,
          "object": {
            "type": "change",
            "ref": "demo-minimal-loop",
            "digest": null
          },
          "result": "passed",
          "reasonCode": null,
          "message": "G2：测试计划与回滚方式已确认",
          "evidence": [],
          "anchors": {},
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "cd9143862f253428cf1ae763538c4ea56afaf3dbcda654a18c55bf3d82d2bb76",
          "eventHash": "2c4c8096ebd8c941ab39ce2e194feed810de8f1c6a042d76e6a06c30befc48a5"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-0c6d5559",
          "changeId": "demo-minimal-loop",
          "eventType": "COMMIT_LOCKED",
          "stage": "Code",
          "occurredAt": "2026-08-30T03:21:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "git",
          "sourceEventId": null,
          "object": {
            "type": "commit",
            "ref": "6c6e251611bf486022828bc20e9607cf1c309c9a",
            "digest": "6c6e251611bf486022828bc20e9607cf1c309c9a"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "候选源码 Commit OID 已锁定",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
          },
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "2c4c8096ebd8c941ab39ce2e194feed810de8f1c6a042d76e6a06c30befc48a5",
          "eventHash": "37d9df048b018df4911b07f27dd514e3f2ef63f2a7e837b1c7d7e00dd2fc3751"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-e6bb1c7d",
          "changeId": "demo-minimal-loop",
          "eventType": "EVAL_COMPLETED",
          "stage": "Test",
          "occurredAt": "2026-08-30T03:37:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "system",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "eval",
          "sourceEventId": null,
          "object": {
            "type": "eval-run",
            "ref": "EVAL-88",
            "digest": "9499b4a07d49bd68db1ea7ed7aa7ff16082b59e50717929cec7c6731b936947a"
          },
          "result": "failed",
          "reasonCode": null,
          "message": "首次候选 Eval 发现边界场景失败",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
          },
          "attributes": {
            "dataMode": "synthetic",
            "evalName": "candidate-contract",
            "evalType": "candidate",
            "requirements": [
              "REQ-DEMO-001",
              "SCN-DEMO-001"
            ],
            "durationMs": 42000
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "37d9df048b018df4911b07f27dd514e3f2ef63f2a7e837b1c7d7e00dd2fc3751",
          "eventHash": "d8d40bc567aebe32fba69b91364addc9e441c177de643ace928eb4d5d6664ff4"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-2304060c",
          "changeId": "demo-minimal-loop",
          "eventType": "CHANGES_REQUESTED",
          "stage": "Test",
          "occurredAt": "2026-08-30T03:38:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "audit-cli",
          "sourceEventId": null,
          "object": {
            "type": "change",
            "ref": "demo-minimal-loop",
            "digest": null
          },
          "result": "observed",
          "reasonCode": null,
          "message": "返回实现阶段修正",
          "evidence": [],
          "anchors": {},
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "d8d40bc567aebe32fba69b91364addc9e441c177de643ace928eb4d5d6664ff4",
          "eventHash": "80c62bc41f94459ae0fe1a4342979e71b484fe0c207d15df204650a100d9d091"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-60edb833",
          "changeId": "demo-minimal-loop",
          "eventType": "EVAL_COMPLETED",
          "stage": "Test",
          "occurredAt": "2026-08-30T03:56:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "system",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "eval",
          "sourceEventId": null,
          "object": {
            "type": "eval-run",
            "ref": "EVAL-107",
            "digest": "004fd52a9220516a55e815b546e122599603e1d320c50c4eedeb4107cd96c678"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "第二次候选 Eval 通过",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a"
          },
          "attributes": {
            "dataMode": "synthetic",
            "evalName": "candidate-contract",
            "evalType": "candidate",
            "requirements": [
              "REQ-DEMO-001",
              "SCN-DEMO-001"
            ],
            "durationMs": 42000
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "80c62bc41f94459ae0fe1a4342979e71b484fe0c207d15df204650a100d9d091",
          "eventHash": "93be44362457d660d0f5fdc532bc011aa2baff00a1ad069d11d17a0d6a003ce1"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308113-536457a2",
          "changeId": "demo-minimal-loop",
          "eventType": "ARTIFACT_LOCKED",
          "stage": "Artifact",
          "occurredAt": "2026-08-30T04:08:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.113Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "build",
          "sourceEventId": null,
          "object": {
            "type": "artifact",
            "ref": "dist/",
            "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "制品 digest 与 Commit OID 建立溯源",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
            "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
          },
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "93be44362457d660d0f5fdc532bc011aa2baff00a1ad069d11d17a0d6a003ce1",
          "eventHash": "1056aa74d551b55f5fe160dd57e7a36cb5f250c429fcf70017b66f81cdf52904"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308114-13ab0d61",
          "changeId": "demo-minimal-loop",
          "eventType": "PROD_DEPLOYED",
          "stage": "Deployment",
          "occurredAt": "2026-08-30T04:26:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.114Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "deployment",
          "sourceEventId": null,
          "object": {
            "type": "deployment",
            "ref": "DEP-20260830-001",
            "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "制品部署到 production",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
            "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
          },
          "attributes": {
            "dataMode": "synthetic",
            "deploymentId": "DEP-20260830-001",
            "environment": "production",
            "target": "https://example.invalid/demo"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "1056aa74d551b55f5fe160dd57e7a36cb5f250c429fcf70017b66f81cdf52904",
          "eventHash": "c7a76fabafb9e37f8846576437f2991733062920385c84ea7c295ff2cffedd76"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308114-8e51a565",
          "changeId": "demo-minimal-loop",
          "eventType": "EVAL_COMPLETED",
          "stage": "Test",
          "occurredAt": "2026-08-30T04:34:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.114Z",
          "actor": {
            "type": "system",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "eval",
          "sourceEventId": null,
          "object": {
            "type": "eval-run",
            "ref": "EVAL-145",
            "digest": "6700230bcd77abfa98ea590e6ccc6fd466b8900a128a529e81d0a37dcc50ae96"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "Runtime Eval 验证运行行为与 Spec 一致",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
            "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278",
            "deploymentId": "DEP-20260830-001"
          },
          "attributes": {
            "dataMode": "synthetic",
            "evalName": "runtime-smoke",
            "evalType": "runtime",
            "requirements": [
              "REQ-DEMO-001",
              "SCN-DEMO-001"
            ],
            "durationMs": 9200
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "c7a76fabafb9e37f8846576437f2991733062920385c84ea7c295ff2cffedd76",
          "eventHash": "a0e093fb7547e47458d2b8bf551c6638dc789a2b68f5c2d220d60b6b5e3bd3da"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308114-13782ffe",
          "changeId": "demo-minimal-loop",
          "eventType": "PROD_ACCEPTED",
          "stage": "Deployment",
          "occurredAt": "2026-08-30T04:40:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.114Z",
          "actor": {
            "type": "human-agent",
            "id": "Service Owner",
            "role": "experimenter"
          },
          "sourceSystem": "deployment",
          "sourceEventId": null,
          "object": {
            "type": "acceptance",
            "ref": "DEP-20260830-001",
            "digest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278"
          },
          "result": "passed",
          "reasonCode": null,
          "message": "服务负责人完成生产验收",
          "evidence": [],
          "anchors": {
            "specDigest": "7c72cb78a0f6b39567487de812b86972dd69ac5b333d8daec68d530d51d6fd7a",
            "commitOid": "6c6e251611bf486022828bc20e9607cf1c309c9a",
            "artifactDigest": "a7d8fb293314b043cf9304acca1c7e7688b36d520a900d3c267afc9179aeb278",
            "deploymentId": "DEP-20260830-001"
          },
          "attributes": {
            "dataMode": "synthetic",
            "deploymentId": "DEP-20260830-001",
            "observationWindowHours": 24
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "a0e093fb7547e47458d2b8bf551c6638dc789a2b68f5c2d220d60b6b5e3bd3da",
          "eventHash": "e0b8bda9ca7598d719dd37ae165854eafbce2e300628fbd8c71b4c53b6781a3c"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308114-310355c8",
          "changeId": "demo-minimal-loop",
          "eventType": "CAUSAL_REVIEW_COMPLETED",
          "stage": "Manage",
          "occurredAt": "2026-08-30T04:47:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.114Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "audit-cli",
          "sourceEventId": null,
          "object": {
            "type": "change",
            "ref": "demo-minimal-loop",
            "digest": null
          },
          "result": "observed",
          "reasonCode": null,
          "message": "首次失败起因确认为边界条件实现遗漏",
          "evidence": [],
          "anchors": {},
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "e0b8bda9ca7598d719dd37ae165854eafbce2e300628fbd8c71b4c53b6781a3c",
          "eventHash": "2238bbae571b32c183e989c6f32622200d23384943bb12751a9d14c358edf08f"
        },
        {
          "schemaVersion": 1,
          "eventId": "EVT-20260830045308114-8450248e",
          "changeId": "demo-minimal-loop",
          "eventType": "IMPROVEMENT_RECORDED",
          "stage": "Manage",
          "occurredAt": "2026-08-30T04:53:08.111Z",
          "recordedAt": "2026-08-30T04:53:08.114Z",
          "actor": {
            "type": "human-agent",
            "id": "Qoder + Human",
            "role": "experimenter"
          },
          "sourceSystem": "audit-cli",
          "sourceEventId": null,
          "object": {
            "type": "change",
            "ref": "demo-minimal-loop",
            "digest": null
          },
          "result": "observed",
          "reasonCode": null,
          "message": "将边界 Scenario 纳入模板与回归集",
          "evidence": [],
          "anchors": {},
          "attributes": {
            "dataMode": "synthetic"
          },
          "correlationId": "demo-minimal-loop",
          "causationId": null,
          "policyVersion": "audit-minimal-v1",
          "previousEventHash": "2238bbae571b32c183e989c6f32622200d23384943bb12751a9d14c358edf08f",
          "eventHash": "acd9024ae45c8ca4a94a298789737fb0f7c2ca9501d9fde80d5e770da4e7cfe4"
        }
      ]
    }
  ]
};
