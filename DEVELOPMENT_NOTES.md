# Integration: case intake with preferred laptop intercom

## Baseline and scope

This integration starts from `e22e708` (`Restore preferred local Mensah version`), the commit verified on both the laptop and GitHub `main`. It selectively restores the reusable case-intake feature from `049b492`; it does not merge the older branch wholesale or restore its temporary gate toggles and missing-artwork fallbacks.

The following match the preferred baseline exactly:

- Original baseline `public` assets, including the high-resolution `intercom-close.webp`, mansion WebP views, ambient motion MP4 and foliage mask.
- All Scandbury Mansion scene definitions, including hotspot positions, proximity radii, inspection targets, scene movement, arrival title, and ambient-video configuration.
- Mansion rendering behavior, movement CSS, proximity-dot component, communications code, original letter data, and canonical collaboration records. The later desk-only optical framing extension is described below.
- Intercom call remains the existing placeholder. It does not open the gate. Dialogue and the eventual authorized gate-opening outcome remain future work.

Only the office document hotspot is renamed **Inspect Case Brief** and changed to the existing proximity mechanic. The opening letter retains its wording and approved photograph, gains the shared restrained red stamp, and fades to the office with the organiser closed.

## Restored document workflow

Inspecting the physical case document uses the existing desk focus zoom and lens cue. During the report-specific optical entry, a native modal presents selectable HTML report text, ivory textured paper, formal ruled sections, consistent letterhead, an oval Official Copy stamp, and the approved Scandbury photograph. Desktop uses a supporting-photo column; mobile uses a readable single-column document. Escape and Return to desk close the report using the shared reversible item-inspection treatment and the return-inspection sound; the underlying approach view stays mounted.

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


## Desk artwork: matching intake and office-opening photograph

A new versioned scene asset, `public/assets/scenes/001-investigator-desk/desk-intake-office.png`, replaces the loose boarding pass and loose mansion photograph protruding from the desk envelope with a partial view of the actual intake-report design. The scene shows ivory paper, the MI monogram, Mensah Investigations letterhead, report heading and restrained red Official Copy stamp. The report remains partially inside the original tan envelope. Detailed reading continues in the existing HTML report; the illustration is a recognition cue, not a replacement for accessible document text.

The wooden frame now contains a modest sepia office-opening keepsake: Mensah and Amara seen at a distance from behind outside the newly established practice. No approved character likenesses were supplied; the figures and office exterior are provisional art for review, not definitive facial references. The original desk asset remains untouched at `desk-main.png`. The artwork was edited with the image-generation tool using the original desk and an actual screenshot of the HTML intake as references.

All three desk states share the same new image so it does not revert during report or photo inspection. The report marker/focus moves to the exposed paper at 55%, 48%. Photo inspection retains its existing scale and sound but now centres its image-authored subject after cover cropping. Desk-only `fullImagePlane` and `focus.centerOnImage` settings keep the full artwork available to this optical movement, avoiding blank areas or an offscreen photograph on phones. Mansion/intercom scene data, assets, styles, interaction logic and camera settings are unchanged; the renderer's new framing path is opt-in for the desk states only.

Validation: production build passes, six persistence tests pass, lint retains the same seven existing warnings. Desktop (1440×900) and phone (390×844) browser checks verify the new image, report opening and one-time registration, photo inspection and Back, shared artwork across all desk states, and both lens cues without JavaScript or asset errors. Phone photo framing was visually inspected. A separate browser regression verifies desk → report → map → original mansion and masked video → high-resolution intercom → Back.

Codespaces need not be deleted after updates. Stop Vite, check the branch and local changes, pull the merged `main` with `git pull --ff-only origin main`, install dependencies if their lockfile changed, and restart `npm run dev`. Use the newly printed preview address. Browser saves are separate from source updates; use a private window or the explicit save reset above when testing a fresh opening.


### Desk artwork revision: full-size envelope and interior photograph

The active scene is now `desk-intake-office-v2.png`. The envelope is depicted as a C4 document envelope (229 × 324 mm) sized to hold an uncreased A4 report (210 × 297 mm). The report is narrower than the envelope pocket, its long axis follows the envelope, and most of the sheet is hidden behind an intact envelope front; only its upper letterhead/title/stamp strip protrudes. This replaces the earlier oversized-sheet/torn-pouch composition. The report hotspot and optical focus are recalibrated to 54%, 40%, over the exposed header.

