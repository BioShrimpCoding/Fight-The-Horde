(function (root) {
  const campaignChapters = ['A Light in the Dark', 'The Broken Chorus', 'Beyond the Beacons', 'The Last Signal'];

  const campaignMissions = [
    { id: 'provisions', chapter: 0, npcId: 'quartermaster', title: 'Packing for the Frontier', type: 'count', counter: 'collected', amount: 12, legacy: 'supply-run',
      brief: 'The old beacon network has gone quiet. Bring in enough frontier materials to put a survey team in the field.',
      objective: 'Collect 12 frontier materials.', debrief: 'That buys us a survey. The Scout has a route ready.', reward: { salvage: 18, resources: { fuel: 4 } } },
    { id: 'survey', chapter: 0, npcId: 'scout', title: 'A Route Through the Fog', type: 'survey', legacy: 'unknown-country',
      brief: 'Before we cross the outer ring, mark three biome regions. If you have already charted them, your map will do.',
      objective: 'Chart three biome regions.', debrief: 'Your map matches an old survey. An archive cache is still out there.', reward: { salvage: 20 } },
    { id: 'field-archive', chapter: 0, npcId: 'archivist', title: 'The Field Archive', type: 'sites', legacy: 'lost-records',
      sites: [{ x: 2350, y: 1450, label: 'Buried field archive' }],
      brief: 'Bring me the maintenance log from the buried field archive. That is where they kept the beacon diagrams.',
      objective: 'Recover the maintenance log at the marked archive.', debrief: 'This log calls the beacons a listening array. The Mechanic can use these diagrams to make a field kit.', reward: { salvage: 22, relics: 1 } },
    { id: 'field-kit', chapter: 1, npcId: 'mechanic', title: 'A Kit for the Outer Ring', type: 'count', counter: 'repairs', amount: 1, legacy: 'working-order',
      brief: 'Show me you can put a workshop together before I send you to the outer ring. Craft or place a station, or finish a beacon repair.',
      objective: 'Complete one construction or beacon repair project.', debrief: 'The Engineer has a restoration kit ready. It will cover one beacon, not the whole ring.', reward: { salvage: 25, resources: { steel: 8 } } },
    { id: 'first-light', chapter: 1, npcId: 'beaconEngineer', title: 'First Light', type: 'beacon', legacy: 'light-the-way',
      brief: 'Take this kit to the marked beacon. It covers the full repair. If you already have a working beacon, we can use that one.',
      objective: 'Use the kit at the marked beacon or report an already repaired beacon.', debrief: 'The beacon is answering. That voice is not a rescue call. It is the same sentence, repeated every eleven seconds.', reward: { salvage: 40, atlasCrystals: 2 } },
    { id: 'triangulation', chapter: 1, npcId: 'scout', title: 'The Broken Chorus', type: 'sites',
      sites: [{ x: 3500, y: 2750, label: 'Survey mast Alpha', scan: 4 }, { x: 3900, y: 5100, label: 'Survey mast Bravo', scan: 5 }, { x: 6900, y: 4250, label: 'Survey mast Charlie', scan: 6 }],
      brief: 'Your restored beacon picked up a voice repeating the same sentence. Read the old survey masts in order and I can find its bearing.',
      objective: 'Tune three survey masts. Stay close until each scan locks.', debrief: 'All three bearings point past the outer ring. Every time we tune a mast, the Horde turns toward it.', reward: { salvage: 55, ammo: { pistolAmmo: 4 } } },
    { id: 'beacon-siege', chapter: 2, npcId: 'beaconEngineer', title: 'Hold the Frequency', type: 'defense', waves: [3, 5, 6],
      brief: 'The beacon can hold a clean channel if we keep it transmitting. Stay in range and clear the three waves drawn to the test.',
      objective: 'Start the beacon test and clear three waves without leaving its perimeter.', debrief: 'The test held. We pulled a location from the signal, but the repeater that could reach it is missing.', reward: { salvage: 65, medkits: 2 } },
    { id: 'repeater', chapter: 2, npcId: 'mechanic', title: 'The Missing Repeater', type: 'sites',
      sites: [{ x: 9450, y: 3850, label: 'Wrecked maintenance convoy' }],
      brief: 'The convoy carrying the spare repeater never made it home. Its last position is on your map.',
      objective: 'Recover the repeater core from the convoy wreck.', debrief: 'It still has power. The factory tags say this was built to send instructions, not just listen.', reward: { salvage: 42, resources: { crystal: 8 } } },
    { id: 'uplink', chapter: 2, npcId: 'beaconEngineer', title: 'Build the Uplink', type: 'sites', beaconSite: { label: 'Beacon repeater socket', scan: 6 },
      brief: 'Seat the core at the beacon and let it handshake. Once the uplink is stable, we can follow it to the source.',
      objective: 'Install and calibrate the repeater at your beacon.', debrief: 'The signal leads to a facility called the Continuity Relay. Its access channel just opened.', reward: { salvage: 50, atlasCrystals: 1 } },
    { id: 'expedition', chapter: 3, npcId: 'scout', title: 'The Outer Expedition', type: 'sites',
      sites: [{ x: 10050, y: 8050, label: 'Expedition waystation' }, { x: 11250, y: 8800, label: 'Continuity access terminal', scan: 6 }],
      brief: 'Follow the uplink past the outer ring. Check the waystation first; it has the terminal access code.',
      objective: 'Find the access code and download the relay credentials.', debrief: 'The credentials are good. The Engineer can use them to cut the facility off from the ring.', reward: { salvage: 55, medkits: 2 } },
    { id: 'continuity', chapter: 3, npcId: 'beaconEngineer', title: 'Cut the Loop', type: 'defense', waves: [4, 6, 8],
      sites: [{ x: 11650, y: 9450, label: 'The Continuity Relay' }],
      brief: 'Use the terminal to start the shutdown. The relay will call everything it can while we replace its control signal.',
      objective: 'Start the shutdown and clear three waves at the Continuity Relay.', debrief: 'The loop is broken. The beacons are back under Sanctuary control. Take the recovered recording to the Archivist.', reward: { salvage: 100, atlasCrystals: 3 } },
    { id: 'record', chapter: 3, npcId: 'archivist', title: 'What the Signal Woke', type: 'talk',
      brief: 'The recording is intact. We finally know what the old world was trying to preserve.',
      objective: 'Hear the recovered recording and close out the expedition.',
      debrief: 'The Continuity project made the first Horde as a self-repairing workforce. When its operators stopped answering, the relay kept broadcasting the last order: rebuild, even if it meant turning the living into raw material. We stopped that order. The Horde is still out there, but now it has no one directing it.',
      reward: { banked: 150, atlasCrystals: 5 } }
  ];

  const campaignDefenseRadius = 290;

  const campaignFinaleId = 'continuity';

  function migrateCampaign(run) {
    const { completed, counters } = run.questState;
    const beacon = run.beaconStations.find(station => station.repaired);
    run.campaign.beaconId = beacon?.id ?? null;
    run.campaign.completed = campaignMissions.filter(mission => {
      // A repaired station is required for subsequent missions even on very old saves.
      if (mission.type === 'beacon') return Boolean(beacon);
      if (mission.type === 'survey' && campaignSurveyCount(run) >= 3) return true;
      if (mission.id === 'field-kit' && run.placedStations.length > 0) return true;
      if (mission.type === 'count' && counters[mission.counter] >= mission.amount) return true;
      return mission.legacy && completed.some(id => id === mission.legacy
        || (typeof id === 'string' && id.startsWith(`${mission.legacy}-story-`)));
    }).map(mission => mission.id);
  }

  function validateCampaign(run) {
    const { completed, active, beaconId } = run.campaign;
    const knownIds = new Set(campaignMissions.map(mission => mission.id));
    if (!Array.isArray(completed) || completed.some(id => !knownIds.has(id)) || new Set(completed).size !== completed.length
        || (beaconId !== null && !run.beaconStations.some(station => station.id === beaconId))) {
      throw new Error('Save has invalid campaign milestones');
    }
    if (active === null) return;
    const mission = campaignMissions.find(entry => !completed.includes(entry.id));
    if (!active || active.id !== mission?.id || !Number.isFinite(active.baseline)
        || !Number.isInteger(active.site) || active.site < 0 || active.site > (mission.sites?.length ?? 1)
        || !Number.isInteger(active.wave) || active.wave < 0 || active.wave > (mission.waves?.length ?? 0)
        || !Number.isFinite(active.scan) || active.scan < 0 || !Number.isFinite(active.delay) || active.delay < 0
        || typeof active.defending !== 'boolean' || typeof active.waveStarted !== 'boolean'
        || (active.scan > 0 && (mission.type !== 'sites' || active.site >= (mission.sites?.length ?? 1)))
        || (active.defending && (mission.type !== 'defense' || active.wave === mission.waves.length))) {
      throw new Error('Save has invalid active campaign progress');
    }
  }

  function campaignSurveyCount(run) {
    return [...run.discovered].filter(key => /^sector-[0-5]-[0-3]$/.test(key)).length;
  }

  function currentCampaignMission(run) {
    return campaignMissions.find(mission => !run.campaign.completed.includes(mission.id));
  }

  function campaignBeacon(run, mission) {
    const stations = run.beaconStations;
    const assigned = stations.find(station => station.id === run.campaign.beaconId);
    const repaired = stations.find(station => station.repaired);
    return assigned?.repaired ? assigned : repaired || (mission?.type === 'beacon' ? assigned || stations[0] : null);
  }

  function campaignReady(run, mission) {
    const active = run.campaign.active;
    if (!mission || active?.id !== mission.id) return false;
    if (mission.type === 'count') return run.questState.counters[mission.counter] - active.baseline >= mission.amount;
    if (mission.type === 'survey') return campaignSurveyCount(run) >= 3;
    if (mission.type === 'beacon') return Boolean(campaignBeacon(run, mission)?.repaired);
    if (mission.type === 'sites') return active.site >= (mission.sites?.length ?? 1);
    if (mission.type === 'defense') return active.wave >= mission.waves.length;
    return mission.type === 'talk';
  }

  function campaignFieldTarget(run, mission = currentCampaignMission(run)) {
    const active = run.campaign.active;
    if (!mission || active?.id !== mission.id || campaignReady(run, mission)) return null;
    if (mission.sites) return mission.sites[active.site];
    if (mission.type === 'beacon' || mission.type === 'defense' || mission.beaconSite) {
      const station = campaignBeacon(run, mission);
      if (!station) return null;
      return { x: station.x, y: station.y, radius: 32, ...(mission.beaconSite || { label: mission.type === 'defense' ? 'Beacon defense console' : 'Beacon repair console' }) };
    }
    return null;
  }

  root.FTHCampaign = {
    campaignChapters, campaignMissions, campaignDefenseRadius, campaignFinaleId, migrateCampaign,
    validateCampaign, campaignSurveyCount, currentCampaignMission, campaignBeacon,
    campaignReady, campaignFieldTarget
  };
})(window);
