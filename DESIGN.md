---
name: Spec-to-Production Audit Console
description: A flight-recorder dossier for one verifiable software change.
colors:
  recorder-ink: "#162129"
  gunmetal: "#2B3A43"
  slate: "#60717B"
  cold-paper: "#F1F4F3"
  panel: "#FFFFFF"
  rule: "#CBD3D5"
  safety-orange: "#D9621E"
  verified-green: "#1F7351"
  warning-amber: "#9A6818"
  failure-red: "#A9363E"
  info-blue: "#2C6885"
  tonal-ink-1: "#3B4B54"
  tonal-ink-2: "#46565F"
  tonal-ink-3: "#52636C"
  tonal-ink-4: "#53656F"
  tonal-ink-5: "#596970"
  tonal-slate-1: "#6D7B83"
  tonal-slate-2: "#81919A"
  tonal-slate-3: "#9EAAAE"
  tonal-rule-1: "#ABd1C0"
  tonal-rule-2: "#BFCBD0"
  tonal-rule-3: "#CBD5D9"
  tonal-rule-4: "#CDD8DC"
  tonal-rule-5: "#D7E0E3"
  tonal-rule-6: "#E1E6E7"
  tonal-rule-7: "#E2E7E9"
  tonal-paper-1: "#EDF0F1"
  tonal-paper-2: "#EEF2F1"
  tonal-paper-3: "#F0F3F2"
  tonal-paper-4: "#F6F8F7"
  tonal-paper-5: "#F7F9F8"
  tonal-paper-6: "#F8FAF9"
  tonal-paper-7: "#F9FAF9"
  verified-dark: "#145A3D"
  verified-soft: "#D8EFE4"
  verified-soft-2: "#E5F2EC"
  verified-rule: "#ABD1C0"
  warning-dark: "#6F3510"
  warning-dark-2: "#87410E"
  warning-dark-3: "#8B5B12"
  warning-soft: "#F6E7D8"
  warning-soft-2: "#F7EDD9"
  warning-rule: "#E2B88D"
  failure-soft: "#F8E5E6"
  failure-soft-2: "#FFF8F8"
  failure-rule: "#DFA8AC"
  info-dark: "#194D66"
  info-soft: "#D9EAF2"
  info-soft-2: "#E2EFF4"
  accent-dark: "#A94613"
  accent-soft: "#FFF1E5"
  accent-rule: "#FFB784"
  accent-rule-2: "#FFD4BC"
  review-purple: "#76548D"
typography:
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  data:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 550
    lineHeight: 1.4
  scale:
    micro: "9px"
    tiny: "10px"
    caption: "11px"
    data-small: "12px"
    label: "13px"
    compact: "14px"
    body-small: "15px"
    body: "16px"
    subhead: "18px"
    title-small: "21px"
    title: "22px"
    title-large: "24px"
rounded:
  marker: "3px"
  control: "4px"
  compact-panel: "6px"
  dense-panel: "7px"
  panel: "8px"
  circle: "50%"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.safety-orange}"
    textColor: "{colors.panel}"
    rounded: "{rounded.control}"
    padding: "10px 14px"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.recorder-ink}"
    rounded: "{rounded.panel}"
    padding: "16px"
---

# Design System: Spec-to-Production Audit Console

## Overview

**Creative North Star: “Flight Recorder Docket / 飞行记录器案卷”**

The console behaves like a flight-data investigation surface adapted to software delivery: a restrained engineering sheet, a continuous evidence spine, exact timestamps, and a safety-orange seal that appears only where a human commits or an immutable anchor is locked. It rejects both the generic SaaS card wall and the cyberpunk command center. The page is dense because an auditor is doing work, but every density choice serves a trace question.

**Key Characteristics:** continuous chain over isolated cards; thin engineering rules; explicit unknown and failed states; one orange commitment signal; hashes and event IDs in mono; no decorative motion.

## Colors

Cold paper and gunmetal create an office-safe engineering instrument; semantic colors are reserved for evidence state.

**The Seal Rule.** Safety orange marks a commitment, selected evidence, or the one primary action. It never decorates inactive surfaces.

## Typography

Use the platform UI stack for Chinese/English operational copy. Use the system monospace stack only for digest, OID, event IDs, durations and raw payloads. Headings remain compact; hierarchy comes from position, rule weight and whitespace rather than oversized display type.

## Layout

The page uses a 12-column desktop grid with a sticky change passport, a full-width evidence spine, and two-column analytical regions. The event ledger spans the page. At widths below 880px the evidence spine becomes vertical, metric controls stack, and the inspector becomes an in-flow sheet. Spacing follows 4/8/16/24/32px.

## Elevation & Depth

Surfaces are separated by tone and 1px rules. Shadows appear only on the evidence inspector and sticky passport when they overlap content. The core evidence chain stays flat so its relationships remain visually honest.

## Shapes

Operational surfaces use 8px corners; controls use 4px. Status marks are geometric and paired with text: solid circle for pass, ring for active, diamond for review, octagon for failure, shield outline for waiver, hatched square for unknown.

## Components

### Evidence Spine

A single connected rail represents Change → Spec → Code → Test → Artifact → Deployment. Nodes show state, anchor, actor, time and evidence count. Edges show exact duration and whether the linkage is verified. Evals are a second verification rail under the primary chain rather than a seventh object.

### Event Ledger

Dense, semantic table with sticky header, keyboard-selectable rows and a single evidence inspector. The table is always present because visual summaries are projections, not the source of audit truth.

### Buttons and Filters

Native-looking compact controls with visible focus rings. The primary orange action is limited to export or copy of evidence; filters and lenses are neutral until selected.

## Do's and Don'ts

### Do:

- **Do** show full values in the inspector even when hashes are shortened in the chain.
- **Do** pair every status color with an icon and explicit label.
- **Do** display synthetic, missing, late and unknown data conspicuously.
- **Do** make every computed metric reveal its source events and formula.

### Don't:

- **Don't** use a single green overall score when one anchor or source is missing.
- **Don't** turn Qoder conversation text into a management metric.
- **Don't** hide failed attempts after a later pass.
- **Don't** use gradients, glass, neon, decorative charts or animated page entrances.