The framed keepsake now depicts Mensah and Amara together inside the newly established office, arranging the first desk rather than standing outside the storefront. It retains a small sepia candid treatment, with no definitive approved facial likenesses. The office interior and character depiction remain provisional art for review.

The original and first revised desk assets are retained. A new image filename avoids stale cached artwork. No report text, saved-progress identifiers, intercom logic, mansion assets, or navigation timing is changed by this revision.


### Desk photograph revision: supplied Mensah appearance reference

The active scene is now `desk-intake-office-v3.png`. The photograph inside the existing wooden frame matches the user-supplied two-person portrait reference: Dr. Mensah wears his brown tweed suit, patterned tie and dark rectangular glasses, with short curly hair and a salt-and-pepper beard; Amara matches the accompanying portrait in a light blouse and glasses. They stand with folded arms beside the Mensah Investigations office door. The supplied reference establishes Mensah’s official look and supersedes the earlier provisional rear-view depiction for him.

Only the framed photographic print was targeted in the image edit. The corrected C4 envelope and mostly inserted A4 report, framing, lighting, photo frame, surrounding desk objects, hotspot coordinates, focus framing, inspection sounds, document renderer and game logic remain as in the preceding revision. All earlier scene assets remain available. A versioned filename avoids stale cached artwork.


### Opening-letter mansion photograph

The opening letter now references the approved `exterior-front-closed.webp` arrival artwork rather than the older sepia mansion photograph. This reuses the exact existing architecture, gates, palms and intercom appearance rather than generating a potentially inconsistent building. The letter's physical photo frame/tape styling and wording are retained. New intake reports share `brief.briefPhoto`, so their supporting photograph matches as well. Previously registered original intake snapshots remain unchanged, preserving their immutable-record behavior. The old photo asset is kept for historical records.


## Examination treatment: physical objects and readable documents

The opening-letter photograph now uses one shallow contact shadow (`0 1px 2px` at 16% opacity), rather than the previous drop shadow plus two image shadows. A subtle CSS print treatment applies `sepia(.24) saturate(.78) contrast(.97)` to the photograph only; the caption and tape retain their colors, and the approved source artwork is unchanged.

The desk now distinguishes two examination entries. Physical photographs retain the existing lens cue and scene-only focus zoom. The case-package scene is authored as `inspection: "document"`: after the same 95ms sound lead, App opens the readable report during the camera movement, instead of waiting a further 520ms and switching abruptly after the desk zoom completes. The report uses a short 340ms scale-and-motion-blur entry with the same easing as directional views. Its surroundings and reading controls settle within that entry. The paper finishes sharp and selectable.

Report exit, physical-photo Back, and the existing lens-out cue are unchanged. Opening an archived report from Pear Files does not play the desk entry. Reduced-motion preference disables the added scale/blur and fades. Document opening is tied to the explicit inspection activation rather than a scene/data effect, so registration updates cannot reopen a report after a quick close.

Validation: production build and six persistence tests pass; lint retains seven existing warnings. Browser checks at desktop and phone widths verified the print treatment, report opening during the lens cue, settled sharp text, rapid repeated activation, early Escape, preserved photo zoom/Back, one-time registration, and unanimated archive access. A reduced-motion desktop run also passed. The sampled normal-motion document appeared 132–163ms after the lens cue. A desktop regression verified the existing mansion directional turns and intercom inspect/Back flow. No JavaScript errors were reported.


## Standard reversible inspections, detail images, and action-dot terminology

The standard is documented in [docs/INTERACTION_STANDARDS.md](docs/INTERACTION_STANDARDS.md). Documents and authored photographs now share `InspectionDialog`: the same Web Animations API objects used for entry are reversed on exit, including dismissal partway through entry. There is one lens-out cue, no extra background zoom after the item disappears, and reduced-motion and silent archive paths remain supported. Data-driven `inspection: "document"` and `inspection: "photograph"` targets can be used at any authored location.

