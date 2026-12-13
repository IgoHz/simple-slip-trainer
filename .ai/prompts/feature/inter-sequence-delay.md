# Feature: Configurable Inter-Sequence Delay (Fixed / Adaptive Tempo)

## Context

The application is a pixel-art boxing slip trainer with three training modes:

- Random Singles
- Combinations
- Mixed

The trainer supports:
- Four punch types: Left Straight, Right Straight, Left Hook, Right Hook.
- Randomized single-punch generation.
- Predefined and user-editable punch combinations.
- Configurable training rate / tempo.
- Configurable intervals between individual punches inside combinations.
- Existing state persistence through localStorage.

Implement an additional timing configuration that controls the delay between completed training sequences.

The delay must support two strategies:

1. Fixed delay.
2. Adaptive delay based on the current training tempo.

The configuration should be independent for each training mode.

## 1. Understand Existing Timing Architecture

Before implementation, inspect:

- Current training rate / tempo implementation.
- How training intervals are calculated.
- Existing combination playback scheduler.
- Existing interval between punches inside combinations.
- Random Singles, Combinations, and Mixed mode selection logic.
- Pause, resume, reset, and stop behavior.
- Existing persisted settings and localStorage utilities.
- Current controls UI and responsive layout.

Identify where the next training sequence is scheduled after the current sequence completes.

The new feature must extend the existing scheduling architecture rather than introduce a separate timer system.

### Important distinction

Keep the following timing concepts independent:

**Intra-sequence interval**
- Delay between individual punches within one combination.
- Existing functionality.
- Must remain unchanged.

**Inter-sequence delay**
- Delay after a complete sequence finishes and before the next sequence begins.
- New functionality.
- Applies to both individual punches and complete combinations.

Do not accidentally apply the inter-sequence delay between punches inside a combination.

## 2. Delay Configuration Model

Introduce a type-safe configuration for inter-sequence delay.

Suggested conceptual model:

```ts
type DelayStrategy = "fixed" | "adaptive";

type SequenceDelayConfig = {
  strategy: DelayStrategy;
  fixedDelayMs: number;
  adaptiveMultiplier: number;
};
```

Adapt the model to existing project conventions.

The configuration should be independently configurable for:

- Random Singles
- Combinations
- Mixed

Use sensible defaults based on the existing trainer tempo and scheduling behavior.

Avoid unnecessarily complicated configuration structures.

### Mode-specific configuration

Each training mode should retain its own delay settings when switching between modes.

Changing the delay configuration in one mode must not unexpectedly modify the other modes.

## 3. Fixed Delay Strategy

When `strategy` is `fixed`:

- Use `fixedDelayMs` as the exact recovery delay between completed sequences.
- The value should be configurable by the user.
- Apply the delay consistently regardless of the current training tempo.

Example:

- Combination finishes.
- Wait 1200 ms.
- Start the next combination.

The fixed delay must not change when the training rate changes.

Use sensible minimum and maximum bounds to prevent invalid or unreasonable values.

## 4. Adaptive Delay Strategy

When `strategy` is `adaptive`:

Calculate the recovery delay dynamically using the current training tempo.

Requirements:

- Faster tempo should result in shorter recovery.
- Slower tempo should result in longer recovery.
- The calculation should be deterministic.
- The delay should be recalculated using the current tempo when scheduling the next sequence.
- Use `adaptiveMultiplier` to allow users to control the amount of recovery time.

Suggested conceptual formula:

```ts
adaptiveDelayMs =
  baseIntervalMs * adaptiveMultiplier;
```

Here, `baseIntervalMs` should be derived from the existing training tempo/rate calculation.

Do not assume that the displayed rate value is directly equivalent to milliseconds.

Inspect the existing rate implementation and reuse its actual timing semantics.

If necessary, introduce a small pure utility that converts the current tempo into an appropriate base interval.

Clamp the final delay to sensible minimum and maximum values.

Avoid introducing unnecessary mathematical complexity or additional timing models.

### Adaptive behavior example

The exact values should be derived from the existing trainer tempo implementation, but the intended behavior is:

| Training tempo | Recovery delay |
|---|---|
| Slow | Longer |
| Normal | Moderate |
| Fast | Shorter |

The adaptive multiplier should make it possible to increase or decrease recovery time without changing the underlying training tempo.

## 5. Behavior Across Training Modes

Apply the inter-sequence delay consistently according to the active training mode.

### Random Singles

Sequence structure:

```text
Single Punch
    ↓
Inter-sequence delay
    ↓
Single Punch
    ↓
Inter-sequence delay
    ↓
Single Punch
```

The delay is applied between individual punches.

### Combinations

Sequence structure:

```text
Combination A
    Punch 1
    Punch 2
    Punch 3
        ↓
    Inter-sequence delay
        ↓
Combination B
    Punch 1
    Punch 2
    Punch 3
```

The delay is applied only after the entire combination finishes.

It must not interfere with the existing interval between punches inside a combination.

### Mixed

Sequence structure:

```text
Single Punch
    ↓
Inter-sequence delay
    ↓
Combination
    Punch 1
    Punch 2
    Punch 3
    ↓
Inter-sequence delay
    ↓
Single Punch
```

The delay is applied between complete training sequences regardless of whether the previous or next sequence is a single punch or a combination.

Use the delay configuration associated with the active Mixed mode.

Do not introduce separate timing settings for individual transitions such as Single → Combination or Combination → Single.

