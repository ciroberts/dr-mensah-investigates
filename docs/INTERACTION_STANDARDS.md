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

## Standard item examination

Use `InspectionDialog` for readable documents and authored detail photographs. It supplies a native accessible modal, scrolling, focus management, Escape, return controls, reduced-motion handling, and one shared 340ms optical treatment:

1. Play the existing lens-in cue and use the established 95ms lead.
2. Present the detail surface with scale, blur and surrounding opacity animations.
3. On dismissal, play the existing lens-out cue once and call `reverse()` on those **same animation objects**. Do not invent a separate exit approximation or add another scene zoom after the item disappears.
4. Keep the underlying approach scene mounted. Closing restores exactly that view. Early dismissal reverses from the current animation position, rather than jumping to a completed opening first.

The Web Animations API timelines use the existing directional-view easing. Reduced motion skips these animations. Repeated close requests are ignored during reversal. Archive reading in Pear Files is not an in-world approach and remains immediate and silent.

World close-ups such as the intercom retain their existing scene-navigation inspection and Back history. They are distinct from portable/readable item examinations.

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
// enlarged from the scene. The existing desk portrait is 1536 × 1024.
{
  id: 'office-photo',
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