The desk photograph now loads a dedicated 1536×1024 detail print at `public/assets/photos/mensah-amara-office-opening.png`, recreated with the approved desk portrait as its reference. It does not magnify the low-resolution patch in the desk background. The workstation artwork remains untouched. A transparent tree emblem derived from the established envelope mark now appears on both the opening letter and report, replacing the report's MI monogram. Existing report text and saved original intake data remain unchanged.

Action dots now use the three-category policy below. Proximity visibility does not depend on `discoveredMarkers`, so saved intercom discovery IDs cannot make those controls permanent. Pointer departure, keyboard blur and an outside touch hide them appropriately; keyboard focus remains accessible. The original discovery records are preserved. Authored `visible` markers are renamed `persistent`, with backward compatibility for the old spelling. The intercom's phone hit target now takes priority over the overlapping left-turn zone.

Validation: production build passes; all ten native tests pass (six persistence and four action-dot policy/geometry tests); lint retains seven existing warnings. Browser walkthroughs passed at 1440×900 and 390×844, plus reduced-motion desktop. Checks include exact same-object/keyframe reversal and negative playback direction, early dismissal, one exit cue, repeated inputs, high-resolution detail loading, shared tree branding, one-time save registration, silent archive access, proximity behavior for mouse/touch/keyboard and old discoveries, and the intercom inspect/call/Back flow without sticky dots or unintended gate entry. No JavaScript errors or HTTP asset failures were reported.


## Discovery dots and a case-neutral desk

The final naming follows the clarified design: Persistent dots are always present; Proximity dots appear only within pointer radius or keyboard focus; Discovery dots start as proximity-only and become effectively Persistent once activated/discovered. The existing saved discovery IDs preserve that promotion across reload and revisits. Proximity dots never promote. The desk photograph is now authored as Discovery, while the briefing document and intercom controls remain Proximity. No hypothetical hidden stairwell or new clue facts are added; the new type supports such authored content later.

Keyboard focus and pointer proximity now follow the active input mode: tabbing away hides an undiscovered dot rather than retaining a previous mouse hover. Found Discovery dots intentionally remain visible. See the updated interaction standard for category definitions and backward compatibility.

The active desk background is `desk-case-neutral.png`. The labelled map under the fountain pen, and map-printed paper snippets beneath the right-hand leather folio, are replaced with blank ivory stationery. No Scandbury/Aldercombe labels or cartography remain in those props. The scene retains its existing framing, official character photograph, C4 envelope and generic intake-report header, and original hotspot positions. The high-resolution photo inspection asset is unchanged. Earlier backgrounds remain available for reference.

Validation for this revision: production build and all twelve native tests pass; lint retains seven existing warnings. Desktop, phone and reduced-motion browser runs verify pre-discovery mouse/focus/touch reveal and hide, activation promotion, persistent visibility after reload, temporary Proximity behavior after use and from old save IDs, the neutral background, high-resolution photo and reversible report inspection, intake registration, and the intercom inspect/call/Back flow. No JavaScript errors or HTTP asset failures were reported.

## Scene close-ups and flat item inspection — 2 December 2026

The framed desk photograph now uses `inspection: "scene-closeup"`: the normal lens cue and optical desk zoom, followed by a sharper same-perspective detail plate. Back reverses the camera movement to the original desk framing. The image plane uses a fixed transform origin in both directions. The photo remains a Discovery Action Dot and retains its saved promotion. Documents continue using the shared flat inspection dialog with exact animation reversal; the existing flat photograph viewer remains available for loose photographs.

`detailPatch` registers optional high-resolution artwork in percentages of the base scene, independently of screen size. The plate is preloaded, blends in after the 520ms approach, and fades away while the original camera reverses. Its intrinsic dimensions never change camera framing. Failure leaves the original artwork usable. Full-image-plane scene close-ups can use this path at future locations; intercom separate-plate navigation and other directional movement remain unchanged.

The new `office-photo-closeup.png` is 1672×941, covering an approximately 803×452 region of the source desk. It was enhanced from that exact crop, retaining the tilted frame, desk context, official character appearance and camera composition. Small reconstructed surface/portrait details differ from the base; exact pixel-identical enlargement would require an original high-resolution render. Earlier desk and flat portrait assets are preserved. No new case facts or intercom dialogue are introduced.

