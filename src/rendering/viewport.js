(function (root) {
  function worldViewBounds(camera, width, height, view) {
    if (view) {
      // Canvas glow blur stays in screen pixels when Manager mode zooms out.
      return {
        left: (-view.centerX - 40) / view.scale,
        right: (width - view.centerX + 40) / view.scale,
        top: (-view.centerY - 40) / view.scale,
        bottom: (height - view.centerY + 40) / view.scale
      };
    }
    return {
      left: camera.x - width / 2,
      right: camera.x + width / 2,
      top: camera.y - height / 2,
      bottom: camera.y + height / 2
    };
  }

  function isInWorldView(view, x, y, radius = 0) {
    return x + radius >= view.left && x - radius <= view.right
      && y + radius >= view.top && y - radius <= view.bottom;
  }

  function managerViewTransform(width, height, inventoryWidth, beaconRegionRadius) {
    const leftMargin = Math.min(110, width * .18);
    const viewWidth = Math.max(100, width - inventoryWidth - leftMargin);
    return {
      centerX: leftMargin + viewWidth / 2,
      centerY: height / 2,
      scale: Math.min(viewWidth / (beaconRegionRadius * 2 + 120), height / (beaconRegionRadius * 2 + 120))
    };
  }

  root.FTHViewport = {
    worldViewBounds, isInWorldView, managerViewTransform
  };
})(window);
