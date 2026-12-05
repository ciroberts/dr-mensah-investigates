# Inspection and action-dot standards

## Three action-dot types

- **Persistent Action Dot**: `type: "persistent"`. Always visible while its scene is interactive.
- **Proximity Action Dot**: `type: "proximity"`. Visible while the pointer is within its authored `radius` (CSS pixels; default 100), or while it has keyboard focus. It remains temporary after activation and never promotes because of saved discovery progress.
- **Discovery Action Dot**: `type: "discovery"`. Initially behaves like a proximity dot. First activation records its stable discovery ID; from then on it behaves as a Persistent Action Dot, including after returning to the scene or reloading saved progress. An authored discovery event can also mark an object found.

Before discovery, pointer departure, keyboard-focus departure, an outside touch, or losing window focus hides the dot. Keyboard input takes over from stale mouse hover, so tabbing away hides an undiscovered dot even if the last pointer position was nearby. On touch, tapping within the radius reveals it and a tap elsewhere hides it. Discovery promotion is the deliberate exception: a found stairwell or examined object stays apparent thereafter.

Discovery visibility uses the existing `discoveredMarkers` save IDs; no save migration or progress reset is needed. A restored Discovery ID promotes that dot, while a restored Proximity ID does not. The old `type: "visible"` spelling remains a Persistent alias. The DOM exposes both authored category (`data-action-dot`) and effective behavior (`data-action-dot-state`). The category does not invent case facts, dialogue or location unlocks; those remain authored case behavior.

The desk photograph uses Discovery. The intake document and intercom controls remain Proximity. Authored travel actions use Persistent. A future hidden stairwell can use Discovery without changing the renderer. Actual item hit targets take priority over overlapping broad directional edge zones on narrow screens.

```js
{ id: 'office-photo', type: 'discovery', radius: 100, targetSceneId: 'office-photo' }
```

## Flat item examination

Use `InspectionDialog` for readable documents and authored detail photographs. It supplies a native accessible modal, scrolling, focus management, Escape, return controls, reduced-motion handling, and one shared 340ms optical treatment:

1. Play the existing lens-in cue and use the established 95ms lead. An optional `documentApproach: { x, y, scale }` on a world document adds a 160ms subtle approach before the 340ms surface reveal. Case 001 uses a 1.055× approach towards the envelope.
2. Present the detail surface with scale, blur and surrounding opacity animations.
3. On dismissal, play the existing lens-out cue once and call `reverse()` on those **same animation objects**. With an authored approach, the surface retracts first and the 160ms camera approach then reverses; both share one 500ms timeline. Without an approach, the original 340ms surface-only treatment remains. Do not invent a separate exit approximation.
4. Keep the underlying approach scene mounted. Closing restores exactly that view. Early dismissal reverses from the current animation position, rather than jumping to a completed opening first.

The Web Animations API timelines use the existing directional-view easing. Reduced motion skips these animations. Repeated close requests are ignored during reversal. Archive reading in Pear Files is not an in-world approach and remains immediate and silent.

## Scene close-up examination

Use `inspection: "scene-closeup"` with the same base `image`, `fullImagePlane: true` and `focus: { x, y, scale, centerOnImage: true }` for an optical approach that preserves the scene perspective. The desk photograph uses this mode. The 520ms lens zoom and its sound lead remain; Back reverses the camera transform using a fixed origin, preserving the source framing.

An optional `detailPatch: { src, x, y, width, height }` supplies sharper artwork registered in percentages of the **original source image**, not the viewport. The desk patch covers x=12%, y=0%, width=48%, height=48%. It is decoded before approaching, then blends in after the camera settles. It remains mounted while fading away on return; failed loads fall back to the base artwork. Reduced motion skips the camera and blend animation. Do not use the detail image's natural dimensions to calculate the source camera.

The current generated detail plate preserves the angle and composition, with small reconstructed detail differences rather than exact pixel identity. For future authored close-ups, prefer a matching high-resolution render from the same camera where available.

The intercom retains its existing separate-plate inspection and Back history. Flat items and scene close-ups remain separate choices: search a desk in scene perspective, then present a found scrap flat for reading.

## Authoring new inspectable items

A marker targets a scene definition by `targetSceneId` as before. A detail target can opt into either examination without changing the movement implementation:

```js
// Readable document target: document is a normal report-data object.
{
  id: 'case-package',
  inspection: 'document',
  document: intakeReport,
  // Only an initial intake that should register/unlock a destination needs this:
  unlockLocationId: 'scandbury-mansion',
  allowsWorldTravel: false,
}

// Photograph target: use an actual high-resolution detail asset, not a crop
// enlarged from the scene. This is the flat loose-photo mode; the framed desk
// photograph instead uses scene-closeup as described above.
{
  id: 'loose-photo',
  inspection: 'photograph',
  detailImage: '/assets/photos/mensah-amara-office-opening.png',
  detailAlt: 'Dr. Kofi Mensah and Amara Okoye at the office',
  detailCaption: 'Mensah Investigations — opening the office',
  allowsWorldTravel: false,
}
```

