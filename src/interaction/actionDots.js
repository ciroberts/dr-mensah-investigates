// "visible" is supported for older authored scenes; new content uses the names
// persistent, proximity and discovery. Only discovery dots promote after discovery.
export function actionDotKind(marker) {
  return ["proximity", "discovery"].includes(marker.type) ? marker.type : "persistent";
}

export function withinActionRadius(point, center, radius = 100) {
  return Math.hypot(point.x - center.x, point.y - center.y) <= radius;
}

export function actionDotPersistent(kind, discovered = false) {
  return kind === "persistent" || (kind === "discovery" && discovered);
}

export function actionDotVisible(kind, nearby, keyboardFocused, discovered = false) {
  return actionDotPersistent(kind, discovered) || nearby || keyboardFocused;
}