Validation: build and twelve native tests pass; lint has the same seven existing warnings. Headless browser walkthroughs pass at 1440×900, 390×844 and desktop reduced motion: same-plane photo detail, Back restoring the identity camera transform, discovery persistence, flat report dismissal/registration, map travel, intercom inspect/call/Back, no gate bypass, no JavaScript errors or failed asset requests on the normal path. Additional checks cover early Back before detail reveal, early document Escape and missing-detail fallback with subsequent report access. See docs/INTERACTION_STANDARDS.md for both authoring modes.

## Briefing approach, coffee steam and wider mansion ambience — 2 December 2026

Case 001's world report now authors `documentApproach: { x: 54, y: 40, scale: 1.055 }`. After the established lens cue/95ms lead, a subtle 160ms camera approach precedes the existing 340ms readable surface reveal. All five animation objects share the same timeline and reverse on dismissal, including early Escape. The report retracts before the camera returns, with one exit cue. The source scene stays mounted, progress registers only after dismissal, and Pear archive reading remains immediate and silent. Other flat items without this option retain their 340ms treatment; the approved photograph zoom/detail path is unchanged.

A data-driven source-plane `atmosphere.steam` anchors three softly blurred, translucent SVG wisps to the coffee rim. Staggered CSS movement supplies a restrained approximation of rising steam without a video download, new sound or input obstruction. Movement pauses during scene transitions and the effect is hidden for reduced motion. Existing artwork remains untouched; more photorealistic steam could later replace this with a matched supplied video if desired.

The existing mansion motion clip includes foliage and road shadows beyond the old narrow mask. `front-foliage-mask.svg` now reveals broader side vegetation, palms and road shadows with soft boundaries, at 0.48 overlay opacity. Explicit alpha cut-outs protect the stone sign and gate pillars; the central facade and gate remain predominantly the still image. No clip or arrival artwork was replaced. The existing reduced-motion fallback, muted playback, ambience and transition pause/resume are preserved.

Validation: production build, twelve native tests and diff checks pass; lint retains seven existing warnings. Headless desktop (1440×900), phone (390×844) and reduced-motion walkthroughs verify staged document approach, reversal of the same animation objects, restored identity camera, early Escape, saved intake registration and unchanged high-resolution photograph zoom/Back. Mansion checks verify mask alpha at road/vegetation and protected architecture, video playback, intercom inspect/call/Back without gate bypass, and directional departure/return with overlay restoration. No JavaScript errors appeared in the workstation walkthroughs. Visual captures reviewed for the desk/steam and expanded mansion overlay. No new canonical records or visual assets are required for these refinements; intercom authored dialogue remains the next planned work.

## Scandbury panorama trial — 3 December 2026

The approved `scandbury-pano-1.zip` contains one 2172×724 PNG. Its unmodified pixels are retained as `public/assets/scenes/001-scandbury-mansion/panorama/master.png`. Three lossless 1280×720 WebP crops now drive the existing closed-gate front, left and right views. All use y=2..722; x ranges are left 0..1280, front 426..1706, right 892..2172. The front window is slightly offset to keep the intercom tap target fully on-screen on a narrow phone. No perspective correction, resampling, additional generated content or independent redraw was applied. Walls, kerbs, road surfaces and shadows therefore share identical overlapping pixels. This remains a deliberate flat-panorama trial; it cannot reproduce the perspective change of a true camera rotation.

`python scripts/build_scandbury_panorama.py` reproduces the assets (Pillow required only for this optional authoring tool). `--check` verifies every crop against the source, all pairwise overlapping pixels, and the SHA-256/source/crop manifest without modifying files. The normal npm build needs no Python dependency. Existing view IDs, 340ms directional optical transitions, reduced-motion fades, map travel/arrival, ambient audio, save progress, desk/photo/report interfaces and intercom inspection/call/Back remain intact. The front intercom uses the same stable proximity ID with updated image coordinates/origin (39.4%, 64.6%); saved progress needs no reset or migration.

