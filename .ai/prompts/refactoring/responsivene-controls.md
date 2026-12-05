# Task: Responsive Controls Section Redesign and Header Refactoring

## Context

The application is a pixel-art boxing slip trainer.

The controls section has evolved over several iterations and currently includes:

- Training rate controls (- / current rate / +).
- Training duration / timer.
- Start, pause, and stop controls.
- Training mode selector:
  - Random Singles
  - Combinations
  - Mixed
- Combination Manager entry point (burger menu), opening a combination editor.
- Mobile controls expand/collapse functionality.

The application also has a responsive playfield and an existing pixel-art / retro arcade visual identity.

After introducing the training mode selector and Combination Manager, the current controls section no longer behaves consistently on smaller screens.

The goal is to investigate and redesign the controls section's responsive architecture, improving usability, layout consistency, and maintainability without compromising the existing visual identity or functionality.

**This is primarily a responsive UI architecture and layout refactoring task, not a complete application redesign.**

## 1. Investigate the Existing Implementation

Before making changes, inspect:

- Controls header component and its children.
- Existing desktop and mobile layouts.
- Training mode selector implementation.
- Rate controls and timer.
- Start/pause/stop controls.
- Combination Manager trigger and its responsive behavior.
- Mobile controls expand/collapse implementation.
- Existing breakpoints and responsive CSS.
- Component hierarchy and styling conventions.
- Playfield dimensions and available viewport space.

Identify the actual reasons for the current layout problems.

Look for:
- Excessive horizontal space consumption.
- Inconsistent alignment.
- Unnecessary wrapping.
- Controls becoming too narrow.
- Overflow and clipping.
- Duplicated desktop/mobile markup.
- Overly complex breakpoint-specific styling.
- Controls competing for visual priority.

Do not assume that the current component hierarchy or layout strategy should be preserved.

## 2. Design Investigation and Architecture

Evaluate modern responsive UI patterns suitable for a compact, control-heavy application.

Consider:

- Adaptive toolbar.
- Responsive control groups.
- Multi-row toolbar.
- Collapsible control sections.
- Overflow menu for secondary actions.
- Desktop side panel / drawer.
- Mobile expandable panel or bottom sheet.

Determine which approach best fits the existing application.

Do not blindly implement every pattern.

Prefer the simplest layout that provides good usability across viewport sizes.

Before implementation, briefly describe:
1. Problems identified in the current implementation.
2. Proposed control grouping and hierarchy.
3. Desktop, tablet, and mobile behavior.
4. Components that need modification or extraction.

Then implement the chosen solution directly.

## 3. Control Hierarchy and Grouping

Review the responsibility of each control and organize them into logical groups.

Suggested conceptual grouping:

### Application / Management Actions
- Combination Manager trigger.
- Other secondary application-level actions, if present.

### Training Configuration
- Training mode selector.
- Training rate controls.
- Other training configuration options.

### Training Execution
- Start / pause.
- Stop / reset.
- Timer / elapsed time.

The grouping above is a starting point, not a mandatory component structure.

Consider which controls should remain visible at all times and which can be collapsed on narrower screens.

Important:
- Preserve access to essential training actions.
- Avoid hiding frequently used controls unnecessarily.
- Do not make the user navigate through multiple menus for basic training operations.
- Maintain a clear visual distinction between configuration and execution actions.

## 4. Responsive Behavior

Design the layout around available viewport width rather than relying exclusively on conventional device categories.

### Desktop

- Prefer a compact, unified horizontal toolbar.
- Keep related controls visually grouped.
- Avoid unnecessary vertical space consumption.
- Keep the Combination Manager entry point accessible.
- Avoid excessive empty space or inconsistent alignment.
- Prevent controls from becoming unnecessarily spread out.

### Tablet / Intermediate Widths

- Allow controls to reorganize naturally.
- Consider multiple rows or adaptive grouping.
- Prevent individual controls from shrinking below usable dimensions.
- Avoid awkward wrapping and isolated controls on separate lines.
- Preserve a clear visual hierarchy.

### Mobile

- Keep the header compact.
- Preserve the existing expandable/collapsible controls functionality.
- Keep the expand/collapse trigger on the RIGHT side of the header.
- Keep the Combination Manager burger button on the LEFT side.
- Make essential training actions accessible without excessive interaction.
- Organize secondary controls into a compact expandable area.
- Ensure the expanded panel does not unnecessarily obstruct the playfield.
- Consider a bottom sheet or another suitable presentation if it improves usability.

