(function (root) {
  const foremanPhases = [
    { interval: 13, waveSize: 4, limit: 9, attacks: ['slam', 'fan', 'sweep'] },
    { interval: 10, waveSize: 6, limit: 14, attacks: ['charge', 'burst', 'slam', 'charge'] },
    { interval: 7, waveSize: 8, limit: 19, attacks: ['grid', 'charge', 'cross', 'burst', 'fan'] }
  ];
  const foremanArenaLimit = 32;
  const foremanReinforcements = [
    ['skirmisher', 42], ['hunter', 30], ['tank', 13], ['elite', 9],
    ['worm', 4], ['walker', 2], ['mini-boss', 1], ['stalker', .15]
  ];

  function createForemanState(x, y, maxHp) {
    return {
      x, y, r: 60, hp: maxHp, maxHp, family: 'THE FOREMAN',
      variant: 'CONTINUITY OVERSEER', familyIndex: 24, boss: true, foreman: true, phase: 1,
      pattern: 0, moveState: 'recover', moveTimer: 2, contactDamage: 14, color: '#ff925e', shieldTimer: 0,
      wave: 0, waveTimer: 3, waveGates: [], summonedStalker: false
    };
  }

  function phaseFor(phase) {
    return foremanPhases[phase - 1];
  }

  function advancePhase(enemy) {
    if (enemy.phase >= 3 || enemy.hp > enemy.maxHp * (3 - enemy.phase) / 3) return null;
    enemy.phase++;
    enemy.pattern = 0;
    enemy.moveState = 'recover';
    enemy.moveTimer = 1.7;
    enemy.r = enemy.phase === 2 ? 49 : 68;
    enemy.zones = [];
    enemy.waveTimer = Math.min(enemy.waveTimer, 1.7);
    return enemy.phase;
  }

  function rollReinforcement(roll, stalkerAvailable) {
    const pool = foremanReinforcements.filter(([type]) => type !== 'stalker' || stalkerAvailable);
    let ticket = roll * pool.reduce((total, [, weight]) => total + weight, 0);
    return pool.find(([, weight]) => (ticket -= weight) < 0)[0];
  }

  function advanceHorde(enemy, dt, phase, { getLiving, player, arena, origin, random, spawn }) {
    enemy.waveTimer -= dt;
    if (enemy.waveTimer > 0) return { warning: false };
    const living = getLiving();
    if (!enemy.waveGates.length) {
      if (living >= phase.limit) {
        enemy.waveTimer = 2;
        return { warning: false };
      }
      enemy.waveGates = [-1, 1].flatMap(side => [-1, 1].map(row => ({
        x: origin + side * (arena.w / 2 - 100), y: row * (arena.h / 2 - 90)
      })));
      enemy.waveTimer = 1.15;
      return { warning: true };
    }
    const gates = enemy.waveGates.filter(gate => Math.hypot(player.x - gate.x, player.y - gate.y) >= 210);
    const count = gates.length ? Math.min(phase.waveSize, phase.limit - living) : 0;
    for (let i = 0; i < count; i++) {
      const gate = gates[i % gates.length];
      const angle = i * Math.PI * .75;
      const x = gate.x + Math.cos(angle) * 28;
      const y = gate.y + Math.sin(angle) * 28;
      const type = rollReinforcement(random(), !enemy.summonedStalker);
      const added = spawn(type, x, y);
      if (type === 'stalker' && added) enemy.summonedStalker = true;
    }
    if (count > 0) enemy.wave++;
    enemy.waveGates = [];
    enemy.waveTimer = count > 0 ? phase.interval : 2;
    return { warning: false, spawned: count };
  }

  function beginAttack(enemy, player, arena, origin) {
    const phase = phaseFor(enemy.phase);
    enemy.moveState = 'windup';
    enemy.attack = phase.attacks[enemy.pattern++ % phase.attacks.length];
    enemy.moveTimer = enemy.attack === 'charge' ? .72 : enemy.attack === 'cross' ? 1.15 : 1;
    enemy.chargeAngle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    enemy.zones = [];
    if (enemy.attack === 'slam') enemy.zones.push({ x: player.x, y: player.y, radius: 138 });
    if (enemy.attack === 'sweep' || enemy.attack === 'cross') {
      enemy.zones.push({ x: player.x, y: 0, w: 156, h: arena.h });
      if (enemy.attack === 'cross') enemy.zones.push({ x: origin, y: player.y, w: arena.w, h: 140 });
    }
    if (enemy.attack === 'grid') {
      enemy.zones.push({ x: player.x, y: player.y, radius: 155 });
      for (const x of [-490, -245, 0, 245, 490]) {
        enemy.zones.push({ x: origin + x, y: -228, radius: 105 }, { x: origin + x, y: 228, radius: 105 });
      }
    }
    return enemy.phase === 1 ? 340 : 210;
  }

  function advanceMove(enemy, dt) {
    const remaining = enemy.moveTimer;
    enemy.moveTimer -= dt;
    if (enemy.moveState === 'charge') {
      const duration = Math.min(dt, remaining);
      if (enemy.moveTimer <= 0) {
        enemy.moveState = 'recover';
        enemy.moveTimer = 1.15;
      }
      return { type: 'charge', duration };
    }
    if (enemy.moveTimer > 0) {
      return {
        type: 'wait',
        approach: enemy.moveState === 'recover' && enemy.phase > 1 && enemy.moveTimer < .8
      };
    }
    if (enemy.moveState === 'windup') {
      if (enemy.attack === 'charge') {
        enemy.moveState = 'charge';
        enemy.moveTimer = .65;
        enemy.chargeHit = false;
        return { type: 'charge-start' };
      }
      enemy.moveState = 'impact';
      enemy.moveTimer = .24;
      return { type: 'attack' };
    }
    if (enemy.moveState === 'impact') {
      enemy.moveState = 'recover';
      enemy.moveTimer = enemy.phase === 3 ? .85 : 1.2;
      enemy.zones = [];
      return { type: 'recovered' };
    }
    return { type: 'begin-attack' };
  }

  function attackEffects(enemy, player) {
    if (enemy.attack === 'fan' || enemy.attack === 'burst') {
      const radial = enemy.attack === 'burst';
      const count = radial ? 16 : 7;
      const speed = radial ? 485 : 660;
      const projectiles = Array.from({ length: count }, (_, i) => {
        const angle = enemy.chargeAngle + (radial ? i * Math.PI * 2 / count : (i - 3) * .17);
        return {
          x: enemy.x, y: enemy.y,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 1.9, radius: 8, damage: radial ? 17 : 14, color: '#ffcb81'
        };
      });
      return { projectiles, damage: 0 };
    }
    const hitsPlayer = enemy.zones.some(zone => zone.radius
      ? Math.hypot(player.x - zone.x, player.y - zone.y) <= zone.radius
      : Math.abs(player.x - zone.x) <= zone.w / 2 && Math.abs(player.y - zone.y) <= zone.h / 2);
    return { projectiles: [], damage: hitsPlayer ? (enemy.phase === 1 ? 25 : 35) : 0 };
  }

  function completeForeman(epilogue) {
    epilogue.dungeon.victory = true;
    const firstClear = !epilogue.firstClear;
    if (firstClear) epilogue.firstClear = true;
    return firstClear;
  }

  root.FTHForemanState = {
    foremanPhases, foremanArenaLimit, createForemanState, phaseFor, advancePhase,
    rollReinforcement, advanceHorde, beginAttack, advanceMove, attackEffects, completeForeman
  };
})(window);
