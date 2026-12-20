# Feature: Import & Export Punch Combinations via JSON

## Context

The application is a pixel-art boxing slip trainer with an existing Combination Manager.

Current functionality includes:
- Four punch types: Left Straight, Right Straight, Left Hook, Right Hook.
- Predefined punch combinations.
- Creating, editing, and deleting combinations.
- Persisting the combination collection in localStorage.
- A combination engine consuming the persisted collection.
- A responsive Combination Manager accessible through the controls header.

Implement the ability to **export and import punch combinations using JSON files**.

The primary goal is to allow users to:
- Back up their custom combinations.
- Share combinations with other users.
- Restore previously exported configurations.
- Transfer combinations between browser sessions or devices.

Extend the existing Combination Manager and persistence architecture. Do not introduce a separate configuration management screen.

## 1. Initial Investigation

Before implementation, inspect:

- Combination data model and TypeScript types.
- Default combination presets.
- Existing localStorage persistence implementation.
- Combination Manager UI.
- Existing CRUD operations.
- Punch type identifiers.
- Existing validation conventions.
- Current responsive design patterns.

Identify the smallest implementation that integrates naturally with the existing architecture.

Do not assume file paths or introduce duplicate data models.

## 2. Export Functionality

Add an Export action to the existing Combination Manager.

### Expected behavior

- Export the complete current combination collection.
- Generate a downloadable `.json` file.
- Include all necessary combination properties.
- Preserve stable combination IDs.
- Preserve exact punch sequence order.
- Preserve optional properties supported by the current data model.
- Use readable, consistently formatted JSON (pretty-printed).

### File naming

Generate a descriptive filename, for example:

`boxing-combos-2026-12-20.json`

Use the current date when generating the filename.

### Export schema

Introduce a dedicated, versioned export format.

Suggested structure:

```json
{
  "format": "boxing-slip-trainer-combos",
  "version": 1,
  "exportedAt": "2026-12-20T12:00:00.000Z",
  "combinations": [
    {
      "id": "jab-cross",
      "name": "Jab-Cross",
      "punches": [
        "leftStraight",
        "rightStraight"
      ]
    }
  ]
}
```

This is an illustrative schema. Adapt property names and punch identifiers to the actual project implementation.

Keep the export format independent of internal localStorage implementation details.

Do not export unrelated application settings, training history, or temporary playback state.

### Technical considerations

- Use browser-native file download mechanisms.
- Generate the JSON using Blob and an object URL where appropriate.
- Clean up temporary object URLs.
- Avoid unnecessary dependencies.
- Handle empty combination collections gracefully.

## 3. Import Functionality

Add an Import action to the Combination Manager.

Use a native file input restricted to JSON files.

Expected flow:

1. User selects a JSON file.
2. Read its contents.
3. Parse the JSON safely.
4. Validate the export format and version.
5. Validate the combination collection.
6. Display an import preview.
7. Let the user choose how to apply the imported combinations.
8. Apply the changes only after explicit confirmation.

Do not modify localStorage during file parsing or validation.

### Supported input

Initially support:
- The application's own exported JSON format.
- The current export schema version.

Keep the import architecture extensible enough to support future schema migrations.

Do not accept arbitrary objects or silently interpret incompatible formats.

## 4. Validation and Error Handling

Validate the complete imported configuration before allowing it to be applied.

### File validation

Handle:
- Empty files.
- Invalid JSON.
- Unexpected JSON structure.
- Unsupported format identifiers.
- Unsupported schema versions.
- Missing required properties.
- Invalid property types.
- Empty combination collections.
- Malformed combination entries.
- Unsupported punch identifiers.
- Empty punch sequences.
- Invalid or duplicate combination IDs.
- Duplicate combination names, if relevant to existing application rules.
- Excessively large files or unreasonable collection sizes.

Use the existing validation library if one is already available, such as Zod.

Avoid duplicating validation rules between the editor, persistence layer, and importer.

### Error feedback

Provide useful, actionable messages.

Examples:
- Invalid JSON file.
- Unsupported configuration format.
- Unsupported configuration version.
- Combination contains an unknown punch type.
- Combination is missing a required name.
- Some combinations are invalid.

Where possible, identify the affected combination and the reason for rejection.

**Important:** Do not partially apply invalid imports by default. Validate the complete payload before changing the existing collection.

If validation fails, preserve the current configuration unchanged.

## 5. Import Preview

Before applying an import, display a preview containing:

- Imported configuration filename.
- Number of combinations found.
- Number of valid combinations.
- Number of invalid combinations, if applicable.
- Combination names and punch sequences.

The user should be able to inspect what is about to be imported.

Keep the preview compact and consistent with the existing Combination Manager design.

