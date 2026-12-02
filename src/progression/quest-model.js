(function (root) {
  const questTemplates = [
    { id: 'supply-run', npcId: 'quartermaster', title: 'SUPPLY RUN', description: 'Collect frontier materials for the sanctuary vault.', type: 'collect', target: 'any', amount: 12, reward: { salvage: 18, resources: { fuel: 4 } } },
    { id: 'tested-steel', npcId: 'weaponsmith', title: 'TESTED STEEL', description: 'Defeat enemies to test the latest arsenal.', type: 'kill', target: 'any', amount: 12, reward: { salvage: 30, ammo: { pistolAmmo: 12 } } },
    { id: 'hold-the-line', npcId: 'armorer', title: 'HOLD THE LINE', description: 'Survive outside the sanctuary long enough to validate new armor.', type: 'survive', target: 'seconds', amount: 90, armorerRepReward: 25, reward: { salvage: 35, resources: { steel: 4 } } },
    { id: 'unknown-country', npcId: 'scout', title: 'UNKNOWN COUNTRY', description: 'Discover three new biome sectors.', type: 'explore', target: 'sectors', amount: 3, reward: { salvage: 25, relics: 1 } },
    { id: 'working-order', npcId: 'mechanic', prerequisite: 'supply-run', title: 'WORKING ORDER', description: 'Complete a construction or beacon repair project.', type: 'repair', target: 'any', amount: 1, reward: { salvage: 40, resources: { steel: 8 } } },
    { id: 'first-response', npcId: 'medic', title: 'FIRST RESPONSE', description: 'Use a medkit during an expedition.', type: 'heal', target: 'medkits', amount: 1, reward: { salvage: 20, medkits: 1 } },
    { id: 'lost-records', npcId: 'archivist', prerequisite: 'unknown-country', title: 'LOST RECORDS', description: 'Recover relics from the frontier.', type: 'relic', target: 'relics', amount: 2, reward: { salvage: 28, atlasCrystals: 1 } },
    { id: 'light-the-way', npcId: 'beaconEngineer', prerequisite: 'working-order', title: 'LIGHT THE WAY', description: 'Reach a beacon station and repair it.', type: 'repairBeacon', target: 'beacon', amount: 1, reward: { salvage: 50, atlasCrystals: 2 } }
  ];

  const bountyTemplates = [
    { id: 'bounty-horde', title: 'HORDE CLEARANCE', description: 'Defeat hostile entities in the current frontier.', type: 'kill', target: 'any', amount: 18, reward: { salvage: 28 } },
    { id: 'bounty-salvage', title: 'SALVAGE RECOVERY', description: 'Return with collected materials.', type: 'collect', target: 'any', amount: 16, reward: { salvage: 24 } },
    { id: 'bounty-expedition', title: 'DEEP EXPEDITION', description: 'Travel beyond the sanctuary perimeter.', type: 'travel', target: 'distance', amount: 3500, timeLimit: 300, reward: { salvage: 38, relics: 1 } }
  ];

  const counterKeys = {
    kill: 'kills', collect: 'collected', explore: 'sectors', survive: 'survived', travel: 'travel',
    relic: 'relics', heal: 'heals', repair: 'repairs', repairBeacon: 'beaconRepairs'
  };
  const counterNames = Object.values(counterKeys);

  function createQuestFromTemplate(template, index = 0, bounty = false) {
    const quest = {
      id: `${template.id}-${bounty ? 'bounty' : 'story'}-${index}`,
      templateId: template.id,
      kind: bounty ? 'bounty' : 'story',
      level: index,
      npcId: template.npcId || null,
      title: template.title,
      description: template.description,
      type: template.type,
      target: template.target,
      prerequisite: template.prerequisite || null,
      timeLimit: template.timeLimit || null,
      armorerRepReward: template.armorerRepReward || 0,
      amount: template.amount + (bounty ? index * 4 : 0),
      progress: 0,
      reward: bounty ? { ...template.reward, salvage: (template.reward.salvage || 0) + index * 10 } : template.reward,
      bounty,
      accepted: false,
      createdAt: Date.now()
    };
    return quest;
  }

  function createArmorerContract(level) {
    const template = questTemplates.find(quest => quest.npcId === 'armorer');
    return {
      ...createQuestFromTemplate(template, level),
      id: `${template.id}-armorer-${level}`,
      templateId: template.id,
      kind: 'armorer',
      level,
      armorerLevel: level,
      amount: template.amount + level * 30,
      armorerRepReward: template.armorerRepReward + level * 5,
      reward: { ...template.reward, salvage: template.reward.salvage + level * 10 }
    };
  }

  function normalizeSavedQuest(quest, collectionKind) {
    if (!quest || typeof quest !== 'object' || Array.isArray(quest) || typeof quest.id !== 'string' || !quest.id) return null;
    const template = [...questTemplates, ...bountyTemplates].find(candidate =>
      quest.templateId ? candidate.id === quest.templateId : quest.id.startsWith(`${candidate.id}-`));
    if (!template) return null;
    const isBountyTemplate = bountyTemplates.includes(template);
    const kind = quest.kind || (quest.npcId === 'armorer' ? 'armorer' : isBountyTemplate ? 'bounty' : 'story');
    if (!['story', 'bounty', 'armorer'].includes(kind)) return null;
    if ((kind === 'bounty') !== (isBountyTemplate || quest.bounty === true)) return null;
    if (!Number.isSafeInteger(quest.amount) || quest.amount <= 0) return null;
    if (!Number.isFinite(quest.progress) || quest.progress < 0) return null;
    if (quest.baseline !== undefined && (!Number.isFinite(quest.baseline) || quest.baseline < 0)) return null;
    if (quest.timeLimit !== null && quest.timeLimit !== undefined
        && (!Number.isFinite(quest.timeLimit) || quest.timeLimit <= 0)) return null;
    if (quest.remainingSeconds !== undefined
        && (!Number.isFinite(quest.remainingSeconds) || quest.remainingSeconds < 0)) return null;
    if (quest.level !== undefined && (!Number.isSafeInteger(quest.level) || quest.level < 0)) return null;
    const npcId = kind === 'bounty' ? null : template.npcId || quest.npcId || null;
    if (kind !== 'bounty' && npcId !== quest.npcId && quest.npcId !== undefined) return null;
    const plainReward = value => value && typeof value === 'object' && !Array.isArray(value)
      && Object.getPrototypeOf(value) === Object.prototype;
    if (quest.reward !== undefined && quest.reward !== null && !plainReward(quest.reward)) return null;
    const normalized = {
      ...quest,
      id: quest.id,
      templateId: template.id,
      kind,
      level: Number.isSafeInteger(quest.level) ? quest.level : 0,
      npcId,
      amount: quest.amount,
      progress: Math.min(quest.amount, quest.progress),
      reward: quest.reward && typeof quest.reward === 'object' ? quest.reward : template.reward,
      accepted: collectionKind === 'active' ? quest.accepted === true : false,
      bounty: kind === 'bounty'
    };
    if (collectionKind === 'active') {
      normalized.progress = Math.min(normalized.amount, normalized.progress);
    }
    if (normalized.timeLimit) normalized.remainingSeconds = Math.max(0, Number.isFinite(normalized.remainingSeconds)
      ? normalized.remainingSeconds
      : normalized.timeLimit);
    delete normalized.expiresAt;
    return normalized;
  }

  function normalizeQuestState(state, defaults) {
    if (!state || typeof state !== 'object' || Array.isArray(state)) throw new Error('Save has invalid quest state');
    const counters = { ...defaults.counters };
    counterNames.forEach(key => {
      const value = state.counters?.[key];
      if (value === undefined) return;
      if (!Number.isFinite(value) || value < 0) throw new Error('Save has invalid quest counters');
      counters[key] = value;
    });
    const normalizeCollection = (items, kind) => (Array.isArray(items) ? items : [])
      .map(quest => normalizeSavedQuest(quest, kind))
      .filter((quest, index, quests) => quest
        && quests.findIndex(candidate => candidate?.id === quest.id) === index);
    const completedTemplates = new Set((Array.isArray(state.completed) ? state.completed : [])
      .filter(id => typeof id === 'string')
      .map(id => {
        const template = [...questTemplates, ...bountyTemplates].find(candidate =>
          id === candidate.id || id.startsWith(`${candidate.id}-`));
        return template?.id;
      })
      .filter(Boolean));
    const armorerContractsCompleted = Number.isSafeInteger(state.armorerContractsCompleted) && state.armorerContractsCompleted >= 0
      ? state.armorerContractsCompleted
      : Array.isArray(state.completed)
        ? state.completed.filter(id => typeof id === 'string' && id.startsWith('hold-the-line-')).length
        : 0;
    const armorerContractTier = Number.isSafeInteger(state.armorerContractTier) && state.armorerContractTier >= 0
      ? state.armorerContractTier
      : armorerContractsCompleted;
    const active = normalizeCollection(state.active, 'active');
    const counterFloors = new Map();
    for (const quest of active) {
      if (quest.baseline !== undefined) continue;
      const counter = counterKeys[quest.type];
      if (counter) counterFloors.set(counter, Math.max(counterFloors.get(counter) || 0, quest.progress));
    }
    for (const [counter, requiredTotal] of counterFloors) {
      const previousTotal = counters[counter] || 0;
      if (requiredTotal <= previousTotal) continue;
      counters[counter] = requiredTotal;
      for (const quest of active) {
        if (counterKeys[quest.type] !== counter) continue;
        quest.baseline = quest.baseline === undefined
          ? requiredTotal - quest.progress
          : quest.baseline + requiredTotal - previousTotal;
      }
    }
    for (const quest of active) {
      quest.baseline ??= objectiveTotal(counters, quest) - Math.min(quest.amount, quest.progress);
    }
    return {
      active,
      completed: [...completedTemplates],
      available: normalizeCollection(state.available, 'available'),
      bounties: normalizeCollection(state.bounties, 'bounty'),
      armorerContractsCompleted,
      armorerContractTier,
      tickTimer: Number.isFinite(state.tickTimer) && state.tickTimer >= 0 ? state.tickTimer : 0,
      counters
    };
  }

  function populateQuestOffers(state) {
    questTemplates.forEach((template, index) => {
      if (template.npcId === 'armorer') return;
      if (state.completed.includes(template.id)
        || state.completed.some(id => typeof id === 'string' && id.startsWith(`${template.id}-`))) return;
      if (!state.available.some(quest => quest.templateId === template.id)) {
        state.available.push(createQuestFromTemplate(template, index));
      }
    });
    if (!state.available.some(quest => quest.npcId === 'armorer')
        && !state.active.some(quest => quest.npcId === 'armorer')) {
      state.available.push(createArmorerContract(state.armorerContractTier ?? state.armorerContractsCompleted));
    }
    bountyTemplates.forEach((template, index) => {
      if (!state.bounties.some(quest => quest.templateId === template.id)) {
        const active = state.active.find(quest => quest.templateId === template.id);
        state.bounties.push(active ? { ...active } : createQuestFromTemplate(template, index, true));
      }
    });
  }

  function freshQuestState() {
    return {
      active: [], completed: [], available: [], bounties: [], armorerContractsCompleted: 0, armorerContractTier: 0,
      tickTimer: 0, counters: Object.fromEntries(counterNames.map(name => [name, 0]))
    };
  }

  function objectiveTotal(counters, quest) {
    return counters[counterKeys[quest.type]] || 0;
  }

  function syncQuestProgress(state) {
    for (const quest of state.active) {
      quest.progress = Math.min(quest.amount, Math.max(0, objectiveTotal(state.counters, quest) - quest.baseline));
    }
  }

  function advanceQuestCounter(state, type, amount) {
    if (Object.hasOwn(counterKeys, type)) state.counters[counterKeys[type]] += amount;
    syncQuestProgress(state);
  }

  function advanceQuestTimers(state, dt) {
    for (const quest of state.active) {
      if (quest.timeLimit) quest.remainingSeconds = Math.max(0, quest.remainingSeconds - dt);
    }
    const expired = state.active.filter(quest => quest.timeLimit && quest.remainingSeconds <= 0);
    if (expired.length) state.active = state.active.filter(quest => !expired.includes(quest));
    return expired;
  }

  function acceptOfferedQuest(state, id) {
    const offered = [...state.available, ...state.bounties].find(candidate => candidate.id === id);
    if (!offered || state.active.some(candidate => candidate.id === id)) return null;
    if (offered.prerequisite && !state.completed.includes(offered.prerequisite)) return null;
    const quest = { ...offered, accepted: true, progress: 0, baseline: objectiveTotal(state.counters, offered) };
    if (quest.timeLimit) quest.remainingSeconds = quest.timeLimit;
    delete quest.expiresAt;
    state.active.push(quest);
    return quest;
  }

  function grantQuestReward(run, quest) {
    const reward = quest.reward || {};
    run.salvage += reward.salvage || 0;
    run.banked += reward.banked || 0;
    run.relics += reward.relics || 0;
    run.atlasCrystals += reward.atlasCrystals || 0;
    Object.entries(reward.resources || {}).forEach(([key, amount]) => { run.vault[key] = (run.vault[key] || 0) + amount; });
    Object.entries(reward.ammo || {}).forEach(([key, amount]) => { run.ammoReserve[key] = (run.ammoReserve[key] || 0) + amount; });
    if (reward.medkits) run.stationItems.medkit = Math.min(5, (run.stationItems.medkit || 0) + reward.medkits);
  }

  function turnInQuest(run, id) {
    const state = run.questState;
    const index = state.active.findIndex(quest => quest.id === id);
    if (index < 0) return null;
    const quest = state.active[index];
    if (quest.progress < quest.amount) return null;
    grantQuestReward(run, quest);
    if (quest.npcId === 'armorer') run.armorerRep += quest.armorerRepReward;
    state.active.splice(index, 1);
    state.completed.push(quest.templateId || quest.id);
    if (quest.kind === 'bounty' || quest.bounty) {
      const template = bountyTemplates.find(candidate => candidate.id === quest.templateId);
      const level = Math.min(9, (Number.isInteger(quest.level) ? quest.level : 0) + 1);
      state.bounties = state.bounties.filter(candidate => candidate.id !== id);
      if (template) state.bounties.push(createQuestFromTemplate(template, level, true));
    } else {
      state.available = state.available.filter(candidate => candidate.id !== id);
      if (quest.npcId === 'armorer') {
        state.armorerContractsCompleted++;
        state.armorerContractTier = (state.armorerContractTier ?? state.armorerContractsCompleted - 1) + 1;
        state.available.push(createArmorerContract(state.armorerContractTier));
      }
    }
    populateQuestOffers(state);
    return quest;
  }

  root.FTHQuestModel = {
    questTemplates, bountyTemplates, objectiveTotal, createQuestFromTemplate, createArmorerContract, normalizeSavedQuest,
    normalizeQuestState, freshQuestState, populateQuestOffers, syncQuestProgress, advanceQuestCounter,
    advanceQuestTimers, acceptOfferedQuest, grantQuestReward, turnInQuest
  };
})(window);