Visual compatibility: the retained old motion video was created for different artwork and cannot align with these crops. It is not composited over the trial panorama, preventing double edges/ghosting; the old clip/mask and all earlier stills remain in the repository. A matching panorama motion plate is required to restore visual foliage/shadow animation on this new artwork. Environmental audio is unchanged. The authored legacy open-gate view and subsequent arrival/courtyard assets are preserved; a matching open-gate panorama variant will be needed before using the new panoramic artwork for that state. No gate-opening dialogue or new navigation bypass was added. The opening letter and immutable intake's original reference photograph remain as authored; no saved intake record was rewritten.

Validation: production build, all twelve native tests and diff checks pass; lint retains the seven existing warnings. Source/crop and overlap checks pass. Browser walkthroughs at 1440×900, 390×844 and desktop reduced motion cover fresh opening letter → desk → report → organiser/map → mansion arrival, all left/front/right turns, proximity intercom/call/Back, and saved side-view reload/return. No JavaScript errors or HTTP asset failures were reported. Desktop/phone screenshots were reviewed; the front crop/hotspot were refined to keep the mobile tap target fully visible. Perspective refinement and matching motion/open-gate artwork remain visual follow-ups to this trial, rather than silently changed assets.

## Approved perspective side-view trial — 3 December 2026

The approved left/right perspective studies now replace the flat crop windows in the active exterior scene. Both are stored as lossless WebP at `public/assets/scenes/001-scandbury-mansion/perspective/left.webp` and `right.webp` (1672×941). Conversion was checked pixel-for-pixel against the approved generated PNGs; no additional redraw, crop, perspective transform or colour adjustment was applied. The generated originals remain in `/workspace/generated_images`. The left study shows the Scandbury sign, intercom pier, finite western frontage, neighbouring slate-roof villa and inland junction; the right study shows the finite eastern frontage, separate coastal-side property and a sea glimpse.

The front view remains the existing panorama crop and keeps its aligned proximity intercom marker. Stable scene/view IDs, turn directions/timing/blur, look controls, intercom close-up and Back history, saved progress, arrival and ambient audio are preserved. The old flat side crops and master remain available for comparison; `build_scandbury_panorama.py --check` still verifies those retained assets. The mismatched legacy video remains inactive on these exterior trial views; no new motion clip or gate-open artwork has been invented. No unrelated desk, report, photograph, organiser or communications changes are included.

Continuity limit: these approved side views broadly follow the property/neighbourhood overhead layouts, including the western junction and eastern coast. Exact camera placement, wall-bay counts, neighbouring building details and road markings remain an artistic interpretation. They are not registered projections of the master, so a visual transition review is still appropriate before calling the set seamless. The legacy open-gate and later arrival artwork remain as previously authored and require a separate matched-artwork pass if the new exterior style is retained.

Validation: production build and all twelve native tests pass; lint retains the existing seven warnings. Lossless side-image comparisons and retained panorama source/overlap checks pass. Browser walkthroughs cover fresh letter/desk/report/map travel to arrival, both perspective turns and return to front, intercom proximity/call/Back without gate bypass, saved side-view restoration, desktop (1440×900), phone (390×844) and reduced motion. No script errors or asset failures were reported; screenshots of both side views and phone framing were reviewed.

## Locked boundary refinements installed — 4 December 2026

Both approved revisions are installed: `perspective/left-driveway.webp` contains the wider, more perpendicular private driveway, and `perspective/right-foliage.webp` replaces the neighbouring low wall/clipped hedge with informal foliage. The left image comes from the uploaded `final=scandburym-left-view.zip`; the right comes from approved source `exec-faf7b66f-f80a-4c34-93eb-5be2b28adf11.png`. Both are lossless WebP conversions, checked pixel-for-pixel against the approved PNGs. The earlier narrow-driveway option was not substituted. Earlier active side images and generated originals are preserved.

The active left/right view paths and left accessibility description are updated. Stable scene/view/marker IDs, front artwork, navigation and transitions, intercom coordinates/inspection/Back, save progress, ambient audio and other interfaces remain unchanged. No new hotspot, gate opening or dialogue is added. These revisions supersede the earlier left-junction/right-hedge studies for the active game. The overhead layout remains an approximate visual reference rather than a verified camera projection; matching ambient motion clips and open-gate artwork remain separate follow-ups.

