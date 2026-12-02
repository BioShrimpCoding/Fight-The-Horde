(function (root) {
  function pointSegmentDistance(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    const projection = lengthSquared ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared)) : 0;
    return Math.hypot(px - (x1 + projection * dx), py - (y1 + projection * dy));
  }

  // Fraction of the path at first contact, including both endpoints; null for a miss.
  function projectileImpactTime(startX, startY, endX, endY, centerX, centerY, radius) {
    const x = startX - centerX;
    const y = startY - centerY;
    const dx = endX - startX;
    const dy = endY - startY;
    const c = x * x + y * y - radius * radius;
    if (c <= 0) return 0;
    const a = dx * dx + dy * dy;
    const b = x * dx + y * dy;
    if (a === 0 || b >= 0) return null;
    const discriminant = b * b - a * c;
    if (discriminant < 0) return null;
    const time = c / (-b + Math.sqrt(discriminant));
    return time <= 1 ? time : null;
  }

  root.FTHCollisionGeometry = { pointSegmentDistance, projectileImpactTime };
})(window);
