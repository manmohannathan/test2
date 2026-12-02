// Sizes are relative to the width of the compiled target, not the A4 sheet.
// Fit the complete footprint inside the marker even after a horizontal rotation.
export function tabletopScale(size, placement) {
  return Math.min((placement.footprint || .9)/Math.hypot(size.x,size.z),
    (placement.height || placement.size || .9)/size.y);
}

export function resetTabletop(entry) {
  if (!entry?.user) return;
  entry.user.rotation.set(0,(entry.target.tabletop.yawDegrees||0)*Math.PI/180,0);
  entry.user.position.set(0,0,0);
  entry.user.scale.setScalar(1);
  entry.zoom=1;
}
