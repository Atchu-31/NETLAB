(() => {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const stageElement = document.querySelector('.game-stage');
  const ui = Object.fromEntries([
    'gameHud', 'objectiveText', 'objectiveSub', 'interactionPrompt', 'sceneCaption',
    'menuScreen', 'chapterSelectScreen', 'extraBriefScreen', 'introScreen', 'devicePanel', 'deviceTitle', 'deviceEyebrow',
    'deviceData', 'deviceNote', 'deviceEvidenceStatus', 'casePanel', 'candidateRecords',
    'caseFeedback', 'caseStatus', 'inventoryPanel', 'evidenceList', 'inventoryCount',
    'novaPanel', 'novaMessage', 'pauseScreen',
    'successScreen', 'toast'
  ].map((id) => [id, document.getElementById(id)]));

  const WORLD = { width: 3120, height: 560, floor: 472 };
  const PLAYER_WIDTH = 28;
  const PLAYER_HEIGHT = 48;
  const GRAVITY = 1750;
  const MOVE_SPEED = 245;
  const JUMP_SPEED = 650;
  const platforms = [
    { x: 0, y: WORLD.floor, width: WORLD.width, height: 100 },
    { x: 640, y: 385, width: 150, height: 16 },
    { x: 1160, y: 360, width: 170, height: 16 },
    { x: 1830, y: 388, width: 160, height: 16 },
    { x: 2310, y: 360, width: 160, height: 16 },
    { x: 2780, y: 390, width: 140, height: 16 }
  ];
  let devices = [];

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomMac() {
    const bytes = Array.from({ length: 6 }, () => randomInt(0, 255).toString(16).padStart(2, '0'));
    return bytes.join(':').toUpperCase();
  }

  function uniqueRandomIPv4(base, count, exclude = []) {
    const results = [];
    const used = new Set(exclude);
    while (results.length < count) {
      const value = randomInt(10, 254);
      const ip = `${base}.${value}`;
      if (used.has(ip)) continue;
      used.add(ip);
      results.push(ip);
    }
    return results;
  }

  function buildChapterOneScenario() {
    const targetIp = `${'192.168.1'}.${randomInt(20, 254)}`;
    const candidateDeviceIds = ['pcB', 'pcC', 'pcD'];
    const correctDeviceId = candidateDeviceIds[randomInt(0, candidateDeviceIds.length - 1)];
    const otherIpPool = uniqueRandomIPv4('192.168.1', 3, [targetIp]);
    const macPool = Array.from({ length: 4 }, () => randomMac());
    const uniqueMacs = Array.from(new Set(macPool));
    while (uniqueMacs.length < 4) uniqueMacs.push(randomMac());
    const assigned = [
      { id: 'pcA', name: 'PC-A', x: 420, ip: '192.168.1.10', mac: uniqueMacs[0], kind: 'source' },
      { id: 'pcC', name: 'PC-C', x: 1320, ip: correctDeviceId === 'pcC' ? targetIp : otherIpPool[0], mac: uniqueMacs[1], kind: 'candidate' },
      { id: 'pcD', name: 'PC-D', x: 2050, ip: correctDeviceId === 'pcD' ? targetIp : otherIpPool[1], mac: uniqueMacs[2], kind: 'candidate' },
      { id: 'pcB', name: 'PC-B', x: 2730, ip: correctDeviceId === 'pcB' ? targetIp : otherIpPool[2], mac: uniqueMacs[3], kind: 'candidate' }
    ];
    const correctDevice = assigned.find((device) => device.id === correctDeviceId);
    const targetMac = correctDevice.mac;
    return {
      targetIp,
      targetMac,
      correctDeviceId,
      devices: assigned
    };
  }
  const collectibles = [
    { id: 'clueIp', x: 750, y: WORLD.floor - 18, type: 'clue', title: 'Addressing note', description: 'An IP address identifies a device interface logically on an IP network.' },
    { id: 'clueFrame', x: 1640, y: WORLD.floor - 18, type: 'clue', title: 'Frame checklist', description: 'An Ethernet frame needs a destination MAC for delivery on the local link.' },
    { id: 'clueArp', x: 2370, y: WORLD.floor - 18, type: 'clue', title: 'Protocol fragment', description: 'ARP resolves an IPv4 address to a MAC address on the local network.' }
  ];
  const wingDoor = { x: 950, width: 48, top: 300 };
  const keys = new Set();
  const state = {
    mode: 'menu', started: false, player: { x: 115, y: WORLD.floor - PLAYER_HEIGHT, vx: 0, vy: 0, grounded: true, facing: 1, frame: 0 },
    cameraX: 0, lastTime: 0, dpr: 1, width: 0, height: 0, elapsed: 0,
    inspected: new Set(), foundClues: new Set(), caseSolved: false, activeTarget: null,
    toastTimer: 0, novaTimer: 0, interactionLock: false, doorOpenProgress: 0,
    caseTargetIp: '192.168.1.20', caseCorrectDeviceId: 'pcB', caseCorrectMac: 'BB:BB:BB:BB:BB:20', sessionId: null
  };

  function resizeCanvas() {
    const rect = stageElement.getBoundingClientRect();
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = rect.width;
    state.height = rect.height;
    canvas.width = Math.round(rect.width * state.dpr);
    canvas.height = Math.round(rect.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function showPanel(name) {
    state.mode = name;
    state.activeTarget = null;
    ui.interactionPrompt.hidden = true;
    keys.clear();
    if (name === 'device') renderDevicePanel();
    if (name === 'case') renderCaseBoard();
    if (name === 'inventory') renderInventory();
    renderUI();
  }

  function closePanel() {
    if (state.mode === 'device' || state.mode === 'case' || state.mode === 'inventory') {
      state.mode = 'playing';
      state.interactionLock = true;
      window.setTimeout(() => { state.interactionLock = false; }, 120);
      renderUI();
    } else if (state.mode === 'nova') {
      state.mode = 'playing';
      renderUI();
    }
  }

  function renderUI() {
    ui.menuScreen.hidden = state.mode !== 'menu';
    ui.chapterSelectScreen.hidden = state.mode !== 'chapter-select';
    ui.extraBriefScreen.hidden = state.mode !== 'extra-brief';
    ui.introScreen.hidden = state.mode !== 'intro';
    ui.devicePanel.hidden = state.mode !== 'device';
    ui.casePanel.hidden = state.mode !== 'case';
    ui.inventoryPanel.hidden = state.mode !== 'inventory';
    ui.novaPanel.hidden = state.mode !== 'nova';
    ui.pauseScreen.hidden = state.mode !== 'paused';
    ui.successScreen.hidden = state.mode !== 'success';
    ui.gameHud.hidden = !state.started || ['menu', 'intro', 'success'].includes(state.mode);
    ui.sceneCaption.hidden = !state.started || ['menu', 'intro', 'success'].includes(state.mode);
    if (state.started) updateObjective();
    updatePrompt();
  }

  function updateObjective() {
    if (!state.inspected.has('pcA')) {
      ui.objectiveText.textContent = 'Investigate PC-A';
      ui.objectiveSub.textContent = 'Find the workstation with the amber status light.';
    } else if (devices.some((device) => device.kind === 'candidate' && !state.inspected.has(device.id))) {
      ui.objectiveText.textContent = `Inspect destination devices (${devices.filter((device) => device.kind === 'candidate' && state.inspected.has(device.id)).length}/3)`;
      ui.objectiveSub.textContent = 'Explore the office and collect each device record.';
    } else if (!state.caseSolved) {
      ui.objectiveText.textContent = 'Compare the evidence';
      ui.objectiveSub.textContent = 'Use the case board to match PC-A’s destination IP.';
    } else {
      ui.objectiveText.textContent = 'Communication restored';
      ui.objectiveSub.textContent = 'PC-A’s ARP cache now has the destination mapping.';
    }
  }

  function closestTarget() {
    const playerCenter = state.player.x + PLAYER_WIDTH / 2;
    let best = null;
    let bestDistance = Infinity;
    for (const device of devices) {
      const distance = Math.abs(playerCenter - device.x);
      if (distance < 76 && distance < bestDistance) {
        best = { type: 'device', ref: device, distance };
        bestDistance = distance;
      }
    }
    if (!state.inspected.has('pcA')) {
      const doorDistance = Math.abs(playerCenter - (wingDoor.x + wingDoor.width / 2));
      if (doorDistance < 76 && doorDistance < bestDistance) {
        best = { type: 'door', ref: null, distance: doorDistance };
        bestDistance = doorDistance;
      }
    }
    const boardDistance = Math.abs(playerCenter - 2490);
    if (boardDistance < 78 && boardDistance < bestDistance) {
      best = { type: 'board', ref: null, distance: boardDistance };
      bestDistance = boardDistance;
    }
    for (const clue of collectibles) {
      if (state.foundClues.has(clue.id)) continue;
      const distance = Math.abs(playerCenter - clue.x);
      if (distance < 50 && distance < bestDistance) {
        best = { type: 'clue', ref: clue, distance };
        bestDistance = distance;
      }
    }
    return best;
  }

  function updatePrompt() {
    if (state.mode !== 'playing') {
      ui.interactionPrompt.hidden = true;
      return;
    }
    const target = closestTarget();
    state.activeTarget = target;
    if (!target) {
      ui.interactionPrompt.hidden = true;
      return;
    }
    ui.interactionPrompt.hidden = false;
    const label = ui.interactionPrompt.querySelector('span');
    label.textContent = target.type === 'board' ? 'REVIEW CASE BOARD' : target.type === 'clue' ? 'COLLECT EVIDENCE' : target.type === 'door' ? 'CHECK EAST WING ACCESS' : `INSPECT ${target.ref.name}`;
  }

  function renderDevicePanel() {
    const device = state.activeDevice;
    if (!device) return;
    ui.deviceTitle.textContent = device.name;
    ui.deviceEyebrow.textContent = device.kind === 'source' ? 'NEXUS ENDPOINT · SOURCE WORKSTATION' : 'NEXUS ENDPOINT · DEVICE INSPECTION';
    const rows = device.kind === 'source'
      ? [['DEVICE NAME', device.name], ['IP ADDRESS', device.ip], ['MAC ADDRESS', device.mac], ['DESTINATION IP', state.caseTargetIp], ['DESTINATION MAC', 'UNKNOWN']]
      : [['DEVICE NAME', device.name], ['IP ADDRESS', device.ip], ['MAC ADDRESS', device.mac], ['NETWORK', '192.168.1.0 / 24']];
    ui.deviceData.innerHTML = rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
    ui.deviceNote.textContent = device.kind === 'source'
      ? `PC-A knows the destination IP but has no destination MAC. An Ethernet frame needs that link-layer address before it can be sent.`
      : 'Record the IP and MAC together. Compare the IP against PC-A’s destination before deciding this device is the match.';
    ui.deviceEvidenceStatus.textContent = 'DEVICE RECORD SAVED TO NOTEBOOK';
  }

  function renderCaseBoard() {
    const candidates = devices.filter((device) => device.kind === 'candidate');
    ui.candidateRecords.innerHTML = candidates.map((device) => {
      const inspected = state.inspected.has(device.id);
      return `<article class="candidate-card" data-candidate="${device.id}"><strong>${device.name}</strong><code>${inspected ? device.ip : 'NOT INSPECTED'}</code><button type="button" data-compare="${device.id}" ${inspected ? '' : 'disabled'}>${inspected ? 'PIN RECORD' : 'LOCKED'}</button></article>`;
    }).join('');
    ui.caseFeedback.textContent = `Each device record is evidence. Match its IP before trusting the MAC. The destination from PC-A is ${state.caseTargetIp}.`;
    ui.caseStatus.textContent = 'CASE BOARD READY';
  }

  function renderInventory() {
    const records = devices.filter((device) => state.inspected.has(device.id)).map((device) => ({
      label: `${device.name} · DEVICE RECORD`,
      detail: `${device.ip}  →  ${device.mac}`
    }));
    const notes = collectibles.filter((clue) => state.foundClues.has(clue.id)).map((clue) => ({
      label: clue.title.toUpperCase(),
      detail: clue.description
    }));
    const evidence = [...records, ...notes];
    ui.evidenceList.innerHTML = evidence.length
      ? evidence.map((item, index) => `<article class="evidence-entry"><span class="entry-index">${String(index + 1).padStart(2, '0')}</span><div><strong>${item.label}</strong><p>${item.detail}</p></div></article>`).join('')
      : '<p class="empty-evidence">The notebook is empty. Inspect a workstation or collect a glowing field note.</p>';
    ui.inventoryCount.textContent = `${evidence.length} EVIDENCE ${evidence.length === 1 ? 'ITEM' : 'ITEMS'} RECORDED`;
  }

  function inspectDevice(device) {
    if (device.kind === 'candidate' && !state.inspected.has('pcA')) {
      showNova('NOVA: Start with PC-A. We need the destination IP from the source before comparing other devices.');
      return;
    }
    state.activeDevice = device;
    state.inspected.add(device.id);
    showPanel('device');
    if (device.id === 'pcA') {
      showNova('NOVA: That’s the gap. IP gets the packet to the right network interface logically; the local Ethernet frame still needs a destination MAC.');
    }
  }

  function collectClue(clue) {
    state.foundClues.add(clue.id);
    showToast(`EVIDENCE COLLECTED · ${clue.title.toUpperCase()}`);
    if (clue.id === 'clueIp') showNova('NOVA: IP addresses are logical network addresses. Keep tracking them, detective.');
    else if (clue.id === 'clueFrame') showNova('NOVA: The local Ethernet frame needs a destination MAC. That is the missing piece.');
    else showNova('NOVA: ARP is the local-network protocol that connects an IPv4 address to a MAC address.');
  }

  function interact() {
    if (state.mode !== 'playing' || state.interactionLock) return;
    const target = closestTarget();
    if (!target) return;
    if (target.type === 'device') {
      inspectDevice(target.ref);
    } else if (target.type === 'clue') {
      collectClue(target.ref);
    } else if (target.type === 'door') {
      showNova('NOVA: East wing access is waiting on the source workstation. Inspect PC-A and I can release the door.');
    } else if (target.type === 'board') {
      const allInspected = devices.filter((device) => device.kind === 'candidate').every((device) => state.inspected.has(device.id));
      if (!state.inspected.has('pcA')) {
        showNova('NOVA: The case board needs a source address first. Inspect PC-A.');
      } else if (!allInspected) {
        showNova('NOVA: We need all three device records before comparing. Keep exploring the lab.');
      } else {
        showPanel('case');
      }
    }
  }

  function compareEvidence(deviceId) {
    if (state.mode !== 'case') return;
    const device = devices.find((candidate) => candidate.id === deviceId);
    if (!device || !state.inspected.has(device.id)) return;
    const card = ui.candidateRecords.querySelector(`[data-candidate="${deviceId}"]`);
    const button = card.querySelector('button');
    if (device.ip === state.caseTargetIp) {
      card.classList.add('is-right');
      button.textContent = 'MATCH CONFIRMED';
      button.disabled = true;
      ui.caseFeedback.textContent = `${device.name} has the exact destination IP. Its MAC (${device.mac}) belongs to that endpoint, so pinning this record resolves the case.`;
      ui.caseStatus.textContent = 'DESTINATION VERIFIED';
      state.caseSolved = true;
      window.setTimeout(restoreCommunication, 900);
    } else {
      card.classList.add('is-wrong');
      ui.caseFeedback.textContent = `Not this one: ${device.ip} does not match PC-A’s destination ${state.caseTargetIp}. Keep the record and compare another device.`;
      ui.caseStatus.textContent = 'MISMATCH · KEEP INVESTIGATING';
      showNova('NOVA: Good investigation, wrong match. The IP identifies the endpoint; compare the exact destination value again.');
      window.setTimeout(() => card.classList.remove('is-wrong'), 550);
    }
  }

  function restoreCommunication() {
    if (!state.caseSolved || state.mode !== 'case') return;
    state.mode = 'success';
    window.ArpChapters?.complete(1);
    renderUI();
  }

  function showNova(message) {
    if (state.mode === 'case' || state.mode === 'device') {
      ui.novaMessage.textContent = message.replace(/^NOVA:\s*/, '');
      ui.novaPanel.hidden = false;
      state.novaTimer = window.setTimeout(() => { ui.novaPanel.hidden = true; }, 5000);
      return;
    }
    ui.novaMessage.textContent = message.replace(/^NOVA:\s*/, '');
    state.mode = 'nova';
    ui.novaPanel.hidden = false;
    state.novaTimer = window.setTimeout(() => {
      if (state.mode === 'nova') {
        state.mode = 'playing';
        renderUI();
      }
    }, 4200);
    renderUI();
  }

  function requestHint() {
    if (state.mode !== 'playing') return;
    if (!state.inspected.has('pcA')) showNova('NOVA: Find PC-A first. The amber status light marks the workstation with the unresolved destination.');
    else if (devices.some((device) => device.kind === 'candidate' && !state.inspected.has(device.id))) showNova('NOVA: Check the desks down the hall. Record each IP and MAC, then compare them against PC-A’s target IP.');
    else if (!state.caseSolved) showNova('NOVA: The case board compares the destination IP with every collected device record. An exact IP match identifies which MAC belongs in the frame.');
  }

  function showToast(message) {
    ui.toast.textContent = message;
    ui.toast.hidden = false;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => { ui.toast.hidden = true; }, 2200);
  }

  function resetGame(mode = 'intro') {
    const scenario = buildChapterOneScenario();
    state.caseTargetIp = scenario.targetIp;
    state.caseCorrectDeviceId = scenario.correctDeviceId;
    state.caseCorrectMac = scenario.targetMac;
    devices = scenario.devices;
    state.mode = mode;
    state.started = mode !== 'intro';
    state.player = { x: 115, y: WORLD.floor - PLAYER_HEIGHT, vx: 0, vy: 0, grounded: true, facing: 1, frame: 0 };
    state.cameraX = 0;
    state.inspected.clear();
    state.foundClues.clear();
    state.caseSolved = false;
    state.doorOpenProgress = 0;
    state.activeDevice = null;
    state.activeTarget = null;
    state.interactionLock = false;
    keys.clear();
    ui.toast.hidden = true;
    ui.novaPanel.hidden = true;
    renderUI();
  }

  function movePlayer(delta) {
    const player = state.player;
    const direction = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
    player.vx = direction * MOVE_SPEED;
    if (direction) player.facing = direction;
    const previousX = player.x;
    let nextX = Math.max(12, Math.min(WORLD.width - PLAYER_WIDTH - 12, player.x + player.vx * delta));
    if (!state.inspected.has('pcA') && player.y + PLAYER_HEIGHT > wingDoor.top) {
      if (direction > 0 && previousX + PLAYER_WIDTH <= wingDoor.x && nextX + PLAYER_WIDTH > wingDoor.x) {
        nextX = wingDoor.x - PLAYER_WIDTH;
      } else if (direction < 0 && previousX >= wingDoor.x + wingDoor.width && nextX < wingDoor.x + wingDoor.width) {
        nextX = wingDoor.x + wingDoor.width;
      }
    }
    player.x = nextX;
    player.vy += GRAVITY * delta;
    const previousBottom = player.y + PLAYER_HEIGHT;
    player.y += player.vy * delta;
    player.grounded = false;
    for (const platform of platforms) {
      const horizontalOverlap = player.x + PLAYER_WIDTH > platform.x && player.x < platform.x + platform.width;
      if (horizontalOverlap && player.vy >= 0 && previousBottom <= platform.y && player.y + PLAYER_HEIGHT >= platform.y) {
        player.y = platform.y - PLAYER_HEIGHT;
        player.vy = 0;
        player.grounded = true;
      }
    }
    player.frame += Math.abs(player.vx) * delta * .045;
    const cameraTarget = Math.max(0, Math.min(WORLD.width - state.width, player.x - state.width * .42));
    state.cameraX += (cameraTarget - state.cameraX) * Math.min(1, delta * 6);
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, state.height);
    gradient.addColorStop(0, '#bae6fd');
    gradient.addColorStop(.58, '#dbeafe');
    gradient.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, state.width, state.height);
    ctx.save();
    ctx.translate(-state.cameraX * .24, 0);
    for (let x = -100; x < WORLD.width + 200; x += 310) {
      ctx.fillStyle = x % 2 ? '#f0f9ff' : '#e0f2fe';
      ctx.fillRect(x, 92, 250, 198);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(x + 14, 108, 222, 130);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 5;
      ctx.strokeRect(x + 13, 107, 224, 132);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(x + 20, 115, 210, 115);
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 125, 115); ctx.lineTo(x + 125, 229);
      ctx.moveTo(x + 20, 172); ctx.lineTo(x + 230, 172);
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.arc(x + 195, 141, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6ee7b7';
      ctx.fillRect(x + 22, 267, 210, 9);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(x + 40, 265, 26, 3); ctx.fillRect(x + 92, 265, 20, 3); ctx.fillRect(x + 148, 265, 30, 3);
      for (let j = 0; j < 3; j++) {
        const plantX = x + 250 + j * 20;
        ctx.fillStyle = '#4ade80'; ctx.fillRect(plantX, 275, 4, 30);
        ctx.beginPath(); ctx.ellipse(plantX - 4, 277, 6, 3, -.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(plantX + 6, 285, 6, 3, .5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(0, 298, state.width, WORLD.floor - 298);
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1;
    for (let x = -state.cameraX % 86; x < state.width; x += 86) {
      ctx.beginPath(); ctx.moveTo(x, 298); ctx.lineTo(x, WORLD.floor); ctx.stroke();
    }
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(0, WORLD.floor, state.width, 7);
    ctx.fillStyle = '#bfdbfe';
    ctx.fillRect(0, WORLD.floor + 7, state.width, state.height - WORLD.floor - 7);
  }

  function drawDesk(device) {

      function drawWingDoor() {
        const slide = state.doorOpenProgress * 27;
        const leftPanelX = wingDoor.x - slide;
        const rightPanelX = wingDoor.x + 24 + slide;
        ctx.fillStyle = '#346b5d';
        ctx.fillRect(wingDoor.x - 7, wingDoor.top - 6, wingDoor.width + 14, WORLD.floor - wingDoor.top + 6);
        ctx.fillStyle = '#b7e5d2';
        ctx.fillRect(wingDoor.x, wingDoor.top, wingDoor.width, WORLD.floor - wingDoor.top);
        ctx.fillStyle = '#f1f0cc';
        ctx.fillRect(wingDoor.x + 4, wingDoor.top + 8, wingDoor.width - 8, WORLD.floor - wingDoor.top - 8);
        ctx.fillStyle = '#75ac95';
        ctx.fillRect(leftPanelX, wingDoor.top, 22, WORLD.floor - wingDoor.top);
        ctx.fillRect(rightPanelX, wingDoor.top, 22, WORLD.floor - wingDoor.top);
        ctx.fillStyle = '#d7f274';
        ctx.fillRect(wingDoor.x + 20, wingDoor.top + 62, 8, 3);
        ctx.fillStyle = '#315f4d';
        ctx.font = '7px "DM Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('EAST WING', wingDoor.x + wingDoor.width / 2, wingDoor.top - 14);
        if (!state.inspected.has('pcA')) {
          ctx.fillStyle = '#e17d68';
          ctx.beginPath(); ctx.arc(wingDoor.x + wingDoor.width / 2, wingDoor.top + 26, 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#816f57';
          ctx.font = '6px "DM Mono", monospace';
          ctx.fillText('ACCESS LOCKED', wingDoor.x + wingDoor.width / 2, wingDoor.top + 42);
        }
      }
    const x = device.x - 56;
    const y = WORLD.floor - 99;
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x, y + 49, 112, 9);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 8, y + 58, 8, 41);
    ctx.fillRect(x + 96, y + 58, 8, 41);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(x + 26, y + 8, 60, 42);
    ctx.fillStyle = device.id === 'pcA' ? '#eff6ff' : '#dbeafe';
    ctx.fillRect(x + 31, y + 13, 50, 32);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(x + 39, y + 20, 33, 3);
    ctx.fillRect(x + 39, y + 27, 24, 2);
    ctx.fillRect(x + 39, y + 33, 29, 2);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x + 52, y + 50, 9, 8);
    ctx.fillStyle = '#bfdbfe';
    ctx.fillRect(x + 37, y + 59, 39, 3);
    ctx.fillRect(x + 45, y + 64, 24, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.ellipse(x + 95, y + 45, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = device.id === 'pcA' && !state.inspected.has('pcA') ? '#dc2626' : '#16a34a';
    ctx.beginPath(); ctx.arc(x + 76, y + 17, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f1e3d';
    ctx.font = 'bold 12px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(device.name, device.x, y - 10);
    ctx.fillStyle = '#4a5a7a';
    ctx.font = '9px "DM Mono", monospace';
    ctx.fillText(device.kind === 'source' ? 'SOURCE WORKSTATION' : 'ENDPOINT / ' + device.name, device.x, y + 112);
  }

  function drawWingDoor() {
    const slide = state.doorOpenProgress * 27;
    const panelWidth = wingDoor.width / 2 - 2;
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(wingDoor.x - 7, wingDoor.top - 6, wingDoor.width + 14, WORLD.floor - wingDoor.top + 6);
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(wingDoor.x + 4, wingDoor.top + 8, wingDoor.width - 8, WORLD.floor - wingDoor.top - 8);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(wingDoor.x - slide, wingDoor.top, panelWidth, WORLD.floor - wingDoor.top);
    ctx.fillRect(wingDoor.x + wingDoor.width / 2 + slide, wingDoor.top, panelWidth, WORLD.floor - wingDoor.top);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(wingDoor.x + 20, wingDoor.top + 62, 8, 3);
    ctx.fillStyle = '#0f1e3d';
    ctx.font = '8px "DejaVu Sans Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EAST WING', wingDoor.x + wingDoor.width / 2, wingDoor.top - 14);
    if (!state.inspected.has('pcA')) {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(wingDoor.x + wingDoor.width / 2, wingDoor.top + 26, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a5a7a';
      ctx.font = '7px "DejaVu Sans Mono", monospace';
      ctx.fillText('ACCESS LOCKED', wingDoor.x + wingDoor.width / 2, wingDoor.top + 42);
    }
  }

  function drawClue(clue) {
    const bob = Math.sin(state.elapsed * 3 + clue.x) * 4;
    ctx.save();
    ctx.translate(clue.x, clue.y + bob);
    ctx.shadowColor = '#ea580c'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#92400e'; ctx.font = 'bold 12px "DM Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 0);
    ctx.restore();
  }

  function drawEnvironment() {
    ctx.save();
    ctx.translate(-state.cameraX, 0);
    for (let x = 70; x < WORLD.width; x += 430) {
      ctx.fillStyle = '#dbe9d2';
      ctx.fillRect(x, 45, 2, 18);
      ctx.fillStyle = '#f0e8b7';
      ctx.beginPath(); ctx.ellipse(x + 1, 67, 55, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff7ce';
      ctx.beginPath(); ctx.ellipse(x + 1, 64, 42, 12, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (const platform of platforms.slice(1)) {
      ctx.fillStyle = '#2563eb'; ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.fillStyle = '#93c5fd'; ctx.fillRect(platform.x, platform.y, platform.width, 5);
      ctx.fillStyle = '#92400e'; ctx.fillRect(platform.x + 12, platform.y + platform.height, 8, WORLD.floor - platform.y - platform.height);
      ctx.fillRect(platform.x + platform.width - 20, platform.y + platform.height, 8, WORLD.floor - platform.y - platform.height);
      ctx.fillStyle = '#dbeafe'; ctx.fillRect(platform.x + 20, platform.y - 20, platform.width - 40, 15);
    }
    drawWingDoor();
    for (const device of devices) drawDesk(device);
    drawCaseBoard();
    for (const clue of collectibles) drawClue(clue);
    drawPlayer();
    ctx.restore();
  }

  function drawCaseBoard() {
    const x = 2470, y = WORLD.floor - 134;
    ctx.fillStyle = '#92400e'; ctx.fillRect(x - 5, y + 122, 10, 12); ctx.fillRect(x + 85, y + 122, 10, 12);
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x - 3, y, 96, 123);
    ctx.fillStyle = '#f0f9ff'; ctx.fillRect(x + 4, y + 7, 82, 105);
    ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 17, y + 32); ctx.lineTo(x + 73, y + 32); ctx.moveTo(x + 17, y + 61); ctx.lineTo(x + 73, y + 61); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(x + 22, y + 23, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(x + 67, y + 51, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 24, y + 25); ctx.lineTo(x + 65, y + 49); ctx.stroke();
    ctx.fillStyle = '#0f1e3d'; ctx.font = '8px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('CASE BOARD', x + 45, y - 9);
    if (state.inspected.size >= 4) {
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(x + 45, y + 84, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#92400e'; ctx.font = 'bold 9px "DejaVu Sans Mono", monospace'; ctx.fillText('E', x + 45, y + 87);
    }
  }

  function drawPlayer() {
    const p = state.player;
    const walking = Math.abs(p.vx) > 0 && p.grounded;
    const stride = walking ? Math.sin(p.frame) * 5 : 0;
    ctx.save();
    ctx.translate(p.x + PLAYER_WIDTH / 2, p.y);
    ctx.scale(p.facing, 1);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath(); ctx.ellipse(0, PLAYER_HEIGHT - 2, 17, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, 9, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f1e3d'; ctx.beginPath(); ctx.arc(-1, 6, 10, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a'; ctx.fillRect(-6, 8, 12, 3);
    ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(10, 20); ctx.lineTo(12, 38); ctx.lineTo(-11, 38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-11, 37, 22, 3);
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 39); ctx.lineTo(-7 + stride, 47); ctx.moveTo(6, 39); ctx.lineTo(7 - stride, 47); ctx.stroke();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, state.width, state.height);
    drawBackground();
    drawEnvironment();
  }

  function frame(timestamp) {
    const delta = Math.min((timestamp - (state.lastTime || timestamp)) / 1000, .04);
    state.lastTime = timestamp;
    state.elapsed += delta;
    if (state.mode === 'advanced') {
      requestAnimationFrame(frame);
      return;
    }
    if (state.inspected.has('pcA')) state.doorOpenProgress = Math.min(1, state.doorOpenProgress + delta * 1.6);
    if (state.mode === 'playing') {
      movePlayer(delta);
      updatePrompt();
    }
    draw();
    requestAnimationFrame(frame);
  }

  function startPlaying() {
    state.mode = 'playing';
    state.started = true;
    state.player = { x: 115, y: WORLD.floor - PLAYER_HEIGHT, vx: 0, vy: 0, grounded: true, facing: 1, frame: 0 };
    renderUI();
  }

  document.getElementById('newGameButton').addEventListener('click', () => {
    state.started = false;
    state.mode = 'chapter-select';
    renderUI();
    window.ArpChapters?.refreshSelection();
  });
  document.getElementById('resetProgressButton')?.addEventListener('click', () => window.resetAllProgress?.());
  document.getElementById('finishChapterSelect').addEventListener('click', () => {
    state.mode = 'chapter-select';
    state.started = false;
    renderUI();
    window.ArpChapters?.refreshSelection();
  });
  document.getElementById('finishChapterReplay').addEventListener('click', () => window.replayArpExtraChapter?.());
  document.getElementById('chapterSelectButton').addEventListener('click', () => window.showArpChapterSelection?.());
  document.getElementById('extraBriefBegin').addEventListener('click', () => window.startArpExtraChapter?.(state.extraChapter));
  document.getElementById('extraBriefBack').addEventListener('click', () => window.showArpChapterSelection?.());
  document.getElementById('enterOfficeButton').addEventListener('click', startPlaying);
  document.getElementById('pauseButton').addEventListener('click', () => {
    if (state.mode === 'advanced') return;
    if (state.mode === 'playing') showPanel('paused');
  });
  document.getElementById('resumeButton').addEventListener('click', () => { state.mode = 'playing'; renderUI(); });
  document.getElementById('restartButton').addEventListener('click', () => resetGame('intro'));
  document.getElementById('playAgainButton').addEventListener('click', () => resetGame('intro'));
  document.getElementById('pauseHomeButton').addEventListener('click', () => { state.started = false; state.mode = 'menu'; renderUI(); });
  document.querySelectorAll('[data-close]:not(#novaPanel [data-close])').forEach((button) => button.addEventListener('click', closePanel));
  ui.novaPanel.querySelector('[data-close]').addEventListener('click', () => {
    window.clearTimeout(state.novaTimer);
    ui.novaPanel.hidden = true;
    if (state.mode === 'nova') closePanel();
  });
  ui.candidateRecords.addEventListener('click', (event) => {
    const button = event.target.closest('[data-compare]');
    if (button && !button.disabled) compareEvidence(button.dataset.compare);
  });

  window.startArpExtraChapter = (chapter) => {
    state.mode = 'advanced';
    state.started = true;
    keys.clear();
    renderUI();
    window.dispatchEvent(new CustomEvent('arp-extra-chapter-start', { detail: { chapter } }));
  };
  state.extraChapter = 0;
  window.openArpExtraBrief = (chapter) => {
    state.extraChapter = chapter;
    state.started = false;
    state.mode = 'extra-brief';
    renderUI();
    window.dispatchEvent(new CustomEvent('arp-extra-chapter-brief', { detail: { chapter } }));
  };
  window.startArpChapterOne = () => {
    const scenario = buildChapterOneScenario();
    state.caseTargetIp = scenario.targetIp;
    state.caseCorrectDeviceId = scenario.correctDeviceId;
    state.caseCorrectMac = scenario.targetMac;
    devices = scenario.devices;
    state.started = false;
    state.mode = 'intro';
    document.getElementById('chapterHeading').innerHTML = '<span class="live-dot"></span> CHAPTER 01 <i></i> THE MISSING ADDRESS';
    document.getElementById('footerChapterLabel').innerHTML = 'ARP DETECTIVE <i>·</i> CHAPTER 01';
    renderUI();
    window.dispatchEvent(new CustomEvent('arp-extra-chapter-stop'));
  };
  window.showArpChapterSelection = () => {
    state.started = false;
    state.mode = 'chapter-select';
    renderUI();
    window.ArpChapters?.refreshSelection();
    window.dispatchEvent(new CustomEvent('arp-extra-chapter-stop'));
  };

  window.resetAllProgress = () => {
    const confirmed = window.confirm('Reset all saved ARP Detective progress and investigation history? This cannot be undone.');
    if (!confirmed) return;
    if (window.ArpChapters?.resetAllProgress) {
      window.ArpChapters.resetAllProgress();
    } else {
      localStorage.removeItem('arp-detective-progress-v1');
      localStorage.removeItem('arp-detective-history-v1');
      localStorage.removeItem('arp-detective-session-v1');
    }
    window.ArpChapters?.refreshSelection();
    const scenario = buildChapterOneScenario();
    state.caseTargetIp = scenario.targetIp;
    state.caseCorrectDeviceId = scenario.correctDeviceId;
    state.caseCorrectMac = scenario.targetMac;
    devices = scenario.devices;
    state.started = false;
    state.mode = 'menu';
    renderUI();
  };

  window.addEventListener('keydown', (event) => {
    if (state.mode === 'advanced') return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowLeft', 'ArrowRight', ' ', 'ArrowUp'].includes(event.key)) event.preventDefault();
    if (event.key === 'Escape') {
      if (state.mode === 'playing') showPanel('paused');
      else if (state.mode === 'paused') { state.mode = 'playing'; renderUI(); }
      else if (['device', 'case', 'nova', 'inventory'].includes(state.mode)) closePanel();
      return;
    }
    if (state.mode !== 'playing') return;
    if (key === 'e' && !event.repeat) interact();
    else if (key === 'h' && !event.repeat) requestHint();
    else if (key === 'i' && !event.repeat) showPanel('inventory');
    else if ((event.key === ' ' || event.key === 'ArrowUp') && !event.repeat && state.player.grounded) {
      state.player.vy = -JUMP_SPEED;
      state.player.grounded = false;
    }
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(key)) keys.add(key);
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
  });
  window.addEventListener('blur', () => keys.clear());
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  resetGame('menu');
  requestAnimationFrame(frame);
})();
