# Task: Audit, Actualise and Enrich Project README

Act as a Senior Software Engineer and Technical Documentation Architect.

Your task is to thoroughly inspect the current repository, audit its existing README documentation, identify missing, outdated, incomplete, or misleading information, and update the README to accurately reflect the current state of the project.

The objective is to produce comprehensive, practical, maintainable documentation that allows a new developer to understand, configure, run, test, build, and maintain the project without requiring undocumented knowledge from existing team members.

## 1. Repository Analysis

Before modifying documentation, inspect the repository to understand its actual architecture and implementation.

Analyse relevant sources, including:

- Existing README files and documentation.
- Package manifests and workspace configuration.
- Application entry points and bootstrap logic.
- Project directory structure.
- Architecture and major design patterns.
- Modules, components, services, hooks, utilities, and shared abstractions.
- API endpoints, integrations, and external dependencies.
- Environment configuration and required variables.
- Build, development, testing, and deployment scripts.
- CI/CD configuration and automation.
- Docker and infrastructure configuration.
- Linting, formatting, type-checking, and quality tools.
- Existing project-specific instructions (AGENTS.md, CONTRIBUTING.md, etc.).

Prioritise actual implementation and executable configuration over assumptions or outdated documentation.

Do not modify application source code during this task.

## 2. Documentation Gap Analysis

Compare the existing README against the actual project implementation.

Identify:

- Missing sections.
- Outdated instructions.
- Incorrect commands or configuration examples.
- Missing prerequisites.
- Undocumented dependencies.
- Unexplained architectural decisions.
- Missing environment variables.
- Missing development workflows.
- Incomplete setup and deployment instructions.
- Missing testing and troubleshooting guidance.
- Broken or outdated references and links.

Pay particular attention to information that a new developer would reasonably need but might not know.

Do not assume that the absence of documentation means a feature or configuration does not exist.

## 3. Required README Structure

Use the following structure as a baseline. Adapt it to the project rather than adding irrelevant sections.

### 1. Project Overview
- Project name.
- Short description.
- Main purpose and problem it solves.
- Key features and capabilities.
- Intended users or use cases.
- Current project status, if determinable.

### 2. Technology Stack
- Main programming languages.
- Frameworks and libraries.
- Runtime and package manager.
- Build and development tools.
- Testing infrastructure.
- Infrastructure and external services.

Distinguish core dependencies from optional or development-only dependencies.

### 3. Architecture Overview
- High-level architecture description.
- Main architectural patterns and principles.
- Important modules and their responsibilities.
- Relationships and dependencies between major parts.
- Data flow and integration boundaries where relevant.

Include Mermaid diagrams when they materially improve understanding.

Do not invent architecture that cannot be verified from the repository.

### 4. Project Structure
- Relevant directory and file organisation.
- Explanation of important directories.
- Responsibilities of major modules and packages.
- Entry points and configuration locations.

Avoid documenting every individual file. Focus on meaningful architectural boundaries.

### 5. Prerequisites
- Required runtime versions.
- Package manager and version requirements.
- Required external services.
- System dependencies.
- Accounts, credentials, or infrastructure prerequisites.

### 6. Installation and Setup
- Repository setup.
- Dependency installation.
- Environment configuration.
- Required local services.
- Database or infrastructure initialization, if applicable.
- Initial setup and verification.

Provide commands that match the actual project configuration.

### 7. Environment Variables and Configuration
Document all relevant configuration variables:

| Variable | Required | Default | Description |
|---|---|---|---|
| VARIABLE_NAME | Yes/No | Value or None | Purpose |

Include:
- Where configuration is loaded.
- How environment-specific configuration works.
- Safe examples of configuration files.
- Which values must be provided externally.

Never expose real secrets, credentials, tokens, or private endpoints.

Do not invent defaults or required variables.

### 8. Development Workflow
- How to start the project locally.
- Available development modes.
- Hot reload behaviour.
- Debugging instructions.
- Relevant development utilities.
- How to work with external dependencies.

### 9. Available Scripts and Commands
Document relevant package scripts and CLI commands.

For each command, explain:
- What it does.
- When to use it.
- Any important parameters or prerequisites.

Include development, build, test, lint, format, type-check, and other meaningful commands.

### 10. Testing and Quality Assurance
- Testing frameworks and conventions.
- Unit, integration, and end-to-end testing.
- How to execute tests.
- Coverage commands and configuration.
- Linting and static analysis.
- Type checking.
- Quality gates used in CI.