Both retain their source location underneath. Images are decoded before the cue and transition; a failed detail load leaves the source view usable with a retry notice. A document with `unlockLocationId` registers its immutable original and destination only after dismissal finishes; repeat inspection remains idempotent. Other found-document progression should be authored through the case's evidence/events, not by altering the original intake.

## Firm branding

`FirmMark` uses `/assets/branding/mensah-tree.png`, a transparent tree mark derived from the established envelope emblem. Both the opening letter and intake report use this shared component. The fictional firm's name and report text remain selectable HTML.

## Checks

Run `npm run build`, `npm run lint`, and `node --test tests/*.test.js`.

Browser regression should include desktop and phone sizes, normal and reduced motion, closing during entry, reversing the same animation objects/keyframes, repeated Escape/activation, a separate high-resolution image load, silent archive access, one-time intake registration, and mouse/touch/keyboard behavior both before and after Discovery promotion. Verify restored Discovery IDs stay visible while restored Proximity IDs remain temporary. Also verify that the phone intercom target can be tapped where it overlaps the turn zone.

## Ambient accents

The workstation authors `atmosphere.steam` in source-image percentages: cup centre `x`, rim `y`, and plume `width`/`height`. Three blurred, translucent SVG wisps rise at staggered rates inside the same image plane as the cup. They cannot intercept input, pause during scene movement, and are hidden for reduced motion. They add no network video asset or audio.

Scandbury's existing front motion plate uses `front-foliage-mask.svg` to reveal upper/side foliage, inner palms and road shadows at 0.48 opacity. The sign, gate pillars and central building stay on the sharp still. The SVG produces transparent cut-outs (black protection shapes inside a luminance mask), so CSS alpha masking works correctly. Keep the existing still fallback, reduced-motion suppression and transition pause/resume. Expanding this mask reveals only motion already in the source clip.

## Scandbury shared panorama trial

The retained crop-only trial derives front/left/right from `panorama/master.png`. The active front still uses that crop; the active left/right now use the approved perspective studies in `perspective/left-driveway.webp` and `perspective/right-foliage.webp`. Crop settings and source SHA-256 are recorded in `panorama/crops.json`; regenerate with `python scripts/build_scandbury_panorama.py`, verify without edits with `--check` (Pillow required). Keep all windows at the same height/scale to preserve the wall, pavement and roadside continuity. Existing directional movement remains unchanged. The retained crop-only assets have no perspective correction; the active side studies depict a rotated camera and were checked for broad compatibility with the overhead layouts. They are separately authored images, not mathematically registered projections or guaranteed seamless overlaps.

The older front motion plate/mask described above is retained but inactive on these new crops because it belongs to different artwork. Restore visual animation only with a matching clip; ambient audio continues independently. The legacy open-gate artwork is still authored separately and must not be mistaken for a panorama-derived open-gate variant. Stable view/marker IDs preserve saved progress when artwork or hotspot coordinates change.

## Authored conversations

Use `ConversationDialog` with a case definition and the pure transitions in `dialogue/conversationProgress.js`. See [INTERCOM_DIALOGUE.md](INTERCOM_DIALOGUE.md) for node/choice/outcome authoring, audio handoff and the first intercom script. Conversations stay modal until an authored ending, persist their current reply through reload, and append immutable notes to Pear Files only on completion. Scene movement and organiser/map actions are guarded during a conversation. Recorded NPC audio is optional; subtitles remain visible and failed playback never blocks progression. No synthetic device voice is silently substituted.

## Pear document reading and movable field controls

Pear Files opens a saved intake record inside the tablet, using the same crisp HTML report renderer with a compact ivory digital-copy layout. It scrolls in the existing Pear screen; A−/A+ change text size and Back to Files returns to the list. Phone document reading frames the existing physical tablet more closely rather than opening a separate document modal. The original desk document keeps its established world inspection transition. Neither reading path rewrites the intake record or re-registers completion.

Hold either field icon (or its handle) for 350ms to drag the whole organiser/inventory group. Quick clicks still open the organiser; releasing a held gesture does not. Pointer capture, touch cancellation, viewport clamping, keyboard arrow movement on the handle and local saved position are supported. The inventory remains its existing placeholder.

World travel, forward/back movement and left/right views now share the approved grounds-entry cue (`footsteps/pavement/step-01.mp3`). This supersedes the earlier sound-free directional turns and surface-specific movement cues at the user's request. Keep one cue per committed transition; failed/preloaded view requests do not play it. Object/document inspections retain their lens cue, while tablet app/document navigation stays silent.

## Temporary prototype desk return

Alt+Shift+D returns to the investigator's desk without resetting investigation, conversation, intake or discovery progress. It closes an idle organiser and uses the existing fade style. It is ignored during dialogue, world inspections, text entry and active transitions. The hidden shortcut is enabled for this prototype in dev/builds; set `VITE_ENABLE_TEST_SHORTCUTS=false` to disable it. Remove the prototype hook before the completed release. Ctrl+D is not intercepted because it is the browser bookmark shortcut.