The exact responsive composition should be determined after inspecting the existing implementation.

Do not force all desktop controls into a single compressed mobile row.

## 5. Component Responsibilities

Review whether the current controls header has too many responsibilities.

Consider extracting smaller components or grouping related controls where this improves maintainability.

Potential responsibilities:

- ControlsHeader: overall layout and primary actions.
- TrainingModeSelector: training mode selection.
- TrainingRateControl: rate adjustment.
- TrainingExecutionControls: start/pause/stop.
- TrainingTimer: timer presentation.
- CombinationManagerTrigger: opens the existing combination editor.
- MobileControlsPanel: mobile-specific expandable presentation.

These are conceptual examples, not mandatory component names.

Avoid creating components for every individual button.

Keep state ownership consistent with the existing application architecture.

Avoid duplicating business logic or maintaining separate desktop/mobile state.

## 6. Visual Design

Preserve the existing retro pixel-art aesthetic.

Maintain:
- Existing typography and pixel fonts.
- Existing color palette.
- Border and separator conventions.
- Button styling.
- Consistent spacing.
- Existing active, disabled, hover, and focus states.

Improve:
- Visual grouping.
- Alignment.
- Spacing consistency.
- Control proportions.
- Readability.
- Interaction affordances.

Avoid:
- Introducing an unrelated modern dashboard aesthetic.
- Excessive rounded cards if they conflict with the existing design.
- Unnecessary shadows and gradients.
- Decorative elements without functional value.
- Arbitrary fixed widths.
- Excessive breakpoint-specific overrides.

## 7. Responsive Engineering Best Practices

Apply modern responsive CSS practices appropriate to the existing stack.

Consider:
- CSS Grid and Flexbox.
- Intrinsic sizing.
- min-width: 0 where appropriate.
- minmax() and clamp() where useful.
- Container queries if they provide a genuine benefit.
- Existing project breakpoints and design tokens.
- Safe-area insets on mobile devices.
- Touch-friendly interaction dimensions.
- Avoiding horizontal overflow.

Prefer content-driven layouts over device-specific hardcoded dimensions.

Do not introduce a responsive UI framework or additional dependencies.

Avoid unnecessary JavaScript-based viewport detection when CSS can solve the problem.

If responsive behavior requires component state, keep it minimal and deterministic.

## 8. Functional Requirements

All existing functionality must remain intact.

Verify:

- Training mode selection works.
- Rate adjustment works.
- Timer remains accurate.
- Start/pause/stop controls work.
- Mobile controls can expand and collapse.
- Combination Manager opens and closes correctly.
- Combination editing functionality remains unaffected.
- Existing application state persistence remains intact.
- Responsive layout changes do not reset training state.
- No duplicate event handlers or state implementations are introduced.

## 9. Validation

Test the controls section at representative viewport widths, including:

- 1440px desktop.
- 1024px intermediate desktop/tablet.
- 768px tablet.
- 430px mobile.
- 390px mobile.
- 360px narrow mobile.

These are validation examples, not mandatory breakpoint definitions.

Check:
- No horizontal overflow.
- No clipped controls.
- No overlapping elements.
- No unexpectedly wrapped labels.
- Consistent spacing and alignment.
- Usable touch targets.
- Correct collapsed and expanded states.
- Proper behavior when the Combination Manager is open.

If browser-based visual testing is available, inspect actual rendered layouts rather than relying exclusively on CSS inspection.

Run relevant lint, TypeScript, tests, and build checks.

## 10. Implementation Workflow

1. Inspect the current controls implementation.
2. Identify the actual responsive layout problems.
3. Evaluate suitable modern responsive patterns.
4. Propose the simplest appropriate layout architecture.
5. Refactor the controls section and header.
6. Preserve all existing functionality.
7. Validate desktop, intermediate, and mobile layouts.
8. Run relevant project checks.
9. Summarize the changes and design decisions.

## Constraints

- Do not redesign the entire application.
- Do not modify the boxing playfield or punch mechanics.
- Do not change training behavior or business logic.
- Do not remove existing controls.
- Keep the Combination Manager functionality intact.
- Keep the mobile expand/collapse trigger on the RIGHT.
- Keep the Combination Manager trigger on the LEFT.
- Avoid unnecessary dependencies.
- Avoid excessive component abstraction.
- Prefer minimal, maintainable changes.
- Follow existing project conventions.
- Inspect actual repository files before making assumptions.

**Implement the redesign directly. Do not stop after producing a plan unless a genuine blocker prevents implementation.**