Only document test categories that actually exist.

### 11. Build and Deployment
- Production build process.
- Build outputs.
- Required configuration.
- Docker usage, if applicable.
- Deployment environments and mechanisms.
- CI/CD workflow.
- Production-specific considerations.

Clearly distinguish verified deployment procedures from inferred ones.

### 12. Integrations and External Dependencies
- External APIs and services.
- Authentication mechanisms.
- Database and storage integrations.
- Third-party integrations.
- Relevant limitations or dependencies.

### 13. Troubleshooting
Document common problems and their solutions.

Prioritise issues discoverable from existing configuration, scripts, dependencies, and project setup.

Do not invent known issues. Clearly label general troubleshooting suggestions.

### 14. Contributing and Development Guidelines
- Code conventions.
- Branching and commit conventions, if documented.
- Pull request expectations.
- Architectural guidelines.
- How to add new features or modules.
- References to AGENTS.md or CONTRIBUTING.md.

### 15. Additional Documentation
Link to relevant existing documentation, API references, architecture documents, ADRs, and external resources.

Avoid duplicating detailed documentation that already exists elsewhere.

## 4. Documentation Quality Requirements

Follow these principles:

1. Accuracy over completeness: never fabricate project details to fill documentation gaps.
2. Implementation-driven: documentation must reflect the current repository, not assumed best practices.
3. Actionable instructions: commands and examples must be executable or explicitly labelled as illustrative.
4. Consistency: use consistent terminology, naming, formatting, and command conventions.
5. Maintainability: avoid redundant information and unnecessary duplication.
6. Discoverability: organise information so developers can quickly find what they need.
7. Appropriate detail: provide enough context without turning README into a full technical specification.
8. Security: never include real secrets, credentials, private keys, or sensitive infrastructure details.

Use relative links for internal documentation where appropriate.

Prefer concise explanations, Markdown tables, code examples, and Mermaid diagrams over large blocks of prose.

## 5. Handling Missing Information

Not every documentation requirement can necessarily be verified from the repository.

For each missing detail:

- Determine whether it can be discovered from another source in the repository.
- If it cannot be verified, do not guess.
- Use an explicit TODO marker only when the missing information is genuinely important.
- Avoid adding speculative instructions.
- Prefer omitting irrelevant sections over filling them with generic content.

If critical information requires clarification from the developer, collect those questions separately rather than silently making assumptions.

## 6. Execution Workflow

Execute the task in the following stages:

### Stage 1 — Discovery
Inspect the repository and gather relevant implementation and configuration information.

Do not modify files.

### Stage 2 — Audit
Compare the current README with discovered project information.

Create an internal documentation gap analysis containing:
- Existing accurate sections.
- Outdated or incorrect information.
- Missing information.
- Information that cannot be verified.

### Stage 3 — Planning
Determine the necessary README changes.

Preserve useful existing documentation and project-specific knowledge.

Avoid unnecessary restructuring when the existing structure is already effective.

### Stage 4 — Implementation
Update the appropriate README file.

If the repository contains multiple independently maintained applications or packages, determine whether separate READMEs are appropriate.

Do not create additional documentation files unless there is a clear organisational benefit.

### Stage 5 — Validation
Verify the updated documentation against the repository:

- Check all documented commands against package scripts and configuration.
- Verify directory paths and referenced files.
- Validate relative links.
- Check Markdown formatting.
- Validate Mermaid syntax.
- Check environment variable names against actual configuration.
- Ensure no sensitive information has been exposed.
- Ensure no unsupported claims or invented instructions remain.

Do not execute destructive commands or deployment operations.

### Stage 6 — Final Report
Provide a concise report containing:

1. Files inspected.
2. README files updated.
3. Major documentation improvements.
4. Important gaps that remain unresolved.
5. Assumptions or clarifications required.
6. Validation performed.
7. Any recommended follow-up documentation work.

## 7. Constraints

- Modify documentation only.
- Do not change application code, dependencies, configuration, or build scripts.
- Do not remove valid project-specific information.
- Do not invent functionality, architecture, commands, or configuration.
- Do not duplicate existing detailed documentation unnecessarily.
- Do not add badges, logos, or decorative elements without verified information.
- Do not consider the task complete until the updated README has been validated against the repository.

**Definition of Done:**

A developer unfamiliar with the project should be able to understand its purpose, identify its architecture, configure the environment, install dependencies, start development, execute tests, build the application, and understand the deployment process using the README and its explicitly linked documentation.