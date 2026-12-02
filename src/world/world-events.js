(function (root) {
  const worldEventTypes = {
    distress: { name: 'DISTRESS SIGNAL', minSector: 1, defense: 90, record: 'Defend a stranded survivor while their transmitter calls for extraction.' },
    wreck: { name: 'SUPPLY WRECK', minSector: 1, defense: 0, record: 'Three cargo locks draw separate ambushes. Clear each before opening the next.' },
    horde: { name: 'ROAMING HORDE', minSector: 1, defense: 0, record: 'Intercept a moving horde trail, then defeat its elite leader and escort.' },
    convoy: { name: 'DISABLED CONVOY', minSector: 1, defense: 60, record: 'Restore two components using parts on site, then defend the extraction.' },
    breach: { name: 'VOID BREACH', minSector: 3, defense: 0, record: 'Destroy three anchors and their defenders, then defeat the breach guardian.' }
  };
  const worldEventRadius = 900;

  function freshWorldEvents() {
    return { version: 1, timer: 300, nextId: 1, events: [], seen: [], completed: {} };
  }

  function activeWorldEvent(run) {
    return run.worldEvents.events.find(event => event.active);
  }

  function validateWorldEvents(run, { ammoTypes, beaconRegionRadius, mapRadius, getBiomeSector }) {
    const state = run.worldEvents;
    const validType = type => Object.hasOwn(worldEventTypes, type);
    if (!state || state.version !== 1 || !Number.isSafeInteger(state.nextId) || state.nextId < 1
        || !Number.isFinite(state.timer) || state.timer < 0 || state.timer > 540
        || !Array.isArray(state.events) || state.events.length > 2
        || !Array.isArray(state.seen) || state.seen.some(type => !validType(type))
        || !state.completed || Object.getPrototypeOf(state.completed) !== Object.prototype
        || Object.entries(state.completed).some(([type, count]) => !validType(type) || !Number.isSafeInteger(count) || count < 0)) {
      throw new Error('Invalid world event state');
    }
    const ids = new Set();
    for (const event of state.events) {
      if (!event || !validType(event.type) || !Number.isSafeInteger(event.id) || event.id < 1 || event.id >= state.nextId || ids.has(event.id)
          || ![event.x, event.y, event.originX, event.originY, event.roamTime].every(Number.isFinite) || event.roamTime < 0
          || Math.hypot(event.originX, event.originY) < beaconRegionRadius + 850 || Math.hypot(event.originX, event.originY) > mapRadius - 850
          || Math.hypot(event.x - event.originX, event.y - event.originY) > 140
          || !Number.isInteger(event.sector) || event.sector < worldEventTypes[event.type].minSector || event.sector > 6
          || event.sector !== getBiomeSector(Math.hypot(event.originX, event.originY)) + 1
          || !new RegExp(`^sector-${event.sector - 1}-[0-3]$`).test(event.biomeKey)
          || !Number.isFinite(event.remaining) || event.remaining < 0 || event.remaining > 480
          || typeof event.discovered !== 'boolean' || typeof event.active !== 'boolean'
          || (event.active && !event.discovered)
          || !Number.isInteger(event.step) || event.step < 0 || event.step > (event.type === 'wreck' ? 3 : event.type === 'convoy' ? 2 : 0)
          || !Number.isInteger(event.wave) || event.wave < 0 || event.wave > 3
          || typeof event.waveStarted !== 'boolean' || !Array.isArray(event.queue) || event.queue.length > 16
          || (event.queue.length > 0 && !event.waveStarted)
          || event.queue.some(variant => !Number.isInteger(variant) || variant < (event.type === 'breach' ? -2 : 0) || variant > 3)
          || !Number.isFinite(event.delay) || event.delay < 0 || event.delay > 3
          || !Number.isFinite(event.defenseLeft) || event.defenseLeft < 0 || event.defenseLeft > worldEventTypes[event.type].defense
          || !Number.isSafeInteger(event.spawnSerial) || event.spawnSerial < 0
          || !ammoTypes.has(event.ammoType)
          || (!event.active && (event.step || event.wave || event.waveStarted || event.queue.length))) {
        throw new Error('Invalid world event encounter');
      }
      ids.add(event.id);
    }
    if (state.events.filter(event => event.active).length > 1) throw new Error('Multiple active world events');
    const active = activeWorldEvent(run);
    const world = run.epilogue.dungeon?.world ?? run;
    for (const entity of [...world.enemies, ...world.portals]) {
      if (entity?.worldEventId !== undefined && entity.worldEventId !== active?.id) throw new Error('Orphaned world event entity');
    }
  }

  function eventEnemies(event, enemies) {
    return enemies.filter(enemy => enemy.worldEventId === event.id && enemy.hp > 0 && !enemy.defeated);
  }

  function removeEvent(state, event) {
    state.events = state.events.filter(candidate => candidate !== event);
  }

  function finishEvent(state, event) {
    if (!state.events.includes(event) || !event.active) return false;
    removeEvent(state, event);
    state.completed[event.type] = (state.completed[event.type] || 0) + 1;
    return true;
  }

  function eventReward(event) {
    const tier = Math.floor((event.sector - 1) / 2);
    const half = [3, 5, 7][tier];
    const resources = event.type === 'breach' ? { crystal: half, steel: half }
      : event.type === 'distress' ? { fiber: half, iron: half }
      : event.type === 'wreck' ? { steel: half, fuel: half }
      : event.type === 'horde' ? { iron: half, fuel: half } : { fuel: half };
    return { salvage: [35, 65, 100][tier], resources,
      ...(event.type === 'convoy' ? { ammo: { [event.ammoType]: tier + 2 } } : {}) };
  }

  function queueWave(event) {
    const tier = Math.floor((event.sector - 1) / 2);
    if (event.type === 'breach') event.queue = event.wave === 0 ? [-1, -1, -1, 0, 1, 0] : [-2, 1, 1];
    else {
      const count = event.type === 'horde' ? 6 + tier * 2 : 3 + event.wave + tier;
      event.queue = Array.from({ length: count }, (_, index) =>
        event.type === 'horde' && index === 0 ? 3 : event.wave === 2 && index === 0 ? 2 : index % 2);
    }
    event.waveStarted = true;
    event.delay = 1.5;
  }

  function eventControl(event) {
    if (!event.active) return { x: event.x, y: event.y, label: event.type === 'horde' ? 'INTERCEPT HORDE' : 'START EVENT' };
    if (event.waveStarted) return null;
    if (event.type === 'wreck' && event.step < 3) {
      return { x: event.x + (event.step - 1) * 110, y: event.y, label: `OPEN CARGO LOCK ${event.step + 1} / 3` };
    }
    if (event.type === 'convoy' && event.step < 2) {
      return { x: event.x + (event.step ? 100 : -100), y: event.y, label: `REPAIR COMPONENT ${event.step + 1} / 2 // PARTS ON SITE` };
    }
    return null;
  }

  function interact(state, { player, interactionRadius, busy, ammoType }) {
    const event = state.events.find(candidate => {
      const control = eventControl(candidate);
      return candidate.discovered && control && Math.hypot(player.x - control.x, player.y - control.y) <= interactionRadius;
    });
    if (!event) return { handled: false };
    if (!event.active) {
      if (activeWorldEvent({ worldEvents: state }) || busy) return { handled: true, blocked: true, event };
      event.active = true;
      event.ammoType = ammoType || 'pistolAmmo';
      if (!['wreck', 'convoy'].includes(event.type)) queueWave(event);
      return { handled: true, started: true, event };
    }
    event.step++;
    if (event.type === 'wreck' || event.step === 2) queueWave(event);
    return { handled: true, stepped: true, event };
  }

  function advance(state, dt, {
    player, campaignBusy, eventRadius, getEnemyCount, spawnEnemy, generateEvent, random, canComplete
  }) {
    const result = { abandoned: [], expired: [], discovered: [], queued: [], completed: [] };
    const startWave = event => {
      queueWave(event);
      result.queued.push(event);
    };
    const active = activeWorldEvent({ worldEvents: state });
    if (campaignBusy) {
      if (active) {
        removeEvent(state, active);
        result.abandoned.push(active);
      }
      return result;
    }
    state.timer = Math.max(0, state.timer - dt);
    for (const event of [...state.events]) {
      if (event.active && Math.hypot(player.x - event.x, player.y - event.y) > eventRadius) {
        removeEvent(state, event);
        result.abandoned.push(event);
        continue;
      }
      if (!event.active) {
        event.remaining = Math.max(0, event.remaining - dt);
        if (!event.remaining) {
          removeEvent(state, event);
          result.expired.push(event);
          continue;
        }
        if (event.type === 'horde') {
          event.roamTime += dt;
          event.x = event.originX + Math.sin(event.roamTime * .15) * 120;
          event.y = event.originY + (Math.cos(event.roamTime * .15) - 1) * 60;
        }
      }
      if (!event.discovered && Math.hypot(player.x - event.x, player.y - event.y) <= 650) {
        event.discovered = true;
        if (!state.seen.includes(event.type)) state.seen.push(event.type);
        result.discovered.push(event);
      }
      if (!event.active) continue;
      if (worldEventTypes[event.type].defense && (event.type !== 'convoy' || event.step === 2)) {
        event.defenseLeft = Math.max(0, event.defenseLeft - dt);
      }
      if (event.waveStarted) {
        event.delay = Math.max(0, event.delay - dt);
        if (event.delay > 0) continue;
        while (event.queue.length && spawnEnemy(event, event.queue[0])) event.queue.shift();
        if (event.queue.length || getEnemyCount(event)) continue;
        event.waveStarted = false;
        event.wave++;
      }
      let completed = false;
      if (['distress', 'convoy'].includes(event.type)) {
        if (event.type === 'convoy' && event.step < 2) continue;
        const duration = worldEventTypes[event.type].defense;
        if (event.wave < 3 && event.defenseLeft <= duration * (1 - event.wave / 3)) startWave(event);
        else completed = event.wave === 3 && !event.defenseLeft;
      } else if (event.type === 'breach') {
        if (event.wave === 1) startWave(event);
        else completed = event.wave === 2;
      } else completed = (event.type === 'wreck' && event.wave === 3) || (event.type === 'horde' && event.wave === 1);
      if (completed && canComplete(event)) {
        if (finishEvent(state, event)) result.completed.push(event);
      }
    }
    if (state.timer <= 0 && state.events.length < 2) {
      if (generateEvent()) state.timer = 360 + random() * 180;
      else state.timer = 30;
    }
    return result;
  }

  root.FTHWorldEvents = {
    worldEventTypes, worldEventRadius, freshWorldEvents, activeWorldEvent, validateWorldEvents,
    eventEnemies, removeEvent, finishEvent, eventReward, queueWave, eventControl, interact, advance
  };
})(window);