Validation: production build and all twelve native tests pass; lint retains seven existing warnings. Browser checks at 1440×900, 390×844 and reduced-motion desktop cover the two approved assets, both directional turns/return to front, saved side-view reloads, and proximity intercom/call/Back without unintended gate entry. No JavaScript errors or failed asset requests were reported. Screenshots were reviewed for desktop and phone framing.

## First intercom exchange and reusable dialogue interface — 4 December 2026

The call-button placeholder is replaced by a 0.72-second procedural electronic buzzer and an authored butler exchange. A short connection pause leads to “Good day. Scandbury Residence. How may I assist you?” The player identifies themselves as a Mensah Investigations investigator through text choices. The interface uses a restrained brass/cream-on-dark card over the existing close-up, with keyboard focus containment, readable subtitles, selectable replies and an explicit authored ending. The last NPC line remains visible while choosing. Escape/backdrop, scene navigation, inspections, organiser/map travel and HUD dragging cannot walk away from an active conversation. An authored polite farewell is allowed and concludes the exchange naturally.

The working script offers identification/enquiry branches and entry or deferral endings; it introduces no butler name or new disappearance evidence. Completed exchanges append ordered summary/transcript records to Pear Files. No note or gate permission is recorded mid-conversation. Current node, stable choice IDs, run and transcript persist in the existing autosave, so reload resumes rather than repeating the greeting. Duplicate/stale input is rejected by expected node ID. Repeated calls vary their opening and retain prior progress; a second conversation does not close an already-released gate. The pure state transitions and dialogue card accept other authored conversation definitions; case-specific outcome flags/summaries remain in the case data.

The entry ending preloads the existing authored open-gate image before committing completion, then fades through black with a 300ms hold. Failed image load keeps the final reply open with retry and no premature note/unlock. The persistent “Enter the grounds” dot leads to the existing inside-gate and Central Palm sequence. Permission persists across reload, viewpoint turns, map arrival and subsequent calls. The old open-gate artwork remains visibly different from the newer front/perspective images; no unapproved replacement artwork or new movement animation was introduced. Environmental audio remains independent.

Voice status: no recorded/generated butler voice is included. There is no voice-generation tool in the current toolset, and no automatic device voice was substituted. NPC `audio` slots, playback/mute/cleanup and default-visible subtitles are implemented; missing/denied playback remains usable. `docs/INTERCOM_DIALOGUE.md` contains the eight separate recording lines for an approved voice asset (for example from ElevenLabs). The buzzer is an original synthesized WAV; `scripts/generate_intercom_buzzer.py` reproduces it with Python stdlib. The player’s replies stay text choices.

Validation: production build and all twenty native tests pass; lint retains the seven existing warnings. Tests cover state persistence, idempotent completion, stale choices, topic reuse, polite deferral, varied repeat calls, immutable notes/intake and another case definition. Browser runs at 1440×900, 390×844 and desktop reduced motion cover one buzzer per press, modal lock/Escape/focus, choices, mid-conversation reload, notes only after ending, gate opening/turns, repeat calls and Pear Files records; no script errors or asset failures on the normal flow. Additional checks cover optional audio/mute with subtitles, denied playback, alternate introduction, reload during ending, grounds-to-palm movement and failed gate-image load/retry. The optional voice playback test used the buzzer as a test fixture, not a claimed butler recording.

Deferred requests remain separate: a hidden development shortcut returning to the desk (avoid browser Ctrl+D conflict; remove before release), and a canonical Mensah/Amara reference review to align the desk portrait and its detail image. Neither is implemented in this dialogue pass. Before voice/video work, resolve the matched open-gate artwork and finalise the butler delivery/script as needed.

## Pear document reader, field-control dragging and world-change cue — 4 December 2026

Files → Case Intake Report now opens the original saved record inside the physical Pear tablet as a scrollable digital copy. The semantic report renderer is reused with scoped compact ivory styling and A−/A+ text-size controls; Back to Files restores the list and resets its scroll position. On phones only, reading frames the actual Pear side of the organiser more closely so its document is readable; returning to Files restores the full organiser. The physical desk intake retains its normal face-on inspection and exact reverse. Saved original report data and registration events remain unchanged.

