// "visible" is supported for older authored scenes; new content uses the names
// persistent and proximity. Discovery is progress, never a visibility override.
export function actionDotKind(marker) {
  return marker.type === "proximity" ? "proximity" : "persistent";
}

export function withinActionRadius(point, center, radius = 100) {
  return Math.hypot(point.x - center.x, point.y - center.y) <= radius;
}

export function actionDotVisible(kind, nearby, keyboardFocused) {
  return kind === "persistent" || nearby || keyboardFocused;
}
