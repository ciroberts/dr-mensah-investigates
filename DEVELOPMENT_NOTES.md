# Integration: case intake with preferred laptop intercom

## Baseline and scope

This integration starts from `e22e708` (`Restore preferred local Mensah version`), the commit verified on both the laptop and GitHub `main`. It selectively restores the reusable case-intake feature from `049b492`; it does not merge the older branch wholesale or restore its temporary gate toggles and missing-artwork fallbacks.

The following match the preferred baseline exactly:

- All `public` assets, including the high-resolution `intercom-close.webp`, mansion WebP views, ambient motion MP4 and foliage mask.
- All Scandbury Mansion scene definitions, including hotspot positions, proximity radii, inspection targets, scene movement, arrival title, and ambient-video configuration.
- Scene renderer, movement CSS, proximity-dot component, communications code, original letter data, and canonical collaboration records.
- Intercom call remains the existing placeholder. It does not open the gate. Dialogue and the eventual authorized gate-opening outcome remain future work.

Only the office document hotspot is renamed **Inspect Case Brief** and changed to the existing proximity mechanic. The opening letter retains its wording and approved photograph, gains the shared restrained red stamp, and fades to the office with the organiser closed.

## Restored document workflow

Inspecting the physical case document uses the existing desk focus zoom and lens cue. Once the zoom settles, a native modal presents selectable HTML report text, ivory textured paper, formal ruled sections, consistent letterhead, an oval Official Copy stamp, and the approved Scandbury photograph. Desktop uses a supporting-photo column; mobile uses a readable single-column document. Escape and Return to desk close the report and use the existing Back history and return-inspection sound.

Closing the initial desk report registers a detached original record, records a stable completion event, and makes Scandbury Mansion available on the map. The organiser and map never open automatically. **Pear → Files → Case Intake Report** retains access from the desk and mansion, including while inspecting the intercom. Reading the archive does not replace the intercom’s Back history. The duplicate Files placeholder is removed so only one Files view renders.

`src/components/documents/CaseIntakeReport.jsx` is reusable for future cases. Supported optional fields include date opened, assignment and coordination contacts, classification, priority/status, reporting party/contact, incident details/dates, summary, objective/direction, attachments, photographs, and filing reference. Absent fields and sections are omitted. Attachments use `{ id, label, href?, description? }`; photographs use `{ id, src, alt?, caption? }`. Narrative sections accept a string or array of paragraphs.

Case 001 data is in `src/cases/001-Scandbury/intakeReport.js`. The player is the newly appointed investigator, supervised by Dr. Kofi Mensah and coordinated by Amara Okoye. No placeholder dates, contacts, or identities from the visual mockup are treated as canonical.

The earlier invalid plain-text line in `case-brief.css` is restored to a CSS comment so the production build succeeds without altering the intended photograph treatment.

## Saving and starting fresh

`src/state/caseProgress.js` stores version-1 progress in browser local storage under `mensah-investigations.case-001.v1`: opening completion, stable event IDs, original registered documents, discovered destinations, last scene/view, and discovered hotspots. Repeated briefing completion creates no duplicate records and never overwrites the original intake. Each report ID derives its own stable completion-event ID; future cases can use their own save key.

Save failures leave the current session usable and show a warning. Cloud sync and persistent communications history are not implemented. Inspection Back history is transient: reloading inside a desk or intercom inspection safely resumes at that location’s initial view, rather than leaving an inspection with no return destination.

Restarting Vite does not clear browser saves. To test from the opening without changing the normal save, use a new private browser session. To reset this game’s save explicitly, run the following in the game page’s developer console:

```js
localStorage.removeItem('mensah-investigations.case-001.v1');
location.reload();
```

This affects browser progress only, not Git files or commits.

## Validation

Commands:

```sh
npm ci
npm run build
npm run lint
node --test tests/caseProgress.test.js
npm run dev
```

- Production build passes.
- Six native Node persistence tests pass: original snapshot separation, idempotence, preserving unrelated saved progress across reload, malformed saves, denied storage, and independent future-case registration.
- Lint passes with seven existing warnings in organiser/communications hooks and unused prototype controls.
- Headless Chromium walkthrough at 1440×900 and 390×844: preserved opening letter; organiser initially closed; destination hidden before briefing; desk inspection; readable intake; registration and repeat inspection; reload; archived report; map navigation and mansion arrival; original left/right views; masked ambient video playback; proximity intercom inspection using the actual high-resolution detail plate; call without gate opening; archive access during inspection; Back to the original roadside view; video resume; and reload recovery. No JavaScript errors or HTTP asset failures.
- Preservation checks compare the full mansion scene object against `origin/main`, and verify no diff in public assets, scene renderer, movement styles, proximity mechanics, communications, original letter data, or canonical collaboration records.

The full desktop organiser still scales down on mobile; redesigning that existing interface is outside this integration. The report itself remains readable at phone width.

## Remaining canonical information

Exact opening/disappearance dates, a named player investigator, reporting party/contact details, priority/status, internal filing reference, and a precise postal address have not been supplied as canonical data. Omit those fields until established. The visual mockup supplies layout guidance, not case facts. A standalone approved heraldic letterhead asset is not supplied, so the report retains its restrained typographic MI mark.
