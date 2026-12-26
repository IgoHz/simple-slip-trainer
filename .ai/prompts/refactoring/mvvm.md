# Task: Refactor the Next.js Application to MVVM Architecture within FSD

Act as a Senior Frontend Architect specializing in React, Next.js, TypeScript, Feature-Sliced Design (FSD), and MVVM architecture.

Your task is to analyze the existing application and progressively refactor its frontend architecture to follow proper MVVM semantics while preserving the existing Feature-Sliced Design (FSD) structure.

This is an architectural refactoring, not a rewrite. Preserve existing functionality, business behavior, visual appearance, public APIs, and established project conventions unless a change is strictly necessary.

## 1. Architectural objectives

Introduce clear separation of concerns between:

- **View** — presentation and UI rendering.
- **ViewModel** — presentation state, derived state, UI-oriented orchestration and user interaction handling.
- **Model** — domain logic, business rules, entities, data access and domain operations.
- **Hooks** — React-specific integration, lifecycle management and reusable stateful behavior.

Apply these concepts consistently without introducing unnecessary architectural complexity.

### View

Views should:

- Focus primarily on rendering UI.
- Receive presentation data through props or ViewModels.
- Delegate user interactions to explicitly defined callbacks or ViewModel commands.
- Avoid containing business logic.
- Avoid implementing complex state transformations.
- Avoid directly orchestrating multiple API calls or domain operations.
- Avoid duplicating presentation logic across components.

Views may retain simple local presentation state when extracting it would introduce unnecessary complexity.

Prefer small, composable and declarative components.

### ViewModels

Introduce dedicated ViewModels for meaningful presentation units, such as pages, screens, complex widgets or feature-level UI compositions.

A ViewModel should:

- Expose the state required by its corresponding View.
- Provide derived and computed presentation state.
- Expose explicit commands/actions representing user intentions.
- Coordinate interactions between domain models, application services and UI state.
- Handle presentation-specific loading, error, success and empty states.
- Transform domain data into presentation-friendly structures when appropriate.
- Encapsulate complex UI orchestration.
- Keep implementation independent from visual components.

Use TypeScript interfaces or types to describe ViewModel contracts where this improves clarity.

Do not introduce a ViewModel for every component or simple hook.

Avoid ViewModels becoming oversized service objects or generic state containers.

### Hooks

Use custom hooks as the React integration mechanism.

Hooks should:

- Encapsulate React-specific state and lifecycle behavior.
- Provide reusable stateful functionality.
- Connect ViewModels to React components.
- Manage subscriptions and synchronization where necessary.
- Encapsulate reusable interaction logic.

Distinguish between:
- Domain/application hooks.
- Reusable UI behavior hooks.
- ViewModel composition hooks.

Do not use custom hooks as an excuse to move arbitrary code out of components without establishing clear responsibility boundaries.

### Model

Keep domain and application responsibilities outside presentation components.

Models should:

- Represent domain concepts.
- Encapsulate business rules and invariants.
- Provide domain-specific transformations.
- Remain independent of React rendering concerns.
- Avoid depending on presentation components or ViewModels.

Keep API communication, repositories, application services and domain logic in their appropriate existing FSD layers.

Do not introduce unnecessary classes or object-oriented abstractions. Prefer idiomatic TypeScript and functional composition where appropriate.

## 2. FSD compatibility

Preserve the existing Feature-Sliced Design architecture.

Respect existing layer responsibilities and import restrictions.

Use the existing project conventions for:

- app
- pages (if present in the current FSD version)
- widgets
- features
- entities
- shared

Place ViewModels according to their actual ownership and reuse scope.

Suggested organizational conventions (adapt to the existing repository):

- Feature-specific ViewModels belong to the corresponding feature.
- Entity-specific presentation logic belongs to the corresponding entity when genuinely reusable at that level.
- Widget-level ViewModels belong to widgets.
- Page-level ViewModels belong to pages.
- Shared hooks should only contain genuinely reusable cross-feature functionality.

Do not create a global ViewModels layer merely to satisfy MVVM terminology.

Maintain FSD public API conventions and avoid cross-slice internal imports.

## 3. Next.js and React considerations

Respect the existing Next.js architecture and rendering strategy.

Pay particular attention to:

- Server Components versus Client Components.
- Server-side data fetching.
- Client-side interactive state.
- Server Actions.
- Route-level loading and error boundaries.
- Suspense boundaries.
- Hydration and serialization constraints.

Do not unnecessarily convert Server Components into Client Components.

Server-side data fetching should remain on the server when appropriate.

ViewModels requiring React hooks or client-side interactivity must be implemented in the appropriate client boundary.

Avoid introducing unnecessary client-side state when server-rendered data is sufficient.

Do not introduce global state management libraries unless the existing architecture genuinely requires them.

## 4. State management principles

Establish clear ownership of state.

Distinguish between:

- Domain state.
- Application state.
- Server/remote state.
- Presentation state.
- Ephemeral component state.

Avoid duplicating state across View, ViewModel and Model.

Prefer derived state over storing redundant values.

Use existing state management solutions and libraries.

Do not introduce additional dependencies unless absolutely necessary.

Ensure asynchronous operations have predictable loading, error and completion behavior.

## 5. Refactoring principles

Follow these rules throughout the refactoring:

1. Analyze before changing code.
2. Identify architectural responsibilities of existing components, hooks and services.
3. Refactor incrementally, preserving behavior.
4. Prefer minimal and focused changes.
5. Avoid speculative abstractions and premature generalization.
6. Avoid unnecessary component or file proliferation.
7. Preserve existing naming conventions unless they conflict with the new architecture.
8. Do not create abstractions that simply forward arguments without adding meaningful responsibility.
9. Avoid circular dependencies.
10. Keep dependencies flowing in accordance with FSD rules.
11. Preserve existing TypeScript strictness and type safety.
12. Do not use `any` or unsafe type assertions to simplify refactoring.
13. Avoid backward-compatibility wrappers that have no actual consumers.
14. Remove obsolete code only after verifying that it is no longer used.

The result should be idiomatic React and TypeScript, not an artificial implementation of classical object-oriented MVVM.

## 6. Testing

Preserve and extend the existing testing strategy.

Prioritize:

- Unit tests for domain logic.
- Unit tests for ViewModel behavior and state transitions.
- Hook tests where React-specific behavior requires them.
- Component tests focused on rendering and user interactions.
- Integration tests for important feature workflows.

Tests should verify behavior and contracts rather than internal implementation details.

Avoid excessive mocking that makes tests disconnected from actual application behavior.

## 7. Execution workflow

Work incrementally using the following process.

### Phase 1 — Repository analysis

Analyze the project structure, existing FSD boundaries, React/Next.js patterns, state management, hooks, services and testing conventions.

Identify:
- Components mixing presentation and business logic.
- Components with excessive internal state.
- Hooks containing unrelated responsibilities.
- Duplicated presentation logic.
- Business logic implemented inside React components.
- Missing or poorly defined ViewModel responsibilities.
- Architectural inconsistencies and dependency violations.

Do not modify files during this phase.

### Phase 2 — Architectural proposal

Produce a concise architectural assessment.

Describe:
- Current architectural problems.
- Proposed MVVM conventions.
- Recommended ViewModel organization within FSD.
- Naming and file organization conventions.
- State ownership guidelines.
- Migration strategy.

Include concrete examples from the existing repository.

Identify architectural decisions that require clarification before proceeding.

Do not overengineer the proposed architecture.

### Phase 3 — Incremental implementation

Refactor the application incrementally.

For each meaningful unit:

1. Identify its current responsibilities.
2. Define the appropriate ViewModel contract.
3. Extract presentation orchestration and derived state.
4. Extract reusable React-specific logic into hooks when justified.
5. Move domain logic into the appropriate Model/application layer.
6. Simplify the View into a declarative presentation component.
7. Update imports and public APIs.
8. Update or introduce relevant tests.
9. Run relevant validation.

Prioritize the most problematic and representative areas first.

Use the established architecture as a template for subsequent refactoring.

Avoid performing a massive application-wide rewrite in a single operation.

### Phase 4 — Architectural review

Review the resulting implementation.

Verify:

- Views are primarily declarative.
- ViewModels own meaningful presentation orchestration.
- Hooks have clear React-specific responsibilities.
- Models do not depend on presentation concerns.
- FSD boundaries are respected.
- Server and Client Component boundaries remain correct.
- No redundant state or unnecessary abstractions were introduced.
- Existing behavior is preserved.
- Tests, type checking and linting pass.

Identify remaining architectural inconsistencies and address those justified by the scope.

## 8. Definition of Done

The refactoring is complete when:

- The application follows consistent MVVM semantics within FSD.
- Complex presentation logic is separated from Views.
- ViewModels have explicit responsibilities and well-defined contracts.
- React-specific behavior is appropriately encapsulated in hooks.
- Domain logic is independent of UI implementation.
- State ownership is clear.
- Next.js rendering boundaries are preserved.
- Existing functionality remains unchanged.
- Relevant tests, linting and TypeScript checks pass.

## 9. Important constraints

Do not blindly apply MVVM to every file.

Do not create empty ViewModels simply to make the architecture look consistent.

Do not introduce unnecessary classes, interfaces, factories, dependency injection containers or abstractions.

Do not turn simple components into multi-file architectural structures without a tangible benefit.

Do not replace existing working libraries or state management solutions.

Do not sacrifice React and Next.js idiomatic patterns for theoretical purity.

**The primary objective is a maintainable, scalable separation of presentation, presentation orchestration, React integration and domain logic — not architectural ceremony.**