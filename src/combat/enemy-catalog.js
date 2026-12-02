(function (root) {
  const enemyFamilies = [
    ['MIRE CRAWLER', null, null], ['CINDER HOUND', null, null], ['ICE MAW', null, null], ['ASH STALKER', null, null],
    ['THUNDER RAM', 'STRAIGHT DASH', 'dash'], ['IRONWOOD TREANT', 'DAMAGE NEGATION', 'damage-ignore'], ['MIRAGE WRAITH', 'BURNING DEATH BURST', 'death-burn'], ['FROSTBURROWER', 'FREEZING AURA', 'slow-aura'],
    ['BONE HARVESTER', 'BONE SHARD BURST', 'damage-burst'], ['EMBER SERPENT', 'DEATHBOUND FIREBALLS', 'death-fireballs'], ['SPORE BRUTE', 'BRAMBLE SNARE', 'bramble'], ['GRAVITY LEECH', 'GRAVITY WELL', 'gravity-fields-pull'],
    ['STORM KNIGHT', 'LIGHTNING SWORD', 'storm-sword'], ['BLOOD HUNTER', 'BLOOD TRAIL', 'damage-trail'], ['NULL PHANTOM', 'NULL EXPLOSION', 'death-explosion'], ['WRAITH EATER', 'WRAITH PEST', 'spawn-pest'],
    ['DUSK STAG', 'DECAY DASH', 'decay-dash'], ['STARFIRE GOLEM', 'LINGERING FIRE', 'fire-explosion'], ['NEBULA SWARM', 'NEBULA MISSILES', 'nebula-missiles'], ['PRESSURE TITAN', 'ARC PROJECTILES', 'arc-projectiles'],
    ['VOID CRAWLER', 'RIFT PORTAL', 'rift-portal'], ['GLOWING AMALGM', 'RADIOACTIVE AURA', 'radioactive-aura'], ['STAR EATER', 'DEATH EXPLOSION', 'dead-star-explosion'], ['ENDLESS SHADE', 'DARK SPIN', 'spin-attack']
  ];

  // ==================== REBALANCED ENEMIES ====================
  const enemyVariants = [
    { name: 'SKIRMISHER', hp: 0.60, speed: 1.3, radius: .85, damage: .8, contactDamage: 2, score: 80, drops: 1 },
    { name: 'HUNTER', hp: 1.20, speed: 1.08, radius: 1, damage: 1, contactDamage: 3, score: 110, drops: 2 },
    { name: 'TANK', hp: 8.00, speed: .58, radius: 1.65, damage: 1.8, contactDamage: 4, score: 240, drops: 3 },
    { name: 'ELITE', hp: 6.00, speed: 1.15, radius: 1.25, damage: 1.35, contactDamage: 28, score: 300, drops: 3 },
    { name: 'MINI-BOSS', hp: 25.00, speed: .78, radius: 2.15, damage: 2.5, contactDamage: 35, score: 750, drops: 5, boss: true }
  ];

  const sectorOneMiniBossAbilities = [
    { ability: 'TOXIC BURST', effect: 'toxic-boss-burst' },
    { ability: 'SCORCHED SHOT', effect: 'scorched-boss-shot' },
    { ability: 'FROZEN AURA', effect: 'frozen-boss-aura' },
    { ability: 'ASHEN AURA', effect: 'ashen-boss-aura' }
  ];

  const sectorTwoMiniBossAbilities = [
    { ability: 'THUNDER CHARGE', effect: 'thunder-boss-aura' },
    { ability: 'IRONWOOD SHIELD', effect: 'ironwood-boss-shield' },
    { ability: 'MIRAGE EXCHANGE', effect: 'glass-boss-teleport-shot' },
    { ability: 'FROST AURA SHOT', effect: 'frost-boss-projectile' }
  ];

  const sectorThreeMiniBossAbilities = [
    { ability: 'BONE BURST', effect: 'bone-boss-burst' },
    { ability: 'EMBER VOLLEY', effect: 'ember-boss-volley' },
    { ability: 'ORBITING BRAMBLES', effect: 'blackroot-boss-brambles' },
    { ability: 'GRAVITY AURA', effect: 'gravity-boss-aura' }
  ];

  const sectorFourMiniBossAbilities = [
    { ability: 'STORM STRIKE', effect: 'storm-boss-strikes' },
    { ability: 'CRIMSON TRAIL SHOTS', effect: 'crimson-boss-trails' },
    { ability: 'NULL ICE LANE', effect: 'null-boss-lane' },
    { ability: 'WRAITH GUARD', effect: 'wraith-boss-guards' }
  ];

  const sectorFiveMiniBossAbilities = [
    { ability: 'DECAY VOLLEY', effect: 'sunless-boss-volley' },
    { ability: 'STARFIRE PIERCE', effect: 'starfire-boss-pierce' },
    { ability: 'NEBULA SALVO', effect: 'nebula-boss-salvo' },
    { ability: 'ABYSSAL WAVE', effect: 'abyssal-boss-wave' }
  ];

  const sectorSixMiniBossAbilities = [
    { ability: 'RIFT SPAWN VOLLEY', effect: 'rift-boss-volley' },
    { ability: 'RADIOACTIVE BOMBARDMENT', effect: 'radioactive-boss-bomb' },
    { ability: 'DEAD STAR AURA', effect: 'dead-star-boss-aura' },
    { ability: 'INFINITE CHARGE', effect: 'dark-boss-charge' }
  ];

  const frostfallAuraRadius = 80;

  const radioactiveAuraRadius = 150;

  const radioactiveAuraDamagePerSecond = 18;

  const radioactiveBombRadius = 240;

  const sectorOneBossAuraRadius = 150;

  const sectorTwoBossAuraRadius = 150;

  const sectorThreeBossAuraRadius = 250;

  const blackrootBossBrambleLength = 110;

  const blackrootBossBrambleRadius = 14;

  const nullBossLaneLength = 250;

  const nullBossLaneWidth = 50;

  const abyssalBossWaveMaxRadius = 240;

  const deadStarBossAuraRadius = 250;

  const darkBossDashCircleRadius = 38;

  function hasEnemyEffect(enemy, effect) {
    return enemy.effect === effect || enemy.familyEffect === effect;
  }

  root.FTHEnemyCatalog = {
    enemyFamilies, enemyVariants, sectorOneMiniBossAbilities, sectorTwoMiniBossAbilities,
    sectorThreeMiniBossAbilities, sectorFourMiniBossAbilities, sectorFiveMiniBossAbilities,
    sectorSixMiniBossAbilities, frostfallAuraRadius, radioactiveAuraRadius, radioactiveAuraDamagePerSecond,
    radioactiveBombRadius, sectorOneBossAuraRadius, sectorTwoBossAuraRadius, sectorThreeBossAuraRadius,
    blackrootBossBrambleLength, blackrootBossBrambleRadius, nullBossLaneLength, nullBossLaneWidth,
    abyssalBossWaveMaxRadius, deadStarBossAuraRadius, darkBossDashCircleRadius, hasEnemyEffect
  };
})(window);
