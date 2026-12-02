(function (root) {
  class NpcSchedule {
    constructor({ definitions, regionRadius }) {
      this.definitions = definitions;
      this.regionRadius = regionRadius;
    }

    positions(time = 0) {
      const positions = this.definitions.map((npc, index) => this.position(npc, index, time));
      return this.clamp(this.separate(positions));
    }

    position(npc, index, time = 0) {
      const cycleDuration = 240;
      const cycle = Math.floor(time / cycleDuration);
      const cycleProgress = (time % cycleDuration) / cycleDuration;
      const home = npc.home || { x: 0, y: 0 };
      const randomPoint = (pointCycle, salt) => {
        const value = Math.sin((pointCycle + salt * 17.31 + index * 41.73) * 12.9898) * 43758.5453;
        return value - Math.floor(value);
      };
      const randomWanderPoint = (pointCycle, salt = 0) => {
        const angle = randomPoint(pointCycle, salt + 1) * Math.PI * 2;
        const radius = 120 + randomPoint(pointCycle, salt + 2) * (this.regionRadius - 360);
        return { x: home.x + Math.cos(angle) * radius * .35, y: home.y + Math.sin(angle) * radius * .35 };
      };
      const previousWander = randomWanderPoint(cycle - 1, 20);
      const patrolPoint = npc.patrol?.[0] || home;
      const nextPatrolPoint = npc.patrol?.[1] || patrolPoint;
      const socialPair = Math.floor(index / 2);
      const socialAngle = socialPair * Math.PI / 2;
      const socialCenter = { x: Math.cos(socialAngle) * 520, y: Math.sin(socialAngle) * 520 };
      const socialOffsetAngle = socialAngle + Math.PI / 2;
      const socialOffset = index % 2 ? 75 : -75;
      const socialPoint = {
        x: socialCenter.x + Math.cos(socialOffsetAngle) * socialOffset,
        y: socialCenter.y + Math.sin(socialOffsetAngle) * socialOffset
      };
      const wanderPoint = randomWanderPoint(cycle, 20);
      const segment = cycleProgress < .2
        ? { from: previousWander, to: patrolPoint, start: 0, end: .2 }
        : cycleProgress < .4
          ? { from: patrolPoint, to: nextPatrolPoint, start: .2, end: .4 }
          : cycleProgress < .5
            ? { from: nextPatrolPoint, to: socialPoint, start: .4, end: .5 }
            : cycleProgress < .65
              ? { from: socialPoint, to: socialPoint, start: .5, end: .65 }
              : { from: socialPoint, to: wanderPoint, start: .65, end: 1 };
      const progress = Math.max(0, Math.min(1, (cycleProgress - segment.start) / (segment.end - segment.start)));
      const smoothProgress = progress * progress * (3 - 2 * progress);
      return {
        x: segment.from.x + (segment.to.x - segment.from.x) * smoothProgress,
        y: segment.from.y + (segment.to.y - segment.from.y) * smoothProgress
      };
    }

    separate(positions) {
      for (let pass = 0; pass < 2; pass++) {
        for (let first = 0; first < positions.length; first++) {
          for (let second = first + 1; second < positions.length; second++) {
            const dx = positions[second].x - positions[first].x;
            const dy = positions[second].y - positions[first].y;
            const distance = Math.hypot(dx, dy);
            if (distance >= 42) continue;
            const angle = distance ? Math.atan2(dy, dx) : (first + second) * Math.PI / 3;
            const push = (42 - distance) / 2;
            positions[first].x -= Math.cos(angle) * push;
            positions[first].y -= Math.sin(angle) * push;
            positions[second].x += Math.cos(angle) * push;
            positions[second].y += Math.sin(angle) * push;
          }
        }
      }
      return positions;
    }

    clamp(positions) {
      const radius = this.regionRadius - 80;
      return positions.map(position => {
        const distance = Math.hypot(position.x, position.y);
        if (distance <= radius) return position;
        const scale = radius / distance;
        return { x: position.x * scale, y: position.y * scale };
      });
    }
  }

  root.FTHNpcSchedule = NpcSchedule;
})(window);