Keep the initial implementation simple and predictable.

## 6. UI and Controls

Add controls for configuring the inter-sequence delay.

Investigate the existing controls UI and determine the most appropriate placement without overcrowding the interface.

Suggested presentation:

**Inter-Sequence Delay**

- Strategy selector: Fixed / Adaptive.
- Fixed mode: delay value in milliseconds.
- Adaptive mode: multiplier control.

Use existing UI components and styling conventions.

### Fixed mode controls

Provide a numeric input or slider for milliseconds.

Display the current value clearly.

### Adaptive mode controls

Provide a slider or suitable numeric input for the adaptive multiplier.

Display the current multiplier clearly.

Consider showing a calculated preview of the resulting delay using the current training tempo.

For example:

```text
Adaptive × 1.5
Current tempo: 800 ms
Calculated recovery: 1200 ms
```

The example is illustrative; use actual timing values from the application.

### Mode-specific settings

Make it clear which training mode is being configured.

Reuse the existing mode selector or existing controls organization where practical.

Avoid adding a large separate settings screen just for this feature.

Preserve the existing responsive layout and mobile controls behavior.

## 7. Persistence

Persist all delay settings using the existing localStorage state-management approach.

Requirements:

- Persist settings independently for each training mode.
- Restore settings after page reload.
- Apply sensible defaults when settings do not exist.
- Handle malformed or outdated persisted values.
- Validate numeric values before applying them.
- Do not overwrite unrelated persisted application state.
- Avoid introducing a second persistence abstraction.

Ensure that switching training modes restores the appropriate delay configuration.

## 8. Scheduler Integration

Extend the existing scheduler to support inter-sequence delays.

Important requirements:

- Only one active training sequence should exist at a time.
- Never overlap unrelated sequences.
- Never accumulate queued sequences while waiting.
- Do not introduce duplicate timers or scheduling loops.
- Keep scheduling logic centralized.
- Reuse existing animation lifecycle and cleanup mechanisms.

### Rate changes

When training tempo changes:

- Fixed delay must remain unchanged.
- Adaptive delay must use the updated tempo for the next scheduling decision.
- Do not allow stale callbacks to schedule duplicate sequences.

### Pause / Resume

Pausing must freeze the current timing state.

If the trainer is paused during an inter-sequence delay:

- Preserve the remaining delay.
- Resume from the remaining time.
- Do not restart the entire delay unnecessarily.

If paused during a combination, preserve existing punch position and timing behavior.

### Reset / Stop

- Cancel pending inter-sequence delays.
- Clear pending scheduling state.
- Prevent previously scheduled callbacks from triggering after reset.
- Preserve configured delay settings.

### Configuration changes

Changing delay strategy, fixed delay, or adaptive multiplier during training should behave predictably.

Prefer applying new values to the next scheduling decision rather than unexpectedly interrupting an already executing sequence.

Avoid stale closures and race conditions.

## 9. Architecture

Keep a clear separation between:

- Delay configuration.
- Delay calculation.
- Training tempo.
- Sequence playback.
- Scheduling lifecycle.
- UI controls.
- Persistence.

Prefer pure functions for delay calculation.

For example, a utility that accepts the current tempo and delay configuration and returns the effective delay in milliseconds.

Keep the calculation independently testable.

Avoid:
- Duplicating timing logic.
- Adding another scheduler.
- Introducing external state-management libraries.
- Unnecessary abstractions.
- Changing existing combination playback semantics.

## 10. Testing and Validation

Add focused tests using the existing testing infrastructure.

Prioritize:

1. Fixed delay returns the configured value regardless of tempo.
2. Adaptive delay increases when tempo slows.
3. Adaptive delay decreases when tempo increases.
4. Adaptive multiplier affects the calculated delay correctly.
5. Delay boundaries are respected.
6. Each training mode uses its own configuration.
7. Random Singles applies delay between individual punches.
8. Combinations apply delay only after the complete combination.
9. Mixed mode applies delay between complete sequences.
10. Intra-combination intervals remain unaffected.
11. Pausing preserves remaining inter-sequence delay.
12. Resuming does not duplicate scheduled sequences.
13. Reset cancels pending delays.
14. Existing randomized single-punch and combination behavior remains functional.

Use fake timers and deterministic tests where appropriate.

Run relevant TypeScript, lint, test, and build checks.

Do not claim checks passed unless they were actually executed.

## 11. Implementation Workflow

1. Inspect existing timing and scheduling architecture.
2. Identify the actual relationship between training tempo and current scheduling intervals.
3. Identify the correct integration point for inter-sequence delay.
4. Briefly outline the implementation approach.
5. Implement the delay configuration model.
6. Implement fixed and adaptive delay calculations.
7. Integrate the delay into the existing scheduler.
8. Add mode-specific settings.
9. Add UI controls.
10. Integrate persistence.
11. Add focused tests.
12. Run relevant validation.
13. Summarize modified files and important implementation decisions.

## Constraints

- Preserve existing punch behavior.
- Preserve existing intra-combination timing.
- Do not change the meaning of the existing training rate control.
- Do not introduce overlapping sequences.
- Do not introduce another scheduling system.
- Keep mode-specific configurations independent.
- Reuse existing persistence mechanisms.
- Avoid unnecessary UI complexity.
- Keep changes focused and maintainable.
- Inspect the actual repository before making assumptions.

**Implement the feature directly. Do not stop after planning unless a genuine blocker prevents implementation.**