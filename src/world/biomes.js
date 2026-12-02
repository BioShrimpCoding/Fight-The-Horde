(function (root) {
  const { enemyFamilies } = root.FTHEnemyCatalog;

  const mapRadius = 18000;
  const beaconRegionRadius = 1200;
  const biomeBoundaries = [3000, 6000, 9500, 13000, 16000];

  const sectorRegions = [
    [{ name: 'TOXIC MARSH', color: '#65b49a', dark: '#172d2d' }, { name: 'SCORCHED WASTES', color: '#ff865c', dark: '#3b211d' }, { name: 'FROZEN PEAKS', color: '#9fd8e3', dark: '#1b2a3c' }, { name: 'ASHEN LOWLANDS', color: '#c88968', dark: '#322522' }],
    [{ name: 'THUNDER PLAINS', color: '#f2c96d', dark: '#302b1f' }, { name: 'IRONWOOD', color: '#8fc47e', dark: '#1d3026' }, { name: 'GLASS DESERT', color: '#ad7b07', dark: '#382203' }, { name: 'FROSTFALL TRENCH', color: '#82c5d7', dark: '#1b2e3b' }],
    [{ name: 'BONE ORCHARD', color: '#d7b07a', dark: '#352b25' }, { name: 'EMBER SEA', color: '#ff725e', dark: '#3b201d' }, { name: 'BLACKROOT WILDS', color: '#8fcf9d', dark: '#1c3026' }, { name: 'GRAVITY FIELDS', color: '#b69be8', dark: '#29233b' }],
    [{ name: 'STORM CITADEL', color: '#8db7ee', dark: '#202d45' }, { name: 'CRIMSON CHASM', color: '#ef6672', dark: '#3b2029' }, { name: 'NULL ICE', color: '#a9e3e6', dark: '#1c3338' }, { name: 'WRAITH MOOR', color: '#a88fd0', dark: '#292238' }],
    [{ name: 'SUNLESS VALE', color: '#bd9f7a', dark: '#30271f' }, { name: 'STARFIRE RIDGE', color: '#ff9b62', dark: '#3c251d' }, { name: 'DYING NEBULA', color: '#d58ee0', dark: '#34213b' }, { name: 'ABYSSAL SHELF', color: '#709ed0', dark: '#1d2c45' }],
    [{ name: 'VOID RIFT', color: '#ca8bea', dark: '#281b39' }, { name: 'RADIOACTIVE FLATLANDS', color: '#e34c4c', dark: '#351313' }, { name: 'DEAD STAR', color: '#ffb067', dark: '#3b281e' }, { name: 'INFINITE DARK', color: '#809eea', dark: '#202744' }]
  ];

  const biomeEffectProfiles = [
    { healthRegen: 4, damageMultiplier: 1.1, enemySpeedMultiplier: 1.05 },
    { moveMultiplier: 1.25, damageMultiplier: 1.15, enemySpeedMultiplier: 1.05 },
    { fireCooldownMultiplier: .6, damageMultiplier: 1.1, moveMultiplier: .9 },
    { salvageMultiplier: 2.25, damageMultiplier: 1.1, enemySpeedMultiplier: 1.08 },
    { pulseCooldownMultiplier: .45, damageMultiplier: 1.15, enemySpeedMultiplier: 1.05 },
    { enemySpeedMultiplier: .65, damageMultiplier: 1.15, moveMultiplier: .9 },
    { moveMultiplier: 1.3, damageMultiplier: 1.15, enemySpeedMultiplier: 1.08 },
    { healthRegen: 3, damageMultiplier: 1.15, fireCooldownMultiplier: 1.1 },
    { salvageMultiplier: 2.5, damageMultiplier: 1.1, enemySpeedMultiplier: 1.1 },
    { fireCooldownMultiplier: .55, damageMultiplier: 1.15, moveMultiplier: .9 },
    { moveMultiplier: 1.28, damageMultiplier: 1.1, enemySpeedMultiplier: 1.08 },
    { pulseCooldownMultiplier: .4, damageMultiplier: 1.15, enemySpeedMultiplier: 1.08 },
    { enemySpeedMultiplier: .6, damageMultiplier: 1.15, moveMultiplier: .9 },
    { healthRegen: 4.5, damageMultiplier: 1.1, enemySpeedMultiplier: 1.08 },
    { salvageMultiplier: 2.25, damageMultiplier: 1.1, fireCooldownMultiplier: 1.1 },
    { fireCooldownMultiplier: .55, damageMultiplier: 1.15, moveMultiplier: .9 },
    { moveMultiplier: 1.3, damageMultiplier: 1.15, enemySpeedMultiplier: 1.1 },
    { pulseCooldownMultiplier: .4, damageMultiplier: 1.15, moveMultiplier: .9 },
    { healthRegen: 3.5, damageMultiplier: 1.15, enemySpeedMultiplier: 1.08 },
    { salvageMultiplier: 2.75, damageMultiplier: 1.1, enemySpeedMultiplier: 1.1 },
    { fireCooldownMultiplier: .5, damageMultiplier: 1.15, moveMultiplier: .9 },
    { moveMultiplier: 1.35, damageMultiplier: 1.15, enemySpeedMultiplier: 1.1 },
    { enemySpeedMultiplier: .55, damageMultiplier: 1.15, fireCooldownMultiplier: 1.1 },
    { pulseCooldownMultiplier: .35, damageMultiplier: 1.15, moveMultiplier: .9 }
  ];

  const biomeHazards = [
    { name: 'ACID MIST', description: 'Corrosive fog drains health over time.', damagePerSecond: 1 },
    { name: 'SEARING HEAT', description: 'Extreme heat steadily burns the player.', damagePerSecond: 1.5 },
    { name: 'FLASH FREEZE', description: 'Freezing air slows movement and chips away at health.', damagePerSecond: 1.5 },
    { name: 'CHOKING ASH', description: 'Ash clouds damage the player over time.', damagePerSecond: 2 },
    { name: 'ARC LIGHTNING', description: 'Electrical storms periodically shock the player.', damagePerSecond: 1.5 },
    { name: 'ROOT SNARE', description: 'Living roots slow movement and cause minor damage.', damagePerSecond: 1.5 },
    { name: 'MIRAGE BURN', description: 'Reflected sunlight scorches the player.', damagePerSecond: 2 },
    { name: 'PERMAFROST', description: 'Biting cold slows the player and causes damage.', damagePerSecond: 1.5 },
    { name: 'BONE SPLINTERS', description: 'Jagged bone growths cut the player while moving.', damagePerSecond: 2 },
    { name: 'EMBER TIDE', description: 'Rising embers burn the player over time.', damagePerSecond: 2.5 },
    { name: 'BLACKROOT SPORES', description: 'Toxic spores weaken the player continuously.', damagePerSecond: 2 },
    { name: 'GRAVITY SURGE', description: 'Gravity waves slow movement and crush the player.', damagePerSecond: 2 },
    { name: 'THUNDERBOLTS', description: 'Citadel lightning strikes the player over time.', damagePerSecond: 2.5 },
    { name: 'BLOOD RAIN', description: 'Corrosive crimson rain damages the player.', damagePerSecond: 2 },
    { name: 'NULL COLD', description: 'Null energy freezes movement and drains health.', damagePerSecond: 2 },
    { name: 'WRAITH DRAIN', description: 'Phase-shifted spirits slowly drain vitality.', damagePerSecond: 2 },
    { name: 'DARKNESS', description: 'The lightless valley steadily saps health.', damagePerSecond: 1.5 },
    { name: 'STARFIRE', description: 'Falling stellar fire burns the player.', damagePerSecond: 3 },
    { name: 'NEBULA RADIATION', description: 'Cosmic radiation damages the player over time.', damagePerSecond: 2 },
    { name: 'PRESSURE CRUSH', description: 'Deep-space pressure steadily damages the player.', damagePerSecond: 2.5 },
    { name: 'VOID CORRUPTION', description: 'Reality tears drain health continuously.', damagePerSecond: 2.5 },
    { name: 'RADIOACTIVE FALLOUT', description: 'Radioactive fallout damages the player over time.', damagePerSecond: 3 },
    { name: 'STAR COLLAPSE', description: 'A dying star radiates lethal heat.', damagePerSecond: 3 },
    { name: 'ENDLESS VOID', description: 'The infinite dark steadily consumes health.', damagePerSecond: 3.5 }
  ];

  const hazardVisuals = ['acid-pool', 'fire-crater', 'ice-spikes', 'ash-vent', 'lightning-pylon', 'root-patch', 'glass-shards', 'frost-rift', 'bone-pile', 'ember-pool', 'spore-ring', 'gravity-well', 'storm-pylon', 'blood-pool', 'null-ice', 'wraith-rift', 'shadow-patch', 'starfire-crater', 'nebula-cloud', 'pressure-ring', 'void-rift', 'radioactive-cloud', 'star-core', 'dark-pool'];

  const sectorBiomeCache = new WeakMap();
  const beaconBiomeCache = new WeakMap();
  const dungeonBiomeCache = new WeakMap();
  let sanctuaryBiome;
  let voidBiome;
  const defaultEffects = {
    moveMultiplier: 1, damageMultiplier: 1, enemySpeedMultiplier: 1, fireCooldownMultiplier: 1,
    pulseCooldownMultiplier: 1, healthRegen: 0, salvageMultiplier: 1
  };

  sectorRegions.flat().forEach((biome, index) => {
    const hazard = biomeHazards[index];
    biome.effects = {
      ...defaultEffects, hazard: { ...hazard, visual: hazardVisuals[index], zoneDamagePerSecond: hazard.damagePerSecond },
      ...biomeEffectProfiles[index]
    };
    const [name, ability, effect] = enemyFamilies[index];
    biome.enemyFamily = { name, ability, effect };
  });

  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function randomizeBiomeData(seed) {
    const random = seededRandom(seed);
    const positives = [
      () => ({ healthRegen: 3 + random() * 3 }), () => ({ moveMultiplier: 1.15 + random() * .25 }),
      () => ({ fireCooldownMultiplier: .55 + random() * .2 }), () => ({ pulseCooldownMultiplier: .35 + random() * .2 }),
      () => ({ salvageMultiplier: 1.75 + random() * 1.25 }), () => ({ enemySpeedMultiplier: .55 + random() * .2 })
    ];
    const negatives = [
      () => ({ damageMultiplier: 1.05 + random() * .1 }), () => ({ enemySpeedMultiplier: 1.05 + random() * .1 }),
      () => ({ moveMultiplier: .88 + random() * .07 }), () => ({ fireCooldownMultiplier: 1.05 + random() * .1 }),
      () => ({ pulseCooldownMultiplier: 1.05 + random() * .1 })
    ];
    sectorRegions.flat().forEach((biome, index) => {
      const positive = positives[Math.floor(random() * positives.length)]();
      const firstNegative = negatives[Math.floor(random() * negatives.length)]();
      const secondNegative = negatives[Math.floor(random() * negatives.length)]();
      const sectorHazardMultiplier = .35 + Math.floor(index / 4) * .23;
      biome.effects = {
        ...defaultEffects,
        hazard: {
          ...biome.effects.hazard,
          damagePerSecond: biomeHazards[index].damagePerSecond * sectorHazardMultiplier,
          zoneDamagePerSecond: 3.5 + random() * 3 + (index % 2 === 0 ? 1 : 0)
        },
        ...firstNegative, ...secondNegative, ...positive
      };
    });
  }

  function getBiomeSector(distance) {
    const index = biomeBoundaries.findIndex(boundary => distance < boundary);
    return index === -1 ? sectorRegions.length - 1 : index;
  }

  function getSectorKey(sector) { return `sector-${sector}`; }

  function getVoidBiome() {
    return voidBiome ||= {
      name: 'THE VOID', color: '#0a4f44', dark: '#03040e', key: 'void', sector: sectorRegions.length + 1, animationKey: 'void',
      effects: { ...defaultEffects, moveMultiplier: .82, hazard: {
        name: 'NO HAZARD', description: 'The Void is silent and empty.', damagePerSecond: 0, visual: null, zoneDamagePerSecond: 0
      } }
    };
  }

  function dungeonBiomeForRoom(room) {
    const cached = dungeonBiomeCache.get(room);
    if (cached) return cached;
    const base = getVoidBiome();
    const biome = { ...base, name: room.name, key: 'continuity-dungeon',
      dark: '#111820', animationKey: 'dungeon', effects: { ...base.effects, moveMultiplier: 1 } };
    dungeonBiomeCache.set(room, biome);
    return biome;
  }

  function getRegionBiome(x, y) {
    const distance = Math.hypot(x, y);
    if (distance < beaconRegionRadius) return sanctuaryBiome ||= {
      name: 'BEACON SANCTUARY', color: '#f9c779', dark: '#172d2d', key: 'sanctuary', sector: 0, animationKey: 'sanctuary',
      effects: { ...defaultEffects, hazard: { name: 'NO HAZARD', description: 'The beacon protects you from environmental hazards.', damagePerSecond: 0 } }
    };
    if (distance > mapRadius) return getVoidBiome();
    const angle = (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2);
    const index = Math.floor(angle / (Math.PI / 2));
    const sector = getBiomeSector(distance);
    const source = sectorRegions[sector][index];
    let biome = sectorBiomeCache.get(source);
    if (!biome || biome.effects !== source.effects) {
      biome = { ...source, key: `sector-${sector}-${index}`, sectorKey: getSectorKey(sector), sector: sector + 1, animationKey: `biome-${index}` };
      sectorBiomeCache.set(source, biome);
    }
    return biome;
  }

  function getStationBiome(biome, beaconStation, finaleComplete) {
    const supportModules = beaconStation.modules.support || 0;
    const cached = beaconBiomeCache.get(beaconStation);
    if (cached && cached.biome === biome && cached.repaired === beaconStation.repaired
        && cached.supportModules === supportModules && cached.finaleComplete === finaleComplete) return cached.value;
    const value = !beaconStation.repaired
      ? { ...biome, name: 'RUINED BEACON STATION', color: '#f9c779', dark: '#241b19' }
      : {
        ...biome, name: 'BEACON STATION', color: '#f9c779', dark: '#17251f',
        key: `beacon-${beaconStation.id}`, animationKey: 'sanctuary',
        effects: {
          ...biome.effects, ...defaultEffects,
          fireCooldownMultiplier: 1 / (1 + supportModules * .1),
          healthRegen: 1.5 + supportModules * 3 + (finaleComplete ? 2 : 0),
          playerDamageMultiplier: 1 + supportModules * .1,
          hazard: {
            ...biome.effects.hazard, name: 'BEACON PROTECTION',
            description: 'This beacon station blocks the surrounding biome effects.',
            damagePerSecond: 0, zoneDamagePerSecond: 0
          }
        }
      };
    beaconBiomeCache.set(beaconStation, { biome, repaired: beaconStation.repaired, supportModules, finaleComplete, value });
    return value;
  }

  root.FTHBiomes = {
    mapRadius, beaconRegionRadius, biomeBoundaries, sectorRegions, biomeHazards, seededRandom,
    randomizeBiomeData, getBiomeSector, getSectorKey, dungeonBiomeForRoom,
    getRegionBiome, getStationBiome
  };
})(window);
