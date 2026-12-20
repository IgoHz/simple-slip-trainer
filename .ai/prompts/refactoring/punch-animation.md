# Bug Fix: Preserve Punch Animation State During Pause / Resume

## Context

The application is a pixel-art boxing slip trainer with:

- Four punch types: Left Straight, Right Straight, Left Hook, Right Hook.
- Animated punch representations.
- Randomized single-punch training.
- Sequential punch combinations.
- Configurable training rate and combination intervals.
- Pause / resume / reset functionality.

There is an issue with the current pause/resume implementation.

### Current behavior

When the user presses Pause while a punch animation is active:

1. The currently displayed punch freezes temporarily.
2. The punch animation disappears after a short gap.
3. When Play/Resume is pressed, a visual glitch occurs:
   - The previously active punch briefly appears in its animation's final state.
   - The animation then continues or transitions unexpectedly.

### Expected behavior

Pause should freeze the entire visual state of the currently active punch.

Resume should continue the exact same animation from the exact position where it was paused.

For example:

- A punch animation is 40% complete.
- The user presses Pause.
- The punch remains visible at exactly 40% of its animation.
- The user waits any amount of time.
- The user presses Resume.
- The animation continues from 40%, without restarting, jumping, disappearing, or displaying its final state unexpectedly.

The pause duration must not affect animation progress.

## 1. Investigate the Existing Implementation

Before making changes, inspect:

- Punch rendering components.
- Animation implementation (CSS animations, transitions, JavaScript, requestAnimationFrame, or other mechanisms).
- Punch mounting/unmounting conditions.
- Animation state and lifecycle.
- Animation completion callbacks.
- Training scheduler and timers.
- Combination playback state.
- Pause/resume state management.
- Any effects that react to changes in paused state.

Identify the actual cause of the disappearing animation and resume glitch.

Pay particular attention to whether pausing:
- Clears the active punch.
- Changes its key or causes component remounting.
- Resets animation-related state.
- Reinitializes animation styles.
- Triggers animation completion callbacks.
- Clears timers without preserving their remaining duration.
- Causes the next punch to be scheduled prematurely.

Do not assume the issue is exclusively related to CSS animations.

## 2. Preserve Animation Progress

Implement genuine animation freezing.

The active punch must preserve:

- Its visibility.
- Its current position.
- Its current scale.
- Its rotation.
- Its opacity.
- Any other animation-dependent visual properties.
- Its current animation progress.

The animation must not restart when resuming.

### Depending on the existing animation implementation:

**If CSS animations are used:**
- Investigate `animation-play-state: paused` and `animation-play-state: running`.
- Preserve the existing animation instance.
- Avoid changing animation keys, remounting components, or resetting animation properties.
- Ensure animation-fill behavior does not cause the final-state flash.

**If the Web Animations API is used:**
- Use the existing animation instance's pause/resume lifecycle.
- Preserve its current playback position.
- Avoid creating a new animation instance on resume.

**If requestAnimationFrame or JavaScript-driven animations are used:**
- Freeze animation progress while paused.
- Exclude paused time from elapsed animation time.
- Preserve the current animation state.
- Resume from the previously stored progress without a visual discontinuity.

Choose the approach that best fits the actual implementation.

Do not introduce a new animation technology just to fix this issue.

## 3. Preserve the Active Punch Lifecycle

Pausing must not be treated as completing or removing the current punch.

Requirements:

- Keep the currently active punch mounted.
- Do not clear the active punch when pausing.
- Do not trigger animation completion callbacks on pause.
- Do not advance the punch sequence.
- Do not select a new punch.
- Do not reset animation progress.
- Do not modify the punch's identity or React key unnecessarily.

Resume must continue the existing punch animation instance.

Only normal animation completion should trigger the existing punch completion logic.

## 4. Synchronize Animation and Training Scheduler

The animation lifecycle and training scheduler must remain synchronized.

This is particularly important because the application supports both individual punches and combinations.

Requirements:

- Pause must freeze the active animation and suspend pending punch scheduling.
- Preserve the remaining delay before the next scheduled punch.
- Resume must restore the remaining delay rather than starting a completely new interval.
- Do not accumulate timers while paused.
- Do not schedule duplicate punches.
- Do not skip punches in an active combination.
- Preserve the current position within a combination.
- Do not start another combination while the current one is suspended.

If a punch animation is currently running, it must finish naturally after resuming before the next punch is displayed.

If the animation has already completed but the scheduler is waiting for the next punch, preserve that waiting state as well.

Avoid changing the existing training-rate and combination-interval semantics.

## 5. Pause / Resume State Management

Review the existing pause state implementation.

Prefer a centralized, predictable lifecycle rather than introducing separate pause flags in unrelated components.

Ensure that:

- Multiple pause interactions do not create inconsistent states.
- Repeated Resume interactions do not start duplicate scheduling loops.
- Pause during an active combination works.
- Pause between combinations works.
- Pause during a single punch works.
- Pause immediately after starting training works.
- Reset while paused behaves correctly.
- Stopping training clears all relevant animation and scheduling state.
- Component unmount cleans up pending callbacks and timers.

Avoid stale closures and race conditions.

## 6. Visual Continuity

The transition between running, paused, and resumed states must be visually seamless.

Specifically:

- No punch disappearance.
- No flickering.
- No flash of the animation's final frame.
- No animation restart.
- No position or scale jumps.
- No duplicate punch rendering.
- No unexpected punch transition during the pause.

The paused screen should look exactly like the running screen at the instant Pause was pressed, except that animation progress has stopped.

## 7. Testing

Add or update focused tests using the existing testing infrastructure.

Prioritize the following scenarios:

1. Pause during an active punch preserves its animation progress.
2. Resume continues from the exact previous animation position.
3. The active punch remains visible throughout the pause.
4. No animation completion callback fires when pausing.
5. No new punch is selected while paused.
6. Remaining scheduler delay is preserved.
7. Pause/resume works during a combination.
8. Combination punch order is preserved.
9. Repeated pause/resume interactions do not create duplicate timers.
10. Reset while paused cleans up correctly.
11. Existing randomized single-punch behavior remains unchanged.

Where possible, use fake timers and deterministic animation tests.

If the actual visual issue cannot be reliably covered by unit tests, identify a suitable manual verification scenario.

## 8. Implementation Workflow

1. Inspect the current animation and scheduling implementations.
2. Identify the root cause of the disappearing animation and resume glitch.
3. Briefly explain the root cause and proposed fix.
4. Implement the smallest appropriate change.
5. Preserve existing punch rendering and animation behavior.
6. Update relevant tests.
7. Run TypeScript, lint, tests, and build checks where available.
8. Summarize the root cause, modified files, and verification results.

## Constraints

- Do not redesign the trainer UI.
- Do not change punch animations or their visual appearance.
- Do not change training-rate semantics.
- Do not rewrite the combination engine.
- Do not introduce unnecessary dependencies.
- Avoid unrelated refactoring.
- Preserve existing component identities and animation instances wherever possible.
- Prefer minimal changes to the current architecture.

**Important:** Do not implement pause as merely hiding the active punch or stopping the scheduler. The requirement is to freeze the existing visual animation instance and resume that exact animation from its previous progress.

Implement the fix directly. Do not stop after analysis unless a genuine blocker prevents implementation.