The field-control group can now be moved by a 350ms press-and-hold on either the organiser icon, inventory icon or existing handle. Normal clicks retain their existing action, held releases suppress accidental opening, and pointer capture keeps dragging reliable. Touch-callout suppression, cancellation, keyboard arrow movement from the handle, safe viewport clamping and persisted HUD position are included. Inventory content is still not implemented; this change restores/makes movement practical rather than inventing inventory behavior.

The approved grounds-entry audio cue (`footsteps/pavement/step-01.mp3`) is now standard for world travel, forward/back movement and left/right turns, including reduced-motion paths and gate/desk-return fades. This is an explicit change from the former silent turns/different surface cues. Inspections retain their established lens sound; opening/scanning Pear Files does not emit a movement sound. Existing movement animations and continuous ambience are preserved.

A hidden prototype Alt+Shift+D shortcut returns to the desk while preserving progress. It avoids the browser's Ctrl+D conflict, closes an idle organiser, and cannot escape a dialogue or inspection or interrupt an active transition/text entry. It is enabled in the prototype for testing, including builds; `VITE_ENABLE_TEST_SHORTCUTS=false` disables it, and the hook should be removed before completed release.

Character-art steering: the user deferred the portrait correction after introducing Beatrice, who ran the office before Amara, died, and was succeeded by the more tech-savvy Amara. An office-opening photograph of Mensah and Beatrice is to be revisited after Beatrice is designed. The existing desk photograph, sharp zoom plate, office portrait and all character/case assets are unchanged in this commit. A provisional generated correction was not installed. Do not treat the current Mensah/Amara office-opening photograph as newly locked canonical art, or invent Beatrice's appearance/dates/biography beyond that user direction.

Validation: build and all twenty existing native tests pass; lint has the same seven existing warnings. Desktop 1440×900, phone 390×844 and reduced-motion browser runs cover long-hold mouse dragging, actual touch dragging from the inventory icon, suppression of accidental opening, quick taps, keyboard movement, position persistence, desk intake, inline Pear report/scroll/text sizing/Back, one movement cue for travel and each turn, shortcut desk return without duplicated intake progress, and the unchanged photograph zoom/Back. Additional checks verify that the shortcut cannot escape active dialogue, completed notes survive desk return and the build-time disable flag works. No script/asset errors were reported on these walkthroughs. Phone/tablet document screenshots were reviewed.

## Supplied butler greeting and reusable exterior ambience — 6 December 2026

The uploaded `butler1-good-day-how-may-i-assist.mp3` is installed as `public/assets/audio/intercom/butler-greeting.mp3`, byte-for-byte identical to the source (84,227 bytes; ~4.18s; mono 44.1kHz MP3). The existing radio/distance treatment is preserved; no extra compression/processing was applied because the clip is small and already peaks near full level. The first greeting node points to it, with matching subtitle: “Good day. Scandbury Residence. How may I assist?” Remaining NPC lines stay text-only until their recordings arrive. No voice cloning or browser speech substitution is used.

The existing `MeaningfulAudioIndicator` is reused inside the native dialogue modal, avoiding the top-layer issue of an indicator outside the dialog. Green bars follow actual playing/waiting/pause/ended/error events. Mute, skip, ending and cleanup stop the indicator and voice; replay is user-controlled. Blocked autoplay exposes Play voice, while unavailable audio leaves subtitles and dialogue usable. Reduced motion keeps static lit bars. The obsolete always-inactive game-level indicator state is removed.

The uploaded `ambient-exterior-birds-light-cars-1.mp3` (481,581 bytes; 20s stereo 48kHz) is prepared as `public/assets/audio/ambience/exterior-birds-distant-traffic.mp3` (~386KB at 160kbps; decoded duration 19.25s). The source was very quiet (mean -42.1dBFS, peak -26.3dBFS). The derived bed has a +12dB level adjustment (mean ~-30.7dBFS, peak ~-13.9dBFS, no clipping), a 750ms equal-power tail/head overlap and 5ms anti-click edge ramps. Pitch/rate and the supplied environment are unchanged. PCM processing is deterministic and encoded once; reproduce with `python scripts/prepare_exterior_ambience.py INPUT` (ffmpeg required). Uploaded originals remain in attachments.