Avoid introducing a complicated multi-step wizard.

## 6. Import Strategies

Support two import strategies.

### A. Replace Existing

Replace the complete current combination collection with the imported collection.

Requirements:
- Remove existing combinations not present in the import.
- Preserve imported combination IDs where possible.
- Apply the imported collection as a complete replacement.
- Require explicit confirmation before applying.
- Warn that existing combinations will be replaced.

### B. Merge with Existing

Merge imported combinations into the current collection.

Requirements:
- Preserve existing combinations.
- Add imported combinations that do not conflict.
- Handle ID conflicts safely.
- Handle name conflicts according to existing application conventions.
- Never silently overwrite an existing combination.

For conflicting IDs, generate new stable unique IDs for imported entries rather than modifying existing combinations.

Preserve punch sequences and other supported properties.

If necessary, use a clear conflict-resolution policy and communicate it in the preview.

### Empty imports

An empty imported collection should be valid if it follows the export schema.

However:
- Replacing with an empty collection must require explicit confirmation.
- Merging an empty collection should be a no-op.
- Explain the result clearly.

## 7. Persistence and Integration

Reuse the existing combination persistence mechanism.

After a successful import:

- Update the combination collection through the existing state/persistence mechanism.
- Persist the resulting collection to localStorage.
- Ensure the Combination Manager reflects the new collection immediately.
- Ensure the combination engine uses the updated collection.
- Do not require a page reload.
- Preserve unrelated application state.

If the import fails at any point, leave the existing collection unchanged.

Treat import as an atomic operation: either the entire validated operation succeeds or nothing changes.

Consider how active combination playback behaves during import.

Prefer the existing snapshot-based playback semantics:
- An already executing combination may finish using its current snapshot.
- Subsequent selections should use the newly imported collection.

Avoid introducing a second persistence mechanism.

## 8. UI and Responsive Design

Integrate Import and Export actions into the existing Combination Manager.

Suggested placement:

- Export button in the manager toolbar.
- Import button alongside Export.
- A compact import preview/dialog when a file is selected.

Preserve the existing pixel-art visual language.

Ensure:
- Actions remain accessible on desktop and mobile.
- Buttons do not overcrowd the header.
- Long filenames are handled gracefully.
- The file input remains accessible.
- Loading or processing states are communicated where appropriate.
- Confirmation dialogs are clear and concise.

Avoid adding another burger menu or unrelated navigation.

## 9. Security and Robustness

Treat imported JSON as untrusted input.

- Never execute imported content.
- Do not use eval or dynamic code execution.
- Validate every field before applying it.
- Avoid unsafe rendering of imported names or descriptions.
- Limit file size and collection size using reasonable project-appropriate limits.
- Avoid allowing imported data to overwrite unrelated localStorage keys.
- Do not trust the file extension alone; validate the actual contents.

Keep browser-specific APIs isolated from reusable validation and data transformation logic where practical.

## 10. Testing

Add focused tests using the existing testing setup.

Prioritize:

### Export
1. Correct export schema.
2. Correct combination serialization.
3. Preservation of punch order.
4. Preservation of optional supported properties.
5. Empty collection export.

### Import
1. Valid exported configuration is accepted.
2. Invalid JSON is rejected.
3. Unsupported versions are rejected.
4. Invalid punch types are rejected.
5. Missing required fields are rejected.
6. Empty combinations are handled correctly.
7. Replace strategy works correctly.
8. Merge strategy preserves existing entries.
9. ID conflicts generate safe unique IDs.
10. Failed imports never modify existing data.
11. Imported combinations are persisted.
12. Imported combinations become available to the playback engine.

Use deterministic tests and avoid depending on real browser downloads where unnecessary.

## 11. Implementation Workflow

1. Inspect the current combination model and persistence architecture.
2. Define the export/import schema.
3. Implement serialization and validation as reusable utilities.
4. Implement export functionality.
5. Implement import parsing and preview.
6. Implement replace and merge operations.
7. Integrate with existing localStorage persistence.
8. Add responsive UI actions.
9. Add focused tests.
10. Run relevant TypeScript, lint, test, and build checks.
11. Summarize the implementation and modified files.

## Constraints

- Preserve existing combination CRUD functionality.
- Preserve existing training modes and playback behavior.
- Do not modify unrelated application settings.
- Do not introduce unnecessary dependencies.
- Do not duplicate existing validation or persistence logic.
- Keep import/export logic separate from UI components where practical.
- Keep the implementation extensible for future schema versions.
- Do not silently overwrite user data.
- Follow existing project architecture and conventions.

**Implement the feature directly. Do not stop after planning unless a genuine blocker prevents implementation.**