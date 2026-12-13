# Refactoring: Centralized Design Tokens and Theme Stylesheets

## Context

The application is a pixel-art boxing slip trainer with an existing theme-switching system supporting Dark and Light themes.

The goal is to refine the styling architecture by introducing a centralized design token system and separating global design values from theme-specific styling.

Currently, styling values may be distributed across global stylesheets, CSS Modules, components, and theme-related styles.

Refactor this into a maintainable, consistent styling foundation without redesigning the application.

## 1. Initial Investigation

Before making changes, inspect:

- Existing global stylesheets.
- Current Dark and Light theme implementations.
- CSS variables and custom properties.
- Existing typography and spacing conventions.
- CSS Modules and component-level styles.
- Tailwind configuration, if present.
- Existing theme switching mechanism.
- Global resets and base styles.
- Existing responsive breakpoints.

Identify duplicated values, inconsistent naming, and opportunities for centralization.

Determine the smallest practical refactoring scope.

Do not assume particular file paths or styling technologies.

## 2. Proposed Styling Architecture

Introduce a centralized styles directory.

Suggested structure:

```text
src/
  styles/
    tokens.css
    global.css
    themes/
      dark.css
      light.css
```

Adapt the structure to existing project conventions.

### A. Global Tokens: tokens.css

Create a single source of truth for design values that should remain consistent regardless of the active theme.

Organize tokens into logical categories.

**Colors (primitive palette)**
- Neutral color scales.
- Gray shades.
- Other reusable primitive colors where appropriate.

**Spacing**
- Consistent spacing scale.
- Small, medium, and large spacing values.
- Component-level spacing values where justified.

**Typography**
- Font families.
- Font sizes.
- Font weights.
- Line heights.
- Letter spacing.

**Sizing**
- Common component dimensions.
- Control heights.
- Icon sizes.
- Layout-related sizing values.

**Borders and shapes**
- Border widths.
- Border radii.

**Effects**
- Shadows.
- Transitions.
- Animation durations.
- Easing functions.

**Layout**
- Z-index scale.
- Breakpoints, where they can be shared with the existing styling system.

Use a consistent naming convention.

Prefer a practical token scale over creating excessive individual variables.

Avoid introducing tokens for values that are genuinely one-off and do not benefit from centralization.

### B. Dark Theme: themes/dark.css

Move Dark theme-specific semantic variables into a dedicated stylesheet.

Examples:

- `--color-background`
- `--color-surface`
- `--color-surface-secondary`
- `--color-text-primary`
- `--color-text-secondary`
- `--color-border`
- `--color-border-strong`
- `--color-accent`
- `--color-accent-hover`
- `--color-control-background`
- `--color-control-active`

Preserve the existing Dark theme appearance as closely as possible.

Use global primitive tokens wherever appropriate.

### C. Light Theme: themes/light.css

Create a separate stylesheet containing the corresponding semantic variables for the Light theme.

Ensure:
- Consistent semantic token names across both themes.
- Appropriate contrast.
- Readable controls and interactive states.
- Consistent visual hierarchy.
- Compatibility with the existing pixel-art aesthetic.

Do not simply invert the Dark theme colors.

## 3. Token Naming and Responsibilities

Establish a clear distinction between:

**Primitive tokens:**

Represent raw design values.

Examples:

```css
--palette-gray-100
--palette-gray-500
--palette-gray-900

--spacing-1
--spacing-2
--spacing-3

--radius-sm
--radius-md
```

**Semantic tokens:**

Represent the purpose of a value within the interface.

Examples:

```css
--color-background
--color-surface
--color-text-primary
--color-border
--color-accent
```

Components should primarily consume semantic tokens rather than directly referencing primitive palette values.

Theme files should map semantic tokens to global primitive values.

Avoid introducing multiple layers of indirection without a clear benefit.

## 4. Integration with Existing Theme Switching

Preserve the existing theme switching functionality.

Requirements:

- Dark remains the default theme.
- Light and Dark themes use the same semantic variable names.
- Theme switching continues to work immediately.
- Existing localStorage persistence remains functional.
- Theme initialization and restoration behavior remain unchanged.
- Avoid duplicating theme state or persistence logic.

Prefer a centralized theme selector using the existing mechanism, such as:

```css
:root,
[data-theme="dark"] {
  /* Dark theme variables */
}

[data-theme="light"] {
  /* Light theme variables */
}
```

Adapt selectors to the existing implementation.

Ensure all relevant stylesheets are imported correctly.

## 5. Refactor Existing Styles

Gradually migrate existing styling values to the new token system.

Prioritize:

1. Global application styles.
2. Controls header.
3. Training controls.
4. Playfield.
5. Combination manager and related overlays.
6. Shared components.

Requirements:

- Replace duplicated colors with semantic variables.
- Replace repeated spacing values with global spacing tokens where appropriate.
- Reuse typography and sizing tokens.
- Preserve existing component-specific styling.
- Avoid unnecessary component rewrites.
- Preserve CSS Modules where they remain useful.
- Maintain compatibility with Tailwind if it is part of the project.

Do not blindly replace every literal value.

Use judgment when a value is intentionally unique or represents a visual detail rather than a reusable design decision.

## 6. Tailwind and CSS Modules Compatibility

If Tailwind is present:

- Investigate its current configuration and version.
- Integrate design tokens with Tailwind using the appropriate mechanism for the installed version.
- Avoid maintaining separate, conflicting color and spacing systems.
- Prefer CSS variables as the underlying source of truth for theme-dependent values.

If CSS Modules are present:

- Ensure component styles can consume global custom properties.
- Avoid duplicating token definitions across modules.
- Preserve component style encapsulation.

Do not introduce Tailwind or another styling framework as part of this task if it is not already used.

## 7. Global Styles and Imports

Establish a clear import structure.

Ensure:
- Global tokens are loaded before theme styles.
- Theme styles are available before component rendering.
- Global resets and base styles remain centralized.
- Stylesheets are not imported redundantly.
- No unintended CSS specificity conflicts are introduced.

Keep global.css focused on resets, base element styles, and application-wide styling rather than becoming another token definition file.

## 8. Validation

Verify:

- Dark theme appearance remains unchanged.
- Light theme appearance remains consistent.
- Switching themes still works.
- Theme persistence still works after reload.
- No missing CSS variables.
- No unintended styling regressions.
- Existing responsive layouts remain intact.
- Components do not depend unnecessarily on primitive color values.
- No duplicate token definitions have been introduced.

Run available lint, type-check, test, and build commands.

Do not claim checks passed unless they were actually executed.

## 9. Implementation Workflow

1. Inspect the current styling architecture.
2. Identify reusable global values and theme-specific values.
3. Propose the final stylesheet structure.
4. Create centralized global tokens.
5. Extract Dark and Light theme variables.
6. Integrate the new stylesheets with the existing theme mechanism.
7. Refactor existing styles incrementally.
8. Verify both themes and responsive layouts.
9. Run relevant validation.
10. Summarize modified files and important architectural decisions.

## Constraints

- Preserve the existing visual design.
- Do not redesign the application.
- Do not introduce unnecessary abstractions.
- Avoid excessive tokenization.
- Maintain compatibility with existing CSS Modules and Tailwind setup.
- Preserve existing theme persistence.
- Avoid duplicated styling systems.
- Prefer semantic variables in components.
- Keep changes minimal, consistent, and maintainable.
- Inspect the actual repository before making assumptions.

**Implement the refactoring directly. Do not stop after planning unless a genuine blocker prevents implementation.**