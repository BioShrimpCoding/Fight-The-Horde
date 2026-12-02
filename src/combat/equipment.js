(function (root) {
  const resourceTypes = [
    { key: 'wood', name: 'WOOD', color: '#c88968', weight: 12 },
    { key: 'rawIron', name: 'RAW IRON', color: '#8b8584', weight: 12 },
    { key: 'iron', name: 'IRON', color: '#d7d0c8', weight: 10 },
    { key: 'steel', name: 'STEEL', color: '#9fd8e3', weight: 0 },
    { key: 'stone', name: 'STONE', color: '#b9b0a8', weight: 10 },
    { key: 'fiber', name: 'FIBER', color: '#8fc47e', weight: 12 },
    { key: 'crystal', name: 'CRYSTAL', color: '#d58ee0', weight: 7 },
    { key: 'fuel', name: 'FUEL', color: '#ff865c', weight: 9 }
  ];

  const weaponCatalog = {
    // Tier 0 (Starter)
    sidearm: { name: 'SIDEARM', ammo: 'pistolAmmo', magazine: 12, cooldown: 200, damage: 0.30, speed: 650, life: .7, pellets: 1, spread: .05, kind: 'gun' },

    // Tier 1 (Early Game)
    duelSidearm: { name: 'DUEL SIDEARM', ammo: 'pistolAmmo', magazine: 24, cooldown: 110, damage: 0.22, speed: 680, life: .7, pellets: 1, spread: .18, kind: 'gun', dualWield: true },
    smg: { name: 'SMG', ammo: 'smgAmmo', magazine: 32, cooldown: 55, damage: 0.16, speed: 700, life: .7, pellets: 1, spread: .12, kind: 'gun' },
    machete: { name: 'MACHETE', ammo: null, cooldown: 450, damage: 1.20, range: 85, meleeDuration: .28, meleeSweep: 1.9, meleeStyle: 'machete', kind: 'melee' },
    spear: { name: 'SPEAR', ammo: null, cooldown: 600, damage: 1.80, range: 145, meleeDuration: .32, meleeStyle: 'spear', kind: 'melee' },

    // Tier 2 (Mid Game)
    minigun: { name: 'MINIGUN', ammo: 'minigunAmmo', magazine: 100, cooldown: 50, damage: 0.1, speed: 750, life: .8, pellets: 1, spread: .38, kind: 'gun' },
    shotgun: { name: 'SHOTGUN', ammo: 'shells', magazine: 6, cooldown: 480, damage: 0.30, speed: 580, life: .45, pellets: 8, spread: .34, falloff: true, kind: 'gun' },
    burstRifle: { name: 'BURST RIFLE', ammo: 'rifleAmmo', magazine: 24, cooldown: 220, damage: 0.325, speed: 780, life: .8, pellets: 3, spread: .06, kind: 'gun' },
    flamethrower: { name: 'FLAMETHROWER', ammo: 'fuelCells', magazine: 160, cooldown: 40, damage: 0.02, speed: 450, life: 3.0, pellets: 3, spread: .3, bulletRadius: 6, deceleration: [25, 100], decelerationInterval: .125, vibrationAmplitude: 1.5, vibrationFrequency: 80, burnDuration: 2, burnDamage: .4, burnInterval: .2, kind: 'gun', pierce: true },
    sniper: { name: 'SNIPER', ammo: 'marksmanAmmo', magazine: 5, cooldown: 750, damage: 3.60, speed: 1200, life: 1, pellets: 1, spread: 0, kind: 'gun' },
    warHammer: { name: 'WAR HAMMER', ammo: null, cooldown: 850, damage: 4.20, range: 112, meleeDuration: .48, meleeSweep: 2.1, meleeStyle: 'warHammer', kind: 'melee' },

    // Tier 3 (Late Mid Game)
    laser: { name: 'LASER', ammo: 'cells', magazine: 20, cooldown: 100, damage: 0.65, speed: 1100, life: .55, pellets: 1, spread: 0.2, beam: true, kind: 'gun' },
    grenadeLauncher: { name: 'GRENADE LAUNCHER', ammo: 'grenades', magazine: 6, cooldown: 800, damage: 3.5, speed: 380, life: 1.4, pellets: 1, spread: 0, blast: 80, kind: 'gun'},
    pulseCarbine: { name: 'PULSE CARBINE', ammo: 'pulseCells', magazine: 55, cooldown: 70, damage: 1.20, speed: 380, life: 1.7, pellets: 1, spread: .22, pulseBlastRadius: 50, pulseKnockback: 400, kind: 'gun' },
    combatPistol: { name: 'COMBAT PISTOL', ammo: 'bulletClips', magazine: 17, cooldown: 200, damage: 1.25, speed: 100, life: 2.55, pellets: 1, spread: 0.2, beam: true, kind: 'gun' },

    // Tier 4 (Endgame)
    voidBatar: { name: 'VOID BATAR', ammo: 'voidChains', magazine: 200, cooldown: 30, damage: 0.45, speed: 400, life: 6, pellets: 1, spread: .15, voidBatarMotion: true, kind: 'gun' },
    laserBlade: { name: 'LASER BLADE', ammo: null, cooldown: 350, damage: 4.80, range: 115, meleeDuration: .36, meleeSweep: 2.5, meleeStyle: 'laserBlade', kind: 'melee' },
    magicGauntlet: { name: 'MAGIC GAUNTLET', ammo: 'magicGauntletAmmo', magazine: 14, cooldown: 100, damage: 1.30, speed: 440, life: .50, pellets: 1, spread: .50, kind: 'gun', oscillating: true, coneSize: .20 },
    railgun: { name: 'RAILGUN', ammo: 'slugs', magazine: 1, cooldown: 1200, damage: 18.00, speed: 1600, life: 1, pellets: 1, spread: 0, beam: true, kind: 'gun' },
    radBeam: { name: 'RAD BEAM', ammo: 'radCells', magazine: 8, range: 600, damage: 0.05, radiationDamage: .5, radiationTickInterval: .1, radiationDuration: 3, radiationSlowChance: .05, radiationSlowMultiplier: .85, kind: 'gun', continuousBeam: true },
    cosmosGauntlet: { name: 'COSMOS GAUNTLET', ammo: 'cosmosGauntletAmmo', magazine: 16, cooldown: 100, damage: 1.60, speed: 450, life: 0.8, pellets: 2, spread: .60, kind: 'gun', oscillating: true, coneSize: .25 }
  };

  const weaponModCatalog = {
    stabilizer: { name: 'STABILIZER', slot: 'handling', description: '25% less spread; 10% slower firing.' },
    quickLoader: { name: 'QUICK LOADER', slot: 'handling', description: '20% shorter empty-magazine recovery; 15% smaller magazine (rounded down).' },
    balancedGrip: { name: 'BALANCED GRIP', slot: 'handling', description: '15% shorter attack cooldown; 10% less damage.' },
    focusAssembly: { name: 'FOCUS ASSEMBLY', slot: 'handling', description: '20% more reach; 10% less direct damage.' },
    penetrator: { name: 'PENETRATOR', slot: 'specialization', description: 'Hit one additional enemy; 20% less damage.' },
    scatterChoke: { name: 'SCATTER CHOKE', slot: 'specialization', description: '30% narrower spread; two fewer pellets.' },
    concussivePayload: { name: 'CONCUSSIVE PAYLOAD', slot: 'specialization', description: '25% larger blast; 20% less damage.' },
    lingeringFlame: { name: 'LINGERING FLAME', slot: 'specialization', description: '50% longer burn; 20% less burn damage per tick.' },
    heavyEdge: { name: 'HEAVY EDGE', slot: 'specialization', description: '25% more damage; 20% longer attack cooldown.' },
    focusedDischarge: { name: 'FOCUSED DISCHARGE', slot: 'specialization', description: '20% more direct damage; 25% longer firing cooldown.' },
    sustainedExposure: { name: 'SUSTAINED EXPOSURE', slot: 'specialization', description: '25% longer radiation; 20% less direct beam damage.' },
    focusedOrbit: { name: 'FOCUSED ORBIT', slot: 'specialization', description: '25% tighter projectile cone; 15% shorter reach.' },
    shortChain: { name: 'SHORT CHAIN', slot: 'specialization', description: '20% faster firing; 30% shorter projectile lifetime.' }
  };

  const modResearch = {
    focusAssembly: { metric: 'encounters', target: 12, label: 'Encounter 12 enemy variants' },
    concussivePayload: { metric: 'events', target: 3, label: 'Complete 3 world events' },
    lingeringFlame: { metric: 'kills', target: 25, label: 'Record 25 player defeats in the journal' },
    focusedOrbit: { metric: 'encounters', target: 20, label: 'Encounter 20 enemy variants' }
  };

  // ==================== AMMO CRAFTING BATCHES ====================
  const ammoCatalog = {
    pistolAmmo: { name: 'PISTOL AMMO', amount: 12, cost: { rawIron: 2, fuel: 1 } },
    shells: { name: 'SHOTGUN SHELLS', amount: 16, cost: { rawIron: 3, fuel: 2 } },
    minigunAmmo: { name: 'MINIGUN BELT', amount: 1, cost: { steel: 4, fuel: 2 } },
    rifleAmmo: { name: 'RIFLE AMMO', amount: 15, cost: { iron: 3, fuel: 2 } },
    marksmanAmmo: { name: 'MARKSMAN ROUNDS', amount: 10, cost: { steel: 4, crystal: 1 } },
    smgAmmo: { name: 'SMG AMMO', amount: 10, cost: { rawIron: 3, fuel: 2 } },
    cells: { name: 'LASER CELLS', amount: 10, cost: { crystal: 3, steel: 1 } },
    grenades: { name: 'GRENADE CASINGS', amount: 8, cost: { iron: 2, fuel: 4 } },
    slugs: { name: 'RAIL SLUGS', amount: 8, cost: { steel: 4, crystal: 2 } },
    fuelCells: { name: 'FLAME FUEL', amount: 8, cost: { fuel: 8, rawIron: 2 } },
    pulseCells: { name: 'PULSE CELLS', amount: 10, cost: { crystal: 4, steel: 2 } },
    bulletClips: { name: 'BULLET CLIPS', amount: 5, cost: { steel: 3, fuel: 1} },
    voidChains: {name:`VOID CHAINS`, amount:4, cost: {steel:6 , fuel:4 , crystal:3 } },
    radCells: { name: 'RAD CELLS', amount: 8, cost: { crystal: 2, fuel: 2, steel: 2 } },
    magicGauntletAmmo: { name: 'MAGIC GAUNTLET CLIPS', amount: 14, cost: {} },
    cosmosGauntletAmmo: { name: 'COSMOS GAUNTLET CLIPS', amount: 12, cost: {} }
  };

  // ====================Weapons====================
  const weaponRecipes = {
    // Tier 1 (Early Game - Basic Resources)
    sidearm: { name: 'SIDEARM', time: 3, cost: { iron: 2, wood: 2 }, weapon: 'sidearm' },
    machete: { name: 'MACHETE', time: 4, cost: { rawIron: 4, wood: 3 }, weapon: 'machete' },
    spear: { name: 'SPEAR', time: 4, cost: { rawIron: 3, wood: 5 }, weapon: 'spear' },
    smg: { name: 'SMG', time: 5, cost: { iron: 5, fuel: 2 }, weapon: 'smg' },
    duelSidearm: { name: 'DUEL SIDEARM', time: 6, cost: { iron: 4, wood: 3, sidearm: 1 }, weapon: 'duelSidearm' },

    // Tier 2 (Mid Game - Refined Metals & Fuel)
      minigun: { name: 'MINIGUN', time: 12, cost: { steel: 12, fuel: 6 }, weapon: 'minigun' },
    shotgun: { name: 'SHOTGUN', time: 8, cost: { steel: 5, wood: 4 }, weapon: 'shotgun' },
    burstRifle: { name: 'BURST RIFLE', time: 8, cost: { steel: 6, iron: 4 }, weapon: 'burstRifle' },
    flamethrower: { name: 'FLAMETHROWER', time: 9, cost: { steel: 4, fuel: 8 }, weapon: 'flamethrower' },
    warHammer: { name: 'WAR HAMMER', time: 9, cost: { steel: 6, stone: 8 }, weapon: 'warHammer' },
    sniper: { name: 'SNIPER', time: 10, cost: { steel: 8, crystal: 2 }, weapon: 'sniper' },

    // Tier 3 (Late Mid Game - High Steel & Crystal Integration)
    laser: { name: 'LASER', time: 12, cost: { steel: 6, crystal: 6 }, weapon: 'laser' },
    grenadeLauncher: { name: 'GRENADE LAUNCHER', time: 13, cost: { steel: 8, fuel: 8 }, weapon: 'grenadeLauncher' },
    pulseCarbine: { name: 'PULSE CARBINE', time: 14, cost: { steel: 10, crystal: 5 }, weapon: 'pulseCarbine' },
    combatPistol: { name: 'COMBAT PISTOL', time: 10, cost: { steel: 6, crystal: 3, wood: 4 }, weapon: 'combatPistol' },
    laserBlade: { name: 'LASER BLADE', time: 12, cost: { steel: 8, crystal: 4, relic: 1 }, weapon: 'laserBlade' },

    // Tier 4 (Endgame / Exotic - Relics & Atlas Crystals)

    voidBatar: { name: 'VOID BATAR', time: 18 , cost: { steel: 18, crystal: 20, relic: 2, atlasCrystal: 1, minigun: 1}, weapon: 'voidBatar' }, //void batar is going to have a special crafting component dropped by void rift mini bosses
    magicGauntlet: { name: 'MAGIC GAUNTLET', time: 12, cost: { crystal: 12, steel: 6, relic: 1 }, weapon: 'magicGauntlet' },
    railgun: { name: 'RAILGUN', time: 12, cost: { steel: 16, crystal: 8, relic: 2 }, weapon: 'railgun' },
    radBeam: { name: 'RAD BEAM', time: 18, cost: { steel: 4, fuel: 4, crystal: 8, railgun: 1, atlasCrystal: 1, relic: 2 }, weapon: 'radBeam' },
    cosmosGauntlet: { name: 'COSMOS GAUNTLET', time: 18, cost: { crystal: 16, steel: 8, relic: 2, atlasCrystal: 1, magicGauntlet: 1 }, weapon: 'cosmosGauntlet' }
  };

  const armorCatalog = {
    scoutArmor: { name: 'SCOUT ARMOR', moveMultiplier: 1.12, description: '+12% movement speed' },
    reinforcedArmor: { name: 'REINFORCED ARMOR', contactDamageReduction: .15, description: '-15% contact damage' },
    hazardArmor: { name: 'HAZARD ARMOR', hazardDamageReduction: .35, statusDamageReduction: .35, description: '-35% hazard and status damage' },
    voidArmor: { name: 'VOID ARMOR', voidDamageReduction: .30, description: '-30% Void projectile damage' },
    hazmatSuit: { name: 'HAZMAT SUIT', hazardDamageReduction: .25, radioactiveHazardDamageReduction: 1, radioactiveBlindImmunity: true, description: '-25% hazard damage; immune to radiation damage and blinding' },
    continuityWeave: { name: 'CONTINUITY WEAVE', moveMultiplier: 1.08, voidDamageReduction: .35, contactDamageReduction: .18, description: '+8% speed, -35% Void projectile damage, -18% contact damage' }
  };

  const armorRecipes = {
    scoutArmor: { name: 'SCOUT ARMOR', time: 8, cost: { steelPlate: 2, fiber: 3 }, armor: 'scoutArmor' },
    reinforcedArmor: { name: 'REINFORCED ARMOR', time: 10, cost: { steelPlate: 4, stone: 3 }, armor: 'reinforcedArmor' },
    hazardArmor: { name: 'HAZARD ARMOR', time: 12, cost: { steelPlate: 6, fiber: 4, crystal: 2 }, armor: 'hazardArmor' },
    voidArmor: { name: 'VOID ARMOR', time: 18, cost: { steelPlate: 8, relic: 1, atlasCrystal: 1 }, armor: 'voidArmor' },
    hazmatSuit: { name: 'HAZMAT SUIT', time: 16, cost: { steelPlate: 8, fiber: 8, crystal: 6, atlasCrystal: 1 }, armor: 'hazmatSuit' },
    continuityWeave: { name: 'CONTINUITY WEAVE', time: 20, cost: { steelPlate: 10, fiber: 8, atlasCrystal: 2 }, armor: 'continuityWeave' }
  };

  const stationRecipes = {
    medkit: { name: 'MEDKIT',
    time: 4, cost: { fiber: 4, crystal: 2 },
    output: { medkit: 1 } },
    steelPlate: { name: 'STEEL PLATE', time: 7, cost: { steel: 5, stone: 2 },
    output: { steelPlate: 1 } },
    smeltIron: { name: 'SMELTED IRON', time: 6, cost: { rawIron: 3, fuel: 10 },
    output: { iron: 3 } },
    makeSteel: { name: 'STEEL', time: 8, cost: { iron: 2, stone: 3, fuel: 10 },
    output: { steel: 2 } },
    refineFuel: { name: 'REFINED FUEL', time: 5, cost: { wood: 2, fiber: 2, fuel: 3 },
    output: { fuel: 12 } }, ...weaponRecipes, ...armorRecipes, ...Object.fromEntries(Object.entries(ammoCatalog).map(([key, ammo]) => [`ammo_${key}`, { name: ammo.name, time: 3, cost: ammo.cost, ammo: key, amount: ammo.amount }])) };

  const blueprintTierCosts = {
    sidearm: 0, machete: 0, spear: 0, smg: 10, duelSidearm: 15,
    shotgun: 25, burstRifle: 30, flamethrower: 35, warHammer: 40, sniper: 45,
    laser: 55, grenadeLauncher: 60, pulseCarbine: 65, combatPistol: 70, laserBlade: 75,
    magicGauntlet: 90, minigun: 95, railgun: 110, voidBatar: 130, radBeam: 150, cosmosGauntlet: 170,
    scoutArmor: 10, reinforcedArmor: 25, hazardArmor: 50, voidArmor: 90, hazmatSuit: 120
  };

  function weaponAcceptsMod(weaponId, modId) {
    const weapon = weaponCatalog[weaponId];
    if (!weapon || !Object.hasOwn(weaponModCatalog, modId)) return false;
    const conventional = ['sidearm', 'duelSidearm', 'smg', 'minigun', 'shotgun', 'burstRifle', 'sniper', 'grenadeLauncher', 'railgun'];
    switch (modId) {
      case 'stabilizer': return weapon.spread > 0 && !weapon.beam && !weapon.continuousBeam;
      case 'quickLoader': return conventional.includes(weaponId) && weapon.magazine > 1;
      case 'balancedGrip': case 'heavyEdge': return weapon.kind === 'melee';
      case 'focusAssembly': return ['laser', 'combatPistol', 'pulseCarbine', 'railgun', 'voidBatar', 'radBeam', 'magicGauntlet', 'cosmosGauntlet'].includes(weaponId);
      case 'penetrator': return conventional.includes(weaponId) && weapon.pellets === 1 && !weapon.beam && !weapon.blast;
      case 'scatterChoke': return weaponId === 'shotgun';
      case 'concussivePayload': return ['grenadeLauncher', 'pulseCarbine'].includes(weaponId);
      case 'lingeringFlame': return weaponId === 'flamethrower';
      case 'focusedDischarge': return ['laser', 'combatPistol', 'railgun'].includes(weaponId);
      case 'sustainedExposure': return weaponId === 'radBeam';
      case 'focusedOrbit': return ['magicGauntlet', 'cosmosGauntlet'].includes(weaponId);
      case 'shortChain': return weaponId === 'voidBatar';
      default: return false;
    }
  }

  function computeWeaponStats(weaponId, mods) {
    const weapon = { ...weaponCatalog[weaponId] };
    for (const id of [mods?.handling, mods?.specialization]) {
      switch (id) {
        case 'stabilizer': weapon.spread *= .75; weapon.cooldown /= .9; break;
        case 'quickLoader': weapon.magazine = Math.max(1, Math.floor(weapon.magazine * .85)); weapon.emptyReloadMultiplier = .8; break;
        case 'balancedGrip': weapon.cooldown *= .85; weapon.damage *= .9; break;
        case 'focusAssembly':
          if (weapon.continuousBeam) weapon.range *= 1.2;
          else weapon.speed *= 1.2;
          if (weapon.voidBatarMotion) weapon.voidBatarAccelerationMultiplier = 1.2;
          weapon.damage *= .9;
          break;
        case 'penetrator': weapon.pierceHits = 2; weapon.damage *= .8; break;
        case 'scatterChoke': weapon.spread *= .7; weapon.pellets -= 2; break;
        case 'concussivePayload':
          if (weapon.blast) weapon.blast *= 1.25;
          if (weapon.pulseBlastRadius) weapon.pulseBlastRadius *= 1.25;
          weapon.damage *= .8;
          break;
        case 'lingeringFlame': weapon.burnDuration *= 1.5; weapon.burnDamage *= .8; break;
        case 'heavyEdge': weapon.damage *= 1.25; weapon.cooldown *= 1.2; break;
        case 'focusedDischarge': weapon.damage *= 1.2; weapon.cooldown *= 1.25; break;
        case 'sustainedExposure': weapon.radiationDuration *= 1.25; weapon.damage *= .8; break;
        case 'focusedOrbit': weapon.spread *= .75; weapon.coneSize *= .75; weapon.life *= .85; break;
        case 'shortChain': weapon.cooldown /= 1.2; weapon.life *= .7; break;
      }
    }
    return weapon;
  }

  function freshWeaponMods() { return { version: 1, weapons: {}, looseAmmo: {} }; }

  function weaponModCost(weaponId, modId) {
    if (weaponModCatalog[modId].slot === 'handling') return { steel: 4, crystal: 2 };
    return weaponRecipes[weaponId].cost.relic ? { steel: 12, crystal: 8, relic: 1 } : { steel: 8, crystal: 4 };
  }

  function getHazardDamageReduction(armor, hazard, biomeKey) {
    if (armor.radioactiveHazardDamageReduction && (biomeKey === 'sector-5-1'
        || hazard?.name === 'RADIOACTIVE FALLOUT' || hazard?.name === 'NEBULA RADIATION')) {
      return armor.radioactiveHazardDamageReduction;
    }
    return armor.hazardDamageReduction || 0;
  }

  function requiresBlueprint(recipeKey) {
    return Boolean(weaponRecipes[recipeKey] || armorRecipes[recipeKey]);
  }

  function getBlueprintRepCost(recipeKey) {
    return blueprintTierCosts[recipeKey] ?? 0;
  }

  function getBlueprintSalvageCost(recipeKey) {
    return 10 + Math.ceil(getBlueprintRepCost(recipeKey) * 1.5 / 5) * 5;
  }

  function getBlueprintRequirementLabel(recipeKey) {
    if (recipeKey === 'continuityWeave') return 'BLUEPRINT REQUIRED // DEFEAT THE FOREMAN';
    return recipeKey === 'radBeam'
      ? 'BLUEPRINT REQUIRED // RADIOACTIVE MINI-BOSS DROP (35%)'
      : `BLUEPRINT REQUIRED // ARMORER: ${getBlueprintRepCost(recipeKey)} REP + ${getBlueprintSalvageCost(recipeKey)} SALVAGE`;
  }

  function getBlueprintName(recipeKey) {
    return stationRecipes[recipeKey]?.name || recipeKey.toUpperCase();
  }

  root.FTHEquipment = {
    resourceTypes, weaponCatalog, weaponModCatalog, modResearch, ammoCatalog, weaponRecipes,
    armorCatalog, armorRecipes, stationRecipes, weaponAcceptsMod, computeWeaponStats,
    freshWeaponMods, weaponModCost, getHazardDamageReduction, requiresBlueprint, getBlueprintRepCost,
    getBlueprintSalvageCost, getBlueprintRequirementLabel, getBlueprintName
  };
})(window);