`ExteriorAmbience` owns one persistent looping audio instance independent of artwork/video plates. It continues across front/left/right, intercom inspection, Pear use, gate transitions and current outside grounds scenes, ducking smoothly from .7 to .32 during actual NPC playback. It pauses without rewinding on leaving the exterior context or hiding the tab. Real pointer/key gestures retry blocked ambience autoplay; missing media never blocks gameplay. It does not play in the letter/office or light the voice indicator. Visual motion overlays, movement cues, existing case progress and dialogue choices are unchanged.

Validation: production build and all twenty native tests pass; lint retains seven existing warnings. Real browser media playback checks at 1440×900, 390×844 and desktop reduced motion cover the supplied greeting and exact subtitle, visible/modal green indicator, static reduced-motion bars, mute/unmute/replay/skip, natural ending, blocked-autoplay retry and unavailable-voice fallback. The same ambient instance/playhead continues through turns/dialogue/fades, ducks/restores, wraps its loop and pauses at the desk; no script errors or missing assets occur on the normal path. Source voice SHA-256 matches the shipped file. Audio metadata, decoded sample count and levels were verified; desktop/phone playback screenshots were reviewed.

Scope/queued canon: the locked first denial → independent Amara contact → household notification → retry/entry sequence is not implemented by this audio pass. The currently shipped first-pass immediate-entry flow remains until that separate story revision. Likewise investigator-written summaries in location/area-grouped collab ✦ notes and a direct contents list remain queued; existing Files transcripts are not newly asserted to be automatic in-world recordings. The full external-chat Case 001 outline is still needed before authoring further canon.

## December 2026 — episodic opening, founding photograph and notebook

- New games now open with the white tree mark on black, a reveal of the already mounted office desk, the episode title, a restrained original title-impact sound, and Begin Investigation. Begin clears the title without reloading the desk or opening the organiser. Skip and reduced-motion paths are supported. Browsers may suppress the automatic title sound before the first user gesture; the sequence remains usable. Existing saves resume normally.
- Public filing reference is **576**. Internal case-001 save keys, event IDs and document IDs remain stable. Existing immutable intake snapshots are retained byte-for-byte; a presentation adapter displays reference 576. New intake registrations use 576. The original personal letter remains available in Pear → Files, without its old start button. The physical report still registers once and reveals the mansion destination on completion.
- The desk frame and its optical inspection now use the exact first approved Mensah/Beatrice office-opening photograph, dated **1993**. The supplied PNG is preserved as a lossless WebP with a small desk copy. A shared four-corner projection fits both resolutions into the existing frame, preserving the desk angle and normal zoom/return. Previous Mensah/Amara artwork remains archived. The sharper print blends in after the zoom; the smaller print remains if loading fails.
- Completed entrance-intercom exchanges appear on the left in collab ✦ notes as concise attributed investigator summaries, grouped under Scandbury Mansion → Arrival. Existing saved conversation records are used without rewriting progress. Raw dialogue is retained internally for compatibility, never displayed as a tablet recording or notebook transcript. No continuous recording premise is introduced.
- Notebook contents, summary search and direct entry links avoid sequential page hunting. Entries stay together by location/area, with continuation pages at six entries or approximately 1,800 text characters. Existing summaries are short; this is not a freeform handwritten-note editor. Phone reading mode enlarges the actual notebook while retaining Close and return-to-spread controls.
- Pear Files contains original assignment documents and correspondence only. Files count includes the personal letter. The misleading Calls “Auto-record enabled” caption is replaced with “Case contacts”.
- Approved navigation, document inspection, HUD dragging, ambience, mansion imagery and intercom voice/audio indicator remain in place. The queued first-refusal → contact Amara → second intercom admission story is **not implemented in this update**. Additional butler recordings and final authored dialogue remain needed for that pass.

Validation: production build, native Node test suite (25 tests), lint (seven existing warnings), and headless Chromium desktop/390px phone checks. Browser checks cover the opening/unchanged mounted desk, saved resume, contents/search/direct entry, 20-record continuation history, summary attribution, Files separation and archived letter. The approved founding photograph was visually checked at optical scale and the phone notebook layout was checked in a screenshot. No merge into main or deployment is implied by this branch.
