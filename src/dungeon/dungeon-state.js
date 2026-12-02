(function (root) {
  const dungeonRooms = {
    entry: { name: 'Pressure Lock', w: 780, h: 480, doors: [['exit', -340, 0, 'Return to the Void'], ['works', 340, 0, 'Enter the Foundry']] },
    works: { name: 'Foundry Floor', w: 980, h: 660, enemies: [0, 0, 1, 1, 2], doors: [['entry', -440, 0, 'Pressure Lock'], ['stores', 0, -280, 'Spare Parts Vault'], ['relay', 440, 0, 'Relay Gallery']] },
    stores: { name: 'Spare Parts Vault', w: 700, h: 510, enemies: [1, 1, 2], loot: 'supplies', doors: [['works', -300, 0, 'Foundry Floor']] },
    relay: { name: 'Relay Gallery', w: 900, h: 610, doors: [['works', -400, 0, 'Foundry Floor'], ['ward', 400, 0, 'Containment Ward']] },
    ward: { name: 'Containment Ward', w: 1080, h: 700, enemies: [0, 1, 1, 2, 2, 3], doors: [['relay', -490, 0, 'Relay Gallery'], ['records', 0, -300, 'Records Annex'], ['staging', 490, 0, 'Safe Staging Room']] },
    records: { name: 'Records Annex', w: 680, h: 490, enemies: [0, 1, 2], loot: 'records', doors: [['ward', -290, 0, 'Containment Ward']] },
    staging: { name: 'Safe Staging Room', w: 720, h: 480, doors: [['ward', -310, 0, 'Containment Ward'], ['arena', 310, 0, 'Commit to the Foreman fight']] },
    arena: { name: 'Continuity Crucible', w: 1450, h: 950, doors: [['exit', -650, 0, 'Return to the Void'], ['staging', 650, 0, 'Safe Staging Room']] }
  };
  const dungeonOrigin = 60000;
  const relayOrder = ['BLUE', 'AMBER', 'WHITE'];
  const dungeonWorldFields = [
    'enemies', 'bullets', 'beams', 'projectiles', 'explosions', 'portals', 'enemyTrails', 'toxicBossZones',
    'radioactiveBombZones', 'abyssalBossWaves', 'darkBossDashCircles', 'sparks', 'gems', 'drops', 'nodes',
    'hazardZones', 'brambleZones', 'lightningStrikes'
  ];

  function createDungeon(world) {
    return { world, checkpoint: 'entry', room: 'entry', cleared: [], relayStep: 0, victory: false };
  }

  function switchRoom(dungeon, id, from) {
    const room = dungeonRooms[id];
    if (!room) throw new Error(`Unknown dungeon room: ${id}`);
    dungeon.room = id;
    dungeon.victory = false;
    if (id === 'entry' || id === 'staging') dungeon.checkpoint = id;
    const arrival = room.doors.find(([target]) => target === from);
    return {
      room,
      x: dungeonOrigin + (arrival?.[1] ?? 0) * .78,
      y: (arrival?.[2] ?? 0) * .78,
      spawnBoss: id === 'arena',
      spawnVariants: room.enemies && !dungeon.cleared.includes(id) ? room.enemies : []
    };
  }

  function leaveDungeon(dungeon) {
    return dungeon.world;
  }

  function controls(dungeon, loot) {
    const room = dungeonRooms[dungeon.room];
    const result = room.doors.map(([id, x, y, label]) => ({ id, x, y, label, kind: 'door' }));
    if (dungeon.room === 'relay' && dungeon.relayStep < relayOrder.length) {
      result.push({ x: 0, y: -70, label: 'Read maintenance panel', kind: 'panel' });
      result.push(...['AMBER', 'WHITE', 'BLUE'].map((id, i) => ({ id, x: (i - 1) * 170, y: 140, kind: 'relay', label: `${id} relay` })));
    }
    if (room.loot && !loot.includes(room.loot)) result.push({ id: room.loot, x: 95, y: -95, label: 'Open sealed cache', kind: 'loot' });
    return result;
  }

  function isDoorLocked(dungeon, id) {
    if (dungeon.room === 'arena') return !dungeon.victory;
    if (dungeon.room === 'relay' && id === 'ward') return dungeon.relayStep !== relayOrder.length;
    return Boolean(dungeonRooms[dungeon.room].enemies && !dungeon.cleared.includes(dungeon.room)
      && !((dungeon.room === 'works' && id === 'entry') || (dungeon.room === 'ward' && id === 'relay')
        || (dungeon.room === 'stores' && id === 'works') || (dungeon.room === 'records' && id === 'ward')));
  }

  function advanceRelay(dungeon, id) {
    dungeon.relayStep = id === relayOrder[dungeon.relayStep]
      ? dungeon.relayStep + 1
      : Number(id === relayOrder[0]);
    return dungeon.relayStep;
  }

  function markRoomCleared(dungeon, remainingEnemies) {
    if (!dungeonRooms[dungeon.room].enemies || remainingEnemies || dungeon.cleared.includes(dungeon.room)) return false;
    dungeon.cleared.push(dungeon.room);
    return true;
  }

  function restoreCheckpoint(run, defaults, hasContinuityKey) {
    const { dungeon, guardianCleared } = run.epilogue;
    if (dungeon === null) return;
    if (!dungeon || !hasContinuityKey(run) || !guardianCleared || !['entry', 'staging'].includes(dungeon.checkpoint)
        || !dungeon.world || dungeonWorldFields.some(key => !Array.isArray(dungeon.world[key]) && !(key === 'hazardZones' && dungeon.world[key] === null))
        || !Array.isArray(dungeon.cleared) || dungeon.cleared.some(id => !Object.hasOwn(dungeonRooms, id) || !dungeonRooms[id].enemies)
        || !Number.isInteger(dungeon.relayStep) || dungeon.relayStep < 0 || dungeon.relayStep > relayOrder.length) {
      throw new Error('Invalid dungeon checkpoint');
    }
    // Keep saved supplies and health, but discard transient room and combat state.
    for (const key of dungeonWorldFields) run[key] = defaults[key];
    dungeon.room = dungeon.checkpoint;
    dungeon.victory = false;
    run.player = { x: dungeonOrigin, y: 0, angle: run.player.angle };
    run.camera = { x: dungeonOrigin, y: 0 };
    run.meleeAttack = null;
    run.radBeamActive = false;
    run.biomeKey = null;
    run.stationOpen = null;
    run.activeBeaconStationId = null;
  }

  root.FTHDungeonState = {
    dungeonRooms, dungeonOrigin, relayOrder, dungeonWorldFields, createDungeon, switchRoom,
    leaveDungeon, controls, isDoorLocked, advanceRelay, markRoomCleared, restoreCheckpoint
  };
})(window);
