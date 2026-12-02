(function (root) {
  const { sectorRegions } = root.FTHBiomes;
  const { enemyFamilies, enemyVariants, sectorOneMiniBossAbilities, sectorTwoMiniBossAbilities,
    sectorThreeMiniBossAbilities, sectorFourMiniBossAbilities, sectorFiveMiniBossAbilities, sectorSixMiniBossAbilities } = root.FTHEnemyCatalog;

  const journalBossAbilities = [
    ...sectorOneMiniBossAbilities, ...sectorTwoMiniBossAbilities, ...sectorThreeMiniBossAbilities,
    ...sectorFourMiniBossAbilities, ...sectorFiveMiniBossAbilities, ...sectorSixMiniBossAbilities
  ];

  const journalFamilyAdvice = [
    'Keep moving and avoid being surrounded.', 'Leave space to retreat between attacks.',
    'Keep a clear escape route through the pack.', 'Thin the pack before it can surround you.',
    'Sidestep its straight dash.', 'Its damage negation can interrupt an otherwise clean hit.',
    'Move away from the burning burst when it dies.', 'Fight beyond its freezing aura when possible.',
    'Leave room to dodge its bone shards.', 'Watch for fireballs even after it dies.',
    'Avoid the brambles; snares make follow-up attacks harder to escape.', 'Move away from gravity wells before they pull you into danger.',
    'Keep clear of its lightning sword.', 'Do not follow directly through its damaging trail.',
    'Move away before its death explosion.', 'Deal with its pests while keeping the owner in sight.',
    'Sidestep the dash and watch for decay.', 'Avoid lingering fire after an explosion.',
    'Watch for missiles approaching separately from the swarm.', 'Leave space to dodge arcing projectiles.',
    'A kill can open a portal that brings more enemies.', 'Keep outside the radiation aura; Hazmat blocks radiation damage.',
    'Move away from its death explosion.', 'Back away when its spin attack begins.'
  ];

  const journalEnemyCatalog = Object.fromEntries([
    ...enemyFamilies.flatMap(([name, ability], familyIndex) => enemyVariants.map((variant, variantIndex) => ({
      id: `family-${familyIndex}-${variantIndex}`, name, variant: variant.name, boss: Boolean(variant.boss),
      habitat: sectorRegions[Math.floor(familyIndex / 4)][familyIndex % 4].name,
      color: sectorRegions[Math.floor(familyIndex / 4)][familyIndex % 4].color,
      abilities: [...new Set([variant.boss ? journalBossAbilities[familyIndex].ability : ability,
        variant.boss && familyIndex >= 4 ? ability : null].filter(Boolean))],
      advice: journalFamilyAdvice[familyIndex],
      notes: variant.boss
        ? 'This mini-boss has a dedicated ability in addition to its biome hazards. Watch its attack cues.'
        : `${variant.name} variant. ${variant.contactDamage >= 25 ? 'Heavy contact damage makes close combat especially dangerous.' : 'Control spacing rather than trading contact hits.'}`
    }))),
    ...enemyVariants.filter(variant => !variant.boss).map((variant, index) => ({
      id: `sentinel-${index}`, name: 'CONTINUITY SENTINEL', variant: variant.name, boss: false,
      habitat: 'CONTINUITY FACILITY', color: '#0a4f44', abilities: [],
      advice: 'Clear the room while keeping the route back to its entrance open.',
      notes: 'Facility doors can remain sealed until all room defenders are defeated.'
    })),
    { id: 'void-worm', name: 'VOID WORM', variant: 'COLOSSAL', habitat: 'THE VOID', color: '#8f7cff', boss: false,
      abilities: ['VOID BURROW'], advice: 'Keep moving and leave room around its body.',
      notes: 'Some worms can split into smaller threats when defeated.' },
    { id: 'void-walker', name: 'VOID WALKER', variant: 'HEAVY', habitat: 'THE VOID', color: '#8f7cff', boss: false,
      abilities: ['PROJECTILE VOLLEYS'], advice: 'Strafe its volleys rather than retreating along their path.',
      notes: 'Walkers wander until provoked. Leave space before starting a fight.' },
    { id: 'void-stalker', name: 'VOID STALKER', variant: 'PORTAL GUARDIAN', habitat: 'THE VOID', color: '#b34dff', boss: true,
      abilities: ['LUNGES', 'RIFT MARKS', 'RADIAL VOLLEYS', 'SPREAD SHOTS', 'CROSSING RIFTS', 'SHOCKWAVE'],
      advice: 'Sidestep lunges and spreads, dodge crossing lanes diagonally, and leave the shockwave circle.',
      notes: 'Three health phases. Phase two chains two attacks; phase three chains three. Counter after the chain ends.' },
    { id: 'foreman', name: 'THE FOREMAN', variant: 'CONTINUITY OVERSEER', habitat: 'CONTINUITY CRUCIBLE', color: '#ff925e', boss: true,
      abilities: ['SLAMS', 'CHARGES', 'PROJECTILE VOLLEYS', 'FLOOR LANES', 'RELAY GRID', 'HORDE REINFORCEMENTS'],
      advice: 'Watch floor warnings and purple gates. Manage reinforcements without losing sight of the boss.',
      notes: 'Three health phases escalate both attacks and reinforcement waves. Victory shuts down the remaining horde.' },
    { id: 'wraith-pest', name: 'WRAITH PEST', variant: 'PEST', habitat: 'WRAITH MOOR', color: '#a88fd0', boss: false,
      abilities: ['PURSUIT'], advice: 'Watch for pests approaching while you attack their owner.',
      notes: 'Pests can be replaced while their owner remains alive.' },
    { id: 'wraith-guard', name: 'WRAITH GUARD', variant: 'GUARD', habitat: 'WRAITH MOOR', color: '#a88fd0', boss: false,
      abilities: ['ORBITING GUARD'], advice: 'Clear the orbiting guards to expose their owner.',
      notes: 'The exposed window is temporary; the owner can replace its guards.' },
    { id: 'nebula-missile', name: 'NEBULA MISSILE', variant: 'MISSILE', habitat: 'DYING NEBULA', color: '#d58ee0', boss: false,
      abilities: ['HOMING'], advice: 'Keep distance from approaching missiles.',
      notes: 'Missiles lose health over time, but can still detonate when destroyed.' }
  ].map(entry => [entry.id, entry]));

  function journalEnemyId(enemy) {
    if (enemy.voidStalker) return 'void-stalker';
    if (enemy.foreman) return 'foreman';
    if (enemy.voidWorm) return 'void-worm';
    if (enemy.voidWalker) return 'void-walker';
    if (enemy.wraithGuard) return 'wraith-guard';
    if (enemy.wraithPest) return 'wraith-pest';
    if (enemy.nebulaMissile) return 'nebula-missile';
    const variant = enemyVariants.findIndex(entry => entry.name === enemy.variant);
    if (enemy.family === 'CONTINUITY SENTINEL' && variant >= 0 && variant < 4) return `sentinel-${variant}`;
    if (Number.isInteger(enemy.familyIndex) && enemy.familyIndex >= 0 && enemy.familyIndex < 24 && variant >= 0) {
      return `family-${enemy.familyIndex}-${variant}`;
    }
    return null;
  }

  function recordJournalEnemy(enemy, run) {
    const id = journalEnemyId(enemy);
    if (!id) return null;
    return run.journal.enemies[id] ??= { kills: 0 };
  }

  function recordJournalDiscovery(id, run) {
    if (!run.journal.discoveries.includes(id)) run.journal.discoveries.push(id);
  }

  function syncJournalDiscoveries(run) {
    const state = run.epilogue;
    if (state.portalFound) recordJournalDiscovery('portal', run);
    if (state.dungeon) {
      recordJournalDiscovery('facility', run);
      for (const id of [state.dungeon.room, state.dungeon.checkpoint, ...state.dungeon.cleared]) {
        recordJournalDiscovery(`room-${id}`, run);
      }
    }
    if (state.firstClear || state.loot.length) recordJournalDiscovery('facility', run);
  }

  function restoreJournal(run, parsed, dungeonRooms) {
    if (Object.hasOwn(parsed, 'journal')) {
      const journal = parsed.journal;
      if (!journal || journal.version !== 1 || !journal.enemies || typeof journal.enemies !== 'object'
          || Object.getPrototypeOf(journal.enemies) !== Object.prototype
          || Array.isArray(journal.enemies) || !Array.isArray(journal.discoveries)
          || journal.discoveries.some(id => !['storm', 'rift', 'portal', 'facility'].includes(id)
            && !(typeof id === 'string' && id.startsWith('room-') && Object.hasOwn(dungeonRooms, id.slice(5))))
          || Object.entries(journal.enemies).some(([id, entry]) => !Object.hasOwn(journalEnemyCatalog, id)
            || !entry || !Number.isSafeInteger(entry.kills) || entry.kills < 0
            || (entry.legacyVictory !== undefined && typeof entry.legacyVictory !== 'boolean'))) {
        throw new Error('Invalid discovery journal data');
      }
      run.journal = {
        version: 1,
        enemies: Object.fromEntries(Object.entries(journal.enemies).map(([id, entry]) => [id, {
          kills: entry.kills, ...(entry.legacyVictory ? { legacyVictory: true } : {})
        }])),
        discoveries: [...new Set(journal.discoveries)]
      };
    } else {
      run.journal = { version: 1, enemies: {}, discoveries: [] };
      if (run.epilogue.guardianCleared) run.journal.enemies['void-stalker'] = { kills: 0, legacyVictory: true };
      if (run.epilogue.firstClear) run.journal.enemies.foreman = { kills: 0, legacyVictory: true };
    }
    syncJournalDiscoveries(run);
  }

  root.FTHJournal = {
    journalEnemyCatalog, journalEnemyId, recordJournalEnemy, recordJournalDiscovery, syncJournalDiscoveries,
    restoreJournal
  };
})(window);
