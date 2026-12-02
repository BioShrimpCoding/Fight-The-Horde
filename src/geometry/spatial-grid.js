(function (root) {
  class SpatialGrid {
    constructor({ cellSize, entityPadding = 32 }) {
      if (!Number.isFinite(cellSize) || cellSize <= 0) throw new Error('Spatial grid cell size must be positive.');
      this.cellSize = cellSize;
      this.entityPadding = entityPadding;
    }

    key(cellX, cellY) {
      return `${cellX}:${cellY}`;
    }

    build(entities) {
      const grid = new Map();
      for (const entity of entities) {
        if (entity.defeated || entity.shieldTimer > 0) continue;
        const radius = (entity.r || 0) + this.entityPadding;
        const left = Math.floor((entity.x - radius) / this.cellSize);
        const right = Math.floor((entity.x + radius) / this.cellSize);
        const top = Math.floor((entity.y - radius) / this.cellSize);
        const bottom = Math.floor((entity.y + radius) / this.cellSize);
        for (let cellY = top; cellY <= bottom; cellY++) {
          for (let cellX = left; cellX <= right; cellX++) {
            const key = this.key(cellX, cellY);
            const cell = grid.get(key);
            if (cell) cell.push(entity);
            else grid.set(key, [entity]);
          }
        }
      }
      return grid;
    }

    nearSegment(grid, startX, startY, endX, endY, padding = this.entityPadding) {
      const left = Math.floor((Math.min(startX, endX) - padding) / this.cellSize);
      const right = Math.floor((Math.max(startX, endX) + padding) / this.cellSize);
      const top = Math.floor((Math.min(startY, endY) - padding) / this.cellSize);
      const bottom = Math.floor((Math.max(startY, endY) + padding) / this.cellSize);
      const candidates = new Set();
      for (let cellY = top; cellY <= bottom; cellY++) {
        for (let cellX = left; cellX <= right; cellX++) {
          const cell = grid.get(this.key(cellX, cellY));
          if (!cell) continue;
          for (const entity of cell) candidates.add(entity);
        }
      }
      return candidates;
    }

    nearPoint(grid, x, y, radius) {
      return this.nearSegment(grid, x, y, x, y, radius);
    }
  }

  root.FTHSpatialGrid = SpatialGrid;
})(window);
