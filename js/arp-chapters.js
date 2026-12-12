(() => {
  'use strict';

  const PROGRESS_KEY = 'arp-detective-progress-v1';
  const HISTORY_KEY = 'arp-detective-history-v1';
  const SESSION_KEY = 'arp-detective-session-v1';
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const stageElement = document.querySelector('.game-stage');
  const dialog = document.getElementById('extraDialog');
  const dialogTitle = document.getElementById('extraDialogTitle');
  const dialogEyebrow = document.getElementById('extraDialogEyebrow');
  const dialogContent = document.getElementById('extraDialogContent');
  const dialogActions = document.getElementById('extraDialogActions');
  const toast = document.createElement('div');
  toast.className = 'extra-toast';
  toast.hidden = true;
  stageElement.append(toast);

  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
      return { completed: Array.isArray(saved.completed) ? [...new Set(saved.completed.filter((value) => [1, 2, 3].includes(value)))].sort() : [] };
    } catch {
      return { completed: [] };
    }
  }

  function saveProgress() {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }

  function readHistory() {
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveHistory(history) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
  }

  function appendHistory(entry) {
    const history = readHistory();
    history.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      chapter: Number(entry.chapter),
      status: entry.status || 'complete',
      completedAt: entry.completedAt || Date.now(),
      sessionId: entry.sessionId || 'local'
    });
    saveHistory(history);
  }

  function readSession() {
    try {
      const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || '{}');
      return {
        sessionId: saved.sessionId || `session-${Date.now()}`,
        chapter: Number(saved.chapter) || 1,
        mode: saved.mode || 'idle',
        startedAt: saved.startedAt || Date.now(),
        lastUpdated: saved.lastUpdated || Date.now()
      };
    } catch {
      return { sessionId: `session-${Date.now()}`, chapter: 1, mode: 'idle', startedAt: Date.now(), lastUpdated: Date.now() };
    }
  }

  function saveSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, lastUpdated: Date.now() }));
  }

  function resetAllProgress() {
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(SESSION_KEY);
    progress.completed = [];
    refreshSelection();
  }

  const progress = readProgress();
  const unlocks = (chapter) => chapter === 1 || progress.completed.includes(chapter - 1);

  function refreshSelection() {
    for (const button of document.querySelectorAll('[data-select-chapter]')) {
      const chapter = Number(button.dataset.selectChapter);
      const complete = progress.completed.includes(chapter);
      const unlocked = unlocks(chapter);
      const status = button.querySelector(`[data-chapter-state="${chapter}"]`);
      button.disabled = !unlocked;
      status.classList.toggle('is-locked', !unlocked);
      status.classList.toggle('is-complete', complete);
      status.textContent = complete ? 'CASE CLOSED · REPLAY' : unlocked ? 'AVAILABLE' : 'LOCKED';
    }
    document.getElementById('chapterProgressNote').textContent = progress.completed.length
      ? `COMPLETED CASES: ${progress.completed.join(' · ')} · Progress is saved on this browser.`
      : 'Progress is saved on this browser.';
  }

  function complete(chapter) {
    if (!progress.completed.includes(chapter)) progress.completed.push(chapter);
    progress.completed.sort();
    saveProgress();
    refreshSelection();
  }

  window.ArpChapters = {
    complete,
    refreshSelection,
    progress,
    history: readHistory,
    session: readSession,
    resetAllProgress,
    saveSession,
    appendHistory
  };
  refreshSelection();

  document.querySelectorAll('[data-select-chapter]').forEach((button) => {
    button.addEventListener('click', () => {
      const chapter = Number(button.dataset.selectChapter);
      if (!unlocks(chapter)) return;
      if (chapter === 1) window.startArpChapterOne?.();
      else window.openArpExtraBrief?.(chapter);
    });
  });

  document.querySelectorAll('[data-arp-portal-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      const shell = document.getElementById('arp-game-shell');
      shell.hidden = false;
      window.dispatchEvent(new Event('resize'));
      shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('newGameButton').click();
      if (button.dataset.arpPortalMode === 'learner') {
        document.querySelector('[data-select-chapter="1"]').click();
      }
    });
  });

  document.getElementById('extraDialogClose').addEventListener('click', () => closeDialog());
  document.getElementById('pauseButton').addEventListener('click', () => {
    if (game?.active && game.mode === 'playing') pauseGame();
  });
  document.getElementById('finishChapterSelect').addEventListener('click', () => {
    if (!game) return;
    game.active = false;
    hideExtraUI();
  });

  let game = null;
  let rafId = 0;
  let toastTimer = 0;
  const keys = new Set();
  const FLOOR = 472;
  const PLAYER_W = 28;
  const PLAYER_H = 48;
  const GRAVITY = 1750;
  const SPEED = 245;
  const JUMP = 650;

  const CHAPTERS = {
    2: {
      title: 'THE BROADCAST MYSTERY',
      worldWidth: 3060,
      startX: 95,
      devices: [
        { id: 'A', name: 'PC-A', x: 265, ip: '192.168.1.10', mac: 'AA:AA:AA:AA:AA:10', kind: 'source' },
        { id: 'C', name: 'PC-C', x: 1320, ip: '192.168.1.30', mac: 'CC:CC:CC:CC:CC:30' },
        { id: 'D', name: 'PC-D', x: 1830, ip: '192.168.1.40', mac: 'DD:DD:DD:DD:DD:40' },
        { id: 'B', name: 'PC-B', x: 2350, ip: '192.168.1.20', mac: 'BB:BB:BB:BB:BB:20' }
      ],
      objects: [
        { id: 'requestTerminal', name: 'ARP REQUEST TERMINAL', x: 790, type: 'request-terminal' },
        { id: 'switch', name: 'LOCAL NETWORK SWITCH', x: 1110, type: 'switch' },
        { id: 'communication', name: 'COMMUNICATION CONSOLE', x: 2740, type: 'communication' }
      ]
    },
    3: {
      title: 'THE DEVICE THAT ANSWERED',
      worldWidth: 3790,
      startX: 95,
      devices: [
        { id: 'A', name: 'PC-A', x: 260, ip: '192.168.3.10', mac: 'AA:AA:AA:AA:AA:10', kind: 'source' },
        { id: 'B', name: 'PC-B', x: 760, ip: '192.168.3.20', mac: 'BB:BB:BB:BB:BB:20' },
        { id: 'C', name: 'PC-C', x: 1320, ip: '192.168.3.30', mac: 'CC:CC:CC:CC:CC:30' },
        { id: 'D', name: 'PC-D', x: 1900, ip: '192.168.3.40', mac: 'DD:DD:DD:DD:DD:40' }
      ],
      objects: [
        { id: 'cacheTerminal', name: 'ARP CACHE TERMINAL', x: 475, type: 'cache' },
        { id: 'fastConsole', name: 'FAST-LINK CONSOLE', x: 1000, type: 'fast' },
        { id: 'missingConsole', name: 'UNRESOLVED LINK CONSOLE', x: 1560, type: 'missing' },
        { id: 'staleConsole', name: 'MONITORING STATION', x: 2120, type: 'stale' },
        { id: 'challengeX', name: 'CACHE CHALLENGE X', x: 2480, type: 'challenge', key: 'valid' },
        { id: 'challengeY', name: 'CACHE CHALLENGE Y', x: 2820, type: 'challenge', key: 'missing' },
        { id: 'challengeZ', name: 'CACHE CHALLENGE Z', x: 3160, type: 'challenge', key: 'outdated' },
        { id: 'finalConsole', name: 'FINAL LINK CHECK', x: 3550, type: 'final' }
      ]
    }
  };

  function hideExtraUI() {
    dialog.hidden = true;
    document.getElementById('chapterFinishScreen').hidden = true;
    document.getElementById('novaPanel').hidden = true;
    document.getElementById('interactionPrompt').hidden = true;
    document.getElementById('toast').hidden = true;
    toast.hidden = true;
    window.clearTimeout(toastTimer);
  }

  function startChapter(chapter) {
    if (!CHAPTERS[chapter] || !unlocks(chapter)) return;
    const session = readSession();
    session.chapter = chapter;
    session.mode = 'active';
    session.lastUpdated = Date.now();
    saveSession(session);
    const config = CHAPTERS[chapter];
    const devices = config.devices.map((device) => ({ ...device, inspected: false, alerted: false }));
    game = {
      active: true, chapter, config, devices,
      player: { x: config.startX, y: FLOOR - PLAYER_H, vx: 0, vy: 0, grounded: true, facing: 1, frame: 0 },
      camera: 0, width: 0, height: 0, dpr: 1, elapsed: 0, lastTime: 0,
      mode: 'playing', stage: 1, requestStarted: false, requestDone: false,
      learned: false, cacheViewed: false, quickDone: false, missingDone: false,
      staleRemoved: false, staleDone: false, challengeDone: new Set(),
      cache: new Map([
        ['192.168.3.20', { mac: 'BB:BB:BB:BB:BB:20', status: 'valid' }],
        ['192.168.3.40', { mac: 'EE:EE:EE:EE:EE:40', status: 'stale' }],
        ['192.168.3.50', { mac: '55:55:55:55:55:50', status: 'valid' }],
        ['192.168.3.70', { mac: '00:00:00:00:00:70', status: 'stale' }]
      ]),
      packet: null, targetIp: '', targetId: '', log: [], inspections: new Set(),
      extraEvidence: new Set(), pendingChallenge: null, lastFeedback: ''
    };
    keys.clear();
    resize();
    hideExtraUI();
    document.getElementById('chapterHeading').innerHTML = `<span class="live-dot"></span> CHAPTER ${String(chapter).padStart(2, '0')} <i></i> ${config.title}`;
    document.getElementById('footerChapterLabel').innerHTML = `ARP DETECTIVE <i>·</i> CHAPTER ${String(chapter).padStart(2, '0')}`;
    const mainHud = document.getElementById('gameHud');
    mainHud.hidden = false;
    document.getElementById('sceneCaption').textContent = chapter === 2 ? 'NETWORK LAB · EAST WING' : 'NETWORK OPERATIONS ROOM · CACHE AUDIT';
    setObjective();
    window.cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }
  window.replayArpExtraChapter = () => {
    if (game) window.startArpExtraChapter?.(game.chapter);
  };

  function resize() {
    if (!game) return;
    const rect = stageElement.getBoundingClientRect();
    game.width = rect.width;
    game.height = rect.height;
    game.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(game.width * game.dpr);
    canvas.height = Math.round(game.height * game.dpr);
    ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
  }

  function setObjective() {
    if (!game) return;
    const text = document.getElementById('objectiveText');
    const sub = document.getElementById('objectiveSub');
    const title = game.chapter === 2 ? 'CASE 02 / ACTIVE' : 'CASE 03 / ACTIVE';
    document.querySelector('.hud-kicker').textContent = title;
    const objectives = game.chapter === 2
      ? [
          ['Inspect PC-A', 'Find the sender that needs a destination MAC.'],
          ['Activate the ARP terminal', 'Prepare a local broadcast for 192.168.1.20.'],
          ['Check the lab computers', 'Each endpoint checks whether it owns the requested IP.'],
          ['Verify PC-B’s reply', 'The matching host can now identify its MAC address.'],
          ['Restore communication', 'Send the Ethernet frame using the learned destination MAC.']
        ]
      : [
          ['Inspect the ARP cache', 'Open the operations room address book.'],
          ['Use a valid cached entry', 'Reach PC-B without another broadcast.'],
          ['Resolve the missing entry', 'Find the MAC for 192.168.3.30.'],
          ['Replace the stale mapping', 'Remove the invalid .40 entry and resolve it again.'],
          ['Forgotten Cache challenge', 'Handle one valid, one missing, and one outdated entry.'],
          ['Complete the final link check', 'Use the learned mappings to restore the control link.']
        ];
    const [main, detail] = objectives[Math.min(game.stage - 1, objectives.length - 1)];
    text.textContent = main;
    sub.textContent = detail;
  }

  function setMode(mode) {
    if (!game) return;
    game.mode = mode;
    keys.clear();
    document.getElementById('interactionPrompt').hidden = true;
  }

  function showDialog(title, html, actions = [], eyebrow = 'NEXUS NETWORK INVESTIGATION') {
    if (!game) return;
    setMode('dialog');
    dialogEyebrow.textContent = eyebrow;
    dialogTitle.textContent = title;
    dialogContent.innerHTML = html;
    dialogActions.innerHTML = actions.map((action) => `<button class="extra-action ${action.primary ? 'primary' : ''}" data-extra-action="${action.id}">${action.label}</button>`).join('');
    dialog.hidden = false;
  }

  function closeDialog() {
    if (!game || game.mode !== 'dialog') return;
    dialog.hidden = true;
    game.mode = 'playing';
    setObjective();
    updatePrompt();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 2500);
  }

  function nova(message) {
    const panel = document.getElementById('novaPanel');
    document.getElementById('novaMessage').textContent = message;
    panel.hidden = false;
    const shouldResumePlay = game.mode === 'playing';
    if (shouldResumePlay) game.mode = 'nova';
    window.clearTimeout(game.novaTimer);
    game.novaTimer = window.setTimeout(() => {
      panel.hidden = true;
      if (game.mode === 'nova') {
        game.mode = 'playing';
        updatePrompt();
      }
    }, 4800);
  }

  function pauseGame() {
    if (!game || game.mode !== 'playing') return;
    showDialog('Field session paused', '<p>The case is paused. Your discoveries are kept while you review the scene.</p>', [
      { id: 'resume', label: 'RESUME CASE', primary: true },
      { id: 'restart', label: 'RESTART CHAPTER' },
      { id: 'select', label: 'CHAPTER SELECT' }
    ], 'FIELD SESSION PAUSED');
  }

  function promptTarget() {
    if (!game || game.mode !== 'playing') return null;
    const center = game.player.x + PLAYER_W / 2;
    const targets = [...game.devices.map((device) => ({ ...device, type: 'device', ref: device })), ...game.config.objects.map((object) => ({ ...object, ref: object }))];
    let best = null;
    for (const target of targets) {
      const distance = Math.abs(center - target.x);
      if (distance < 72 && (!best || distance < best.distance)) best = { ...target, distance };
    }
    return best;
  }

  function updatePrompt() {
    const prompt = document.getElementById('interactionPrompt');
    if (!game || game.mode !== 'playing') {
      prompt.hidden = true;
      return;
    }
    const target = promptTarget();
    if (!target) {
      prompt.hidden = true;
      return;
    }
    prompt.hidden = false;
    const label = prompt.querySelector('span');
    label.textContent = target.type === 'device' ? `INSPECT ${target.ref.name}` : `INTERACT · ${target.name}`;
  }

  function openCacheTable() {
    const rows = [
      ['192.168.3.20', 'BB:BB:BB:BB:BB:20', 'VALID'],
      ['192.168.3.30', '—', 'MISSING'],
      ['192.168.3.40', 'EE:EE:EE:EE:EE:40', 'STALE / VERIFY']
    ];
    showDialog('PC-A ARP cache', '<p>The cache is a small local address book. Entries may age out according to the host implementation; a stale record must not be trusted.</p>' + table(['IPv4 ADDRESS', 'MAC ADDRESS', 'STATUS'], rows) + '<p class="extra-callout">A valid <code>192.168.3.20</code> mapping is ready. The <code>.30</code> entry is absent, and the <code>.40</code> record is known to be out of date.</p>', [{ id: 'cache-reviewed', label: 'REVIEW CACHE', primary: true }], 'MISSION 01 · CACHE INSPECTION');
  }

  function table(headers, rows) {
    return `<table class="extra-table"><thead><tr>${headers.map((value) => `<th>${value}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((value) => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function inspectDevice(device) {
    device.inspected = true;
    if (game.chapter === 2) {
      inspectBroadcastDevice(device);
      return;
    }
    game.inspections.add(device.id);
    inspectCacheDevice(device);
  }

  function inspectBroadcastDevice(device) {
    if (game.stage === 1 && device.id === 'A') {
      game.inspections.add(device.id);
      showDialog('PC-A · source workstation', `<p>Destination IP: <strong>192.168.1.20</strong><br>Destination MAC: <strong>UNKNOWN</strong></p><p class="extra-callout">PC-A can identify the remote interface logically, but cannot address the local Ethernet frame until it learns the destination MAC.</p>`, [{ id: 'c2-source', label: 'RECORD PC-A DETAILS', primary: true }], 'MISSION 01 · MISSING MAC');
      return;
    }
    if (game.stage < 3 || !game.requestDone) {
      showDialog(device.name, '<p>This host has not received an ARP Request yet. Inspect PC-A and activate the request terminal first.</p>', [{ id: 'close', label: 'RETURN TO LAB' }]);
      return;
    }
    device.inspected = true;
    game.inspections.add(device.id);
    if (device.ip !== '192.168.1.20') {
      showDialog(`${device.name} · request checked`, `<p>Requested IP: <strong>192.168.1.20</strong><br>This host's IP: <strong>${device.ip}</strong></p><p class="extra-callout">The addresses do not match. This computer receives the broadcast but stays silent; it does not send an ARP Reply.</p>`, [{ id: 'close', label: 'CHECK ANOTHER HOST' }], 'MISSION 03 · ENDPOINT CHECK');
      return;
    }
    const uncheckedHosts = game.devices.filter((host) => host.id !== 'A' && host.ip !== '192.168.1.20' && !game.inspections.has(host.id));
    if (uncheckedHosts.length) {
      showDialog('PC-B · request received', `<p>PC-B owns the requested address, but the other endpoints have not all been checked yet: <strong>${uncheckedHosts.map((host) => host.name).join(', ')}</strong>.</p><p class="extra-callout">Inspect those computers first. They receive the broadcast but should not reply because their IPs do not match.</p>`, [{ id: 'close', label: 'CHECK THE OTHER HOSTS' }], 'MISSION 03 · ENDPOINT CHECK');
      return;
    }
    showDialog('PC-B · matching host', '<p>PC-B owns <strong>192.168.1.20</strong>. It is the only computer in this local network that should answer this request.</p><p class="extra-callout">The ARP Reply returns PC-B’s IPv4-to-MAC mapping directly to PC-A.</p>', [{ id: 'send-reply', label: 'SEND ARP REPLY TO PC-A', primary: true }], 'MISSION 04 · MATCH FOUND');
  }

  function inspectCacheDevice(device) {
    if (game.stage === 1) {
      showDialog(device.name, `<p>Endpoint IP: <strong>${device.ip}</strong><br>Endpoint MAC: <strong>${device.mac}</strong></p><p>Inspect the ARP Cache terminal first to learn which mappings are already known.</p>`, [{ id: 'close', label: 'INSPECT CACHE TERMINAL' }]);
      return;
    }
    if (device.id === 'C' && game.targetId === 'C' && game.requestDone && !game.missingDone) {
      showDialog('PC-C · missing mapping found', `<p>PC-C owns <strong>${device.ip}</strong>. It is the only host that matches the pending request for <code>192.168.3.30</code>.</p><p class="extra-callout">PC-C will reply with <strong>${device.mac}</strong>; PC-A can then add that mapping to its cache.</p>`, [{ id: 'c3-missing-reply', label: 'RETURN ARP REPLY', primary: true }], 'MISSION 03 · MISSING ENTRY');
      return;
    }
    if (device.id === 'D' && game.targetId === 'D' && game.requestDone && !game.staleDone) {
      showDialog('PC-D · current address verified', `<p>PC-D owns <strong>${device.ip}</strong> and reports <strong>${device.mac}</strong>.</p><p class="extra-callout">This reply replaces the known-stale cache value. Cache lifetimes and refresh policies vary by system.</p>`, [{ id: 'c3-stale-reply', label: 'STORE CURRENT MAPPING', primary: true }], 'MISSION 04 · STALE ENTRY');
      return;
    }
    showDialog(device.name, `<p>Endpoint IP: <strong>${device.ip}</strong><br>MAC: <strong>${device.mac}</strong></p><p>Keep this endpoint record for the final local-network check.</p>`, [{ id: 'close', label: 'RETURN TO ROOM' }]);
  }

  function interactObject(object) {
    if (game.chapter === 2) interactBroadcastObject(object);
    else interactCacheObject(object);
  }

  function interactBroadcastObject(object) {
    if (object.type === 'request-terminal') {
      if (game.stage !== 2) {
        showDialog('ARP Request terminal', '<p>First inspect PC-A to see the unresolved destination.</p>', [{ id: 'close', label: 'RETURN TO LAB' }]);
        return;
      }
      showDialog('Prepare ARP Request', '<p><strong>Who has 192.168.1.20?</strong><br>Tell 192.168.1.10.</p>' + table(['ETHERNET DESTINATION', 'REQUEST TYPE'], [['<code>FF:FF:FF:FF:FF:FF</code>', 'LOCAL-LINK BROADCAST']]) + '<p class="extra-callout">The broadcast MAC delivers this request to every endpoint on the local network. Each host checks the target IP; only its owner replies.</p>', [{ id: 'broadcast', label: 'BROADCAST ARP REQUEST', primary: true }], 'MISSION 02 · ADDRESS RESOLUTION');
      return;
    }
    if (object.type === 'communication') {
      if (!game.learned) {
        showDialog('Communication console', '<p>PC-A still needs PC-B’s MAC address before it can prepare the destination Ethernet frame.</p>', [{ id: 'close', label: 'CONTINUE INVESTIGATING' }]);
        return;
      }
      showDialog('Restore the link', '<p>PC-A has learned <strong>192.168.1.20 → BB:BB:BB:BB:BB:20</strong> and recorded it in its ARP Cache.</p><p>The Ethernet frame can now be addressed to PC-B’s MAC.</p>', [{ id: 'send-data', label: 'SEND ETHERNET FRAME', primary: true }], 'MISSION 05 · COMMUNICATION');
      return;
    }
    if (object.type === 'switch') {
      showDialog('Local network switch', '<p>The switch connects these local endpoints. ARP Request broadcast frames are flooded through the local broadcast domain so each host can inspect the target IP.</p>', [{ id: 'close', label: 'BACK TO LAB' }], 'NETWORK EQUIPMENT');
    }
  }

  function interactCacheObject(object) {
    if (object.type === 'cache') {
      if (!game.cacheViewed) openCacheTable();
      else if (game.staleRemoved && !game.staleDone) {
        showDialog('Resolve the current .40 mapping', '<p>The stale entry has been removed. PC-A still needs to discover PC-D’s current MAC address.</p>', [{ id: 'resolve-stale', label: 'BROADCAST ARP REQUEST', primary: true }], 'MISSION 04 · RE-RESOLVE');
      }
      else if (game.cache.get('192.168.3.40')?.status === 'stale' && !game.staleRemoved) {
        showDialog('Monitoring alert · stale ARP entry', '<p>PC-A has <code>192.168.3.40 → EE:EE:EE:EE:EE:40</code>, but monitoring confirms the destination now uses <code>DD:DD:DD:DD:DD:40</code>.</p><p class="extra-callout">An outdated mapping can send a frame to the wrong link-layer endpoint. Remove it, then resolve the address again.</p>', [{ id: 'remove-stale', label: 'REMOVE STALE ENTRY', primary: true }], 'MISSION 04 · ADDRESS AGED OUT');
      } else {
        showCacheInventory();
      }
      return;
    }
    if (object.type === 'fast') {
      if (!game.cacheViewed) return showDialog('Fast-link console', '<p>Review the initial cache at the operations terminal before sending.</p>', [{ id: 'close', label: 'RETURN TO ROOM' }]);
      if (game.quickDone) return showDialog('Fast-link console', '<p>The frame was already sent using <strong>BB:BB:BB:BB:BB:20</strong>. No ARP Request was needed.</p>', [{ id: 'close', label: 'CONTINUE' }]);
      showDialog('Use cached address', '<p>A valid entry already maps <strong>192.168.3.20 → BB:BB:BB:BB:BB:20</strong>.</p><p class="extra-callout">Use it directly. No new ARP Request is needed, which avoids an unnecessary broadcast.</p>', [{ id: 'use-cache', label: 'SEND USING CACHED MAC', primary: true }], 'MISSION 02 · CACHE HIT');
      return;
    }
    if (object.type === 'missing') {
      if (!game.quickDone) return showDialog('Unresolved link console', '<p>First test the valid cached mapping at the Fast-Link Console.</p>', [{ id: 'close', label: 'RETURN TO ROOM' }]);
      if (game.missingDone) return showDialog('Unresolved link console', '<p><strong>192.168.3.30 → CC:CC:CC:CC:CC:30</strong> is already stored as valid.</p>', [{ id: 'close', label: 'CONTINUE' }]);
      showDialog('No mapping for 192.168.3.30', '<p>This destination is not in PC-A’s ARP Cache. The sender needs to resolve it before building the Ethernet frame.</p>', [{ id: 'resolve-missing', label: 'BROADCAST ARP REQUEST', primary: true }], 'MISSION 03 · CACHE MISS');
      return;
    }
    if (object.type === 'stale') {
      showDialog('Network monitor', '<p>One stored mapping was marked out of date. Inspect the cache terminal and remove that specific record before resolving the current endpoint.</p>', [{ id: 'close', label: 'CHECK ARP CACHE' }], 'MONITORING ALERT');
      return;
    }
    if (object.type === 'challenge') return openForgottenChallenge(object.key);
    if (object.type === 'final') {
      const required = ['192.168.3.20', '192.168.3.30', '192.168.3.40'];
      const missionsDone = game.quickDone && game.missingDone && game.staleDone;
      if (!missionsDone || !required.every((ip) => game.cache.get(ip)?.status === 'valid') || game.challengeDone.size !== 3) {
        showDialog('Final link check', '<p>Complete the valid-cache, missing-entry, stale-entry, and three Forgotten Cache checks first.</p>', [{ id: 'close', label: 'RETURN TO OPERATIONS' }]);
        return;
      }
      showDialog('NEXUS control link', '<p>PC-A has verified these local mappings:</p>' + table(['IPv4 ADDRESS', 'CACHED MAC', 'STATUS'], required.map((ip) => [ip, game.cache.get(ip).mac, 'VALID'])) + '<p class="extra-callout">Use the valid cached PC-B MAC <strong>BB:BB:BB:BB:BB:20</strong> to send the final control-link frame.</p>', [{ id: 'final-link', label: 'RESTORE CONTROL LINK', primary: true }], 'FINAL MISSION');
    }
  }

  function showCacheInventory() {
    const addresses = ['192.168.3.20', '192.168.3.30', '192.168.3.40', '192.168.3.50', '192.168.3.60', '192.168.3.70'];
    const rows = addresses.map((ip) => {
      const entry = game.cache.get(ip);
      return [ip, entry?.mac || '—', entry?.status.toUpperCase() || 'MISSING'];
    });
    showDialog('PC-A · ARP Cache', '<p>A local address book of learned IPv4-to-MAC mappings. Valid mappings can be reused; missing or invalid ones need resolution.</p>' + table(['IPv4', 'MAC', 'ENTRY'], rows), [{ id: 'close', label: 'CLOSE CACHE' }], 'FIELD NOTEBOOK');
  }

  function openForgottenChallenge(key) {
    const scenarios = {
      valid: {
        title: 'Forgotten Cache · PC-X', ip: '192.168.3.50', mac: '55:55:55:55:55:50', status: 'VALID',
        text: 'The current mapping matches the endpoint record. A valid cached MAC can be used without another request.',
        yes: ['Use saved MAC', 'challenge-valid'], no: ['Broadcast again', 'wrong-valid']
      },
      missing: {
        title: 'Forgotten Cache · PC-Y', ip: '192.168.3.60', mac: '66:66:66:66:66:60', status: 'MISSING',
        text: 'There is no entry for this destination. A frame cannot be addressed until ARP resolves it.',
        yes: ['Resolve with ARP', 'challenge-missing'], no: ['Send with unknown MAC', 'wrong-missing']
      },
      outdated: {
        title: 'Forgotten Cache · PC-Z', ip: '192.168.3.70', mac: '77:77:77:77:77:70', status: 'OUTDATED',
        text: 'The stored value is 00:00:00:00:00:70, but the verified endpoint record is different. Remove the invalid entry and resolve again.',
        yes: ['Remove stale entry & resolve', 'challenge-outdated'], no: ['Keep using old MAC', 'wrong-outdated']
      }
    };
    const scenario = scenarios[key];
    if (!scenario) return;
    if (game.challengeDone.has(key)) {
      showDialog(scenario.title, `<p>Challenge already resolved: <strong>${scenario.status}</strong> entry handled for ${scenario.ip}.</p><p class="extra-callout">This case is recorded. Replaying it will not award progress twice.</p>`, [{ id: 'close', label: 'CONTINUE CHALLENGE' }], 'FORGOTTEN CACHE');
      return;
    }
    const cacheEntry = game.cache.get(scenario.ip);
    const cacheValue = cacheEntry?.mac || '—';
    const cacheStatus = cacheEntry?.status.toUpperCase() || 'MISSING';
    showDialog(scenario.title, `<p>Required IP: <strong>${scenario.ip}</strong><br>Cache value: <strong>${cacheValue}</strong> (${cacheStatus})<br>Endpoint record: <strong>${scenario.mac}</strong></p><p class="extra-callout">${scenario.text}</p>`, [
      { id: scenario.yes[1], label: scenario.yes[0], primary: true },
      { id: scenario.no[1], label: scenario.no[0] }
    ], `FORGOTTEN CACHE · ${scenario.status}`);
  }
  function handleAction(id) {
    if (id === 'close' || id === 'resume') return closeDialog();
    if (id === 'restart') {
      dialog.hidden = true;
      return startChapter(game.chapter);
    }
    if (id === 'select') {
      game.active = false;
      dialog.hidden = true;
      window.showArpChapterSelection?.();
      return;
    }
    if (id === 'c2-source') {
      game.stage = 2; game.extraEvidence.add('source');
      closeDialog(); setObjective(); showToast('SOURCE RECORD SAVED · ARP TERMINAL UNLOCKED'); return;
    }
    if (id === 'broadcast') {
      game.requestStarted = true; game.requestDone = false; game.targetIp = '192.168.1.20'; game.targetId = 'B';
      game.log.push('ARP Request broadcast to FF:FF:FF:FF:FF:FF');
      closeDialog(); game.stage = 3; setObjective();
      beginPacket('request', 265, 2350, 2.5, 'c2'); return;
    }
    if (id === 'send-reply') {
      closeDialog(); beginPacket('reply', 2350, 265, 1.45, 'c2'); return;
    }
    if (id === 'send-data') {
      closeDialog(); beginPacket('data', 265, 2350, 1.2, 'c2'); return;
    }
    if (id === 'cache-reviewed') {
      game.cacheViewed = true; game.stage = 2; game.extraEvidence.add('initial-cache');
      closeDialog(); setObjective(); showCacheInventory(); return;
    }
    if (id === 'use-cache') {
      game.targetIp = '192.168.3.20'; game.targetId = 'B';
      closeDialog(); beginPacket('data', 260, 760, .85, 'cache-hit'); return;
    }
    if (id === 'resolve-missing') {
      if (game.missingDone) return closeDialog();
      game.targetIp = '192.168.3.30'; game.targetId = 'C'; game.requestDone = false;
      game.stage = Math.max(game.stage, 3);
      game.log.push('Missing .30 mapping requires ARP resolution.');
      closeDialog(); beginPacket('request', 260, game.config.worldWidth - 60, 1.8, 'c3-missing'); return;
    }
    if (id === 'c3-missing-reply') {
      game.stage = Math.max(game.stage, 4);
      closeDialog(); beginPacket('reply', 1320, 260, 1.45, 'c3-missing'); return;
    }
    if (id === 'remove-stale') {
      if (game.cache.get('192.168.3.40')?.status !== 'stale') return closeDialog();
      game.cache.delete('192.168.3.40'); game.staleRemoved = true;
      game.log.push('Removed known-stale .40 mapping.');
      closeDialog();
      showDialog('Resolve the current .40 mapping', '<p>The invalid entry is gone. PC-A must now discover the current MAC address using ARP.</p>', [{ id: 'resolve-stale', label: 'BROADCAST ARP REQUEST', primary: true }], 'MISSION 04 · RE-RESOLVE'); return;
    }
    if (id === 'resolve-stale') {
      if (!game.staleRemoved || game.staleDone) return closeDialog();
      game.targetIp = '192.168.3.40'; game.targetId = 'D'; game.requestDone = false;
      closeDialog(); beginPacket('request', 260, game.config.worldWidth - 60, 1.8, 'c3-stale'); return;
    }
    if (id === 'c3-stale-reply') {
      game.stage = Math.max(game.stage, 5);
      closeDialog(); beginPacket('reply', 1900, 260, 1.45, 'c3-stale'); return;
    }
    if (id === 'challenge-valid') {
      if (game.cache.get('192.168.3.50')?.status !== 'valid') return closeDialog();
      game.targetIp = '192.168.3.50';
      closeDialog(); beginPacket('data', 2480, 2520, .85, 'challenge-cache-hit'); return;
    }
    if (id === 'challenge-missing') {
      game.pendingChallenge = 'missing'; game.targetIp = '192.168.3.60'; closeDialog();
      beginPacket('request', 260, game.config.worldWidth - 60, 1.2, 'challenge-missing'); return;
    }
    if (id === 'challenge-outdated') {
      if (game.cache.get('192.168.3.70')?.status === 'stale') {
        game.cache.delete('192.168.3.70');
        game.log.push('Forgotten Cache: removed the known-stale .70 mapping.');
      }
      game.pendingChallenge = 'outdated'; game.targetIp = '192.168.3.70'; closeDialog();
      beginPacket('request', 260, game.config.worldWidth - 60, 1.2, 'challenge-outdated'); return;
    }
    if (id.startsWith('wrong-')) {
      const reason = id === 'wrong-valid' ? 'This entry is valid. Reusing it avoids an unnecessary broadcast.' : id === 'wrong-missing' ? 'There is no destination MAC to put in the frame yet. Resolve the address first.' : 'The stored value is known to be stale. Remove it and resolve the current endpoint again.';
      game.lastFeedback = reason;
      nova(reason);
      showToast(reason);
      return;
    }
    if (id === 'final-link') {
      closeDialog(); beginPacket('data', 260, 760, 1.25, 'c3-final'); return;
    }
  }

  function beginPacket(kind, fromX, toX, duration, purpose) {
    game.packet = { kind, fromX, toX, duration, elapsed: 0, purpose };
    game.mode = 'playing';
    keys.clear();
    setObjective();
    if (kind === 'request') {
      game.requestStarted = true;
      showToast('ARP REQUEST BROADCAST · EVERY LOCAL HOST RECEIVES IT');
    } else if (kind === 'reply') {
      showToast('ARP REPLY · MATCHING HOST RESPONDS TO PC-A');
    } else showToast('ETHERNET FRAME · DESTINATION MAC RESOLVED');
  }

  function finishPacket(packet) {
    game.packet = null;
    if (packet.kind === 'request') {
      game.requestDone = true;
      if (packet.purpose === 'c3-missing') nova('The .30 request reached the local network. Inspect PC-C; only the endpoint that owns the requested IP should reply.');
      else if (packet.purpose === 'c3-stale') nova('The request has been broadcast. Inspect PC-D to confirm its current MAC address.');
      else if (packet.purpose === 'challenge-missing' || packet.purpose === 'challenge-outdated') {
        const type = packet.purpose.endsWith('missing') ? 'missing' : 'outdated';
        const fromX = type === 'missing' ? 2810 : 3150;
        beginPacket('reply', fromX, 260, 1, `challenge-${type}-reply`);
      } else nova('Every computer on this local network received the broadcast. Check the IP on each host; only PC-B owns .20.');
    } else if (packet.kind === 'reply') {
      game.learned = true;
      game.requestDone = false;
      if (packet.purpose === 'c2') {
        game.stage = 4;
        game.cache.set('192.168.1.20', { mac: 'BB:BB:BB:BB:BB:20', status: 'valid' });
        game.log.push('PC-B replied: 192.168.1.20 → BB:BB:BB:BB:BB:20');
        nova('PC-A received PC-B’s reply and recorded the IP-to-MAC mapping in its ARP Cache.');
      } else if (packet.purpose === 'c3-missing') {
        game.stage = Math.max(game.stage, 4); game.missingDone = true;
        game.cache.set('192.168.3.30', { mac: 'CC:CC:CC:CC:CC:30', status: 'valid' });
        game.log.push('Added .30 mapping after the ARP Reply.');
        nova('PC-A stored the new .30 mapping. The next frame can use this MAC.');
        afterChallenge();
      } else if (packet.purpose === 'c3-stale') {
        game.stage = Math.max(game.stage, 5); game.staleDone = true;
        game.cache.set('192.168.3.40', { mac: 'DD:DD:DD:DD:DD:40', status: 'valid' });
        game.log.push('Updated .40 mapping with the current reply.');
        nova('The old mapping was removed; the current .40 mapping is now saved. Entry lifetimes vary across systems.');
        afterChallenge();
      } else if (packet.purpose === 'challenge-missing-reply' || packet.purpose === 'challenge-outdated-reply') {
        const type = packet.purpose.includes('missing') ? 'missing' : 'outdated';
        const resolvedIp = type === 'missing' ? '192.168.3.60' : '192.168.3.70';
        const resolvedMac = type === 'missing' ? '66:66:66:66:66:60' : '77:77:77:77:77:70';
        game.cache.set(resolvedIp, { mac: resolvedMac, status: 'valid' });
        game.challengeDone.add(type);
        game.log.push(`Forgotten Cache: ARP Reply resolved ${resolvedIp} to ${resolvedMac}.`);
        game.pendingChallenge = null;
        afterChallenge();
      }
      setObjective();
    } else if (packet.purpose === 'c2') {
      game.stage = 6;
      setObjective();
      finishChapter(2, 'The Broadcast Mystery', 'PC-A broadcast an ARP Request, only PC-B replied, and the learned MAC was used to deliver an Ethernet frame.');
    } else if (packet.purpose === 'c3-final') {
      finishChapter(3, 'The Device That Answered', 'PC-A reused valid mappings, resolved a missing entry, replaced a stale entry, and restored the final local link.');
    } else if (packet.purpose === 'cache-hit') {
      game.quickDone = true;
      game.stage = Math.max(game.stage, 3);
      game.log.push('Ethernet frame sent using the cached .20 MAC; no ARP Request was sent.');
      setObjective();
      showToast('CACHE HIT · FRAME SENT WITHOUT A NEW BROADCAST');
      afterChallenge();
    } else if (packet.purpose === 'challenge-cache-hit') {
      game.challengeDone.add('valid');
      game.log.push('Forgotten Cache: reused valid PC-X entry, no ARP Request.');
      afterChallenge();
      showToast('VALID ENTRY USED · NO ARP REQUEST');
    }
  }

  function afterChallenge() {
    if (game.challengeDone.size === 3) {
      const coreMissionsDone = game.quickDone && game.missingDone && game.staleDone;
      if (!coreMissionsDone) {
        showToast('FORGOTTEN CACHE COMPLETE · FINISH THE .30 AND .40 ADDRESS CHECKS');
        return;
      }
      game.stage = 6;
      setObjective();
      showToast('FORGOTTEN CACHE COMPLETE · ALL THREE ENTRY STATES RESOLVED');
    }
  }

  function finishChapter(chapter, name, summary) {
    game.mode = 'complete';
    game.active = true;
    const session = readSession();
    session.mode = 'complete';
    session.chapter = chapter;
    saveSession(session);
    appendHistory({ chapter, sessionId: session.sessionId, status: 'complete', completedAt: Date.now() });
    complete(chapter);
    document.getElementById('chapterFinishKicker').textContent = `CHAPTER ${String(chapter).padStart(2, '0')} COMPLETE · CASE CLOSED`;
    const headline = chapter === 2 ? 'Broadcast Mystery' : 'Device That Answered';
    document.getElementById('chapterFinishTitle').innerHTML = `${headline}<br><em>resolved.</em>`;
    document.getElementById('chapterFinishCopy').textContent = summary;
    document.getElementById('chapterFinishScreen').hidden = false;
    document.getElementById('gameHud').hidden = true;
    document.getElementById('sceneCaption').hidden = true;
    dialog.hidden = true;
  }

  function showInventory() {
    const rows = [...game.log];
    for (const [ip, entry] of game.cache.entries()) rows.push(`ARP cache: ${ip} → ${entry.mac} (${entry.status})`);
    const content = rows.length
      ? `<ol class="field-evidence">${rows.map((item) => `<li>${item}</li>`).join('')}</ol>`
      : '<p>No evidence recorded yet. Inspect a workstation, cache terminal, or network station.</p>';
    showDialog('Field notebook', content, [{ id: 'close', label: 'RETURN TO SCENE' }], 'I · COLLECTED EVIDENCE');
  }

  function interact() {
    if (!game || !game.active || game.mode !== 'playing' || game.packet) return;
    const target = promptTarget();
    if (!target) return;
    if (game.requestDone && target.type !== 'device') return;
    if (target.type === 'device') inspectDevice(target.ref);
    else interactObject(target.ref);
  }

  function hint() {
    if (!game || !game.active || game.mode !== 'playing') return;
    if (game.chapter === 2) {
      const messages = [
        'Start with PC-A. Its destination IP is known, but its destination MAC is not.',
        'The ARP Request terminal can ask the local network. Watch the Ethernet destination on the request.',
        'Every local host receives the request. Compare each host’s IP; non-matches stay silent.',
        'PC-B’s reply gives PC-A the destination MAC. Then return to the communication console.',
        'Use the newly learned MAC as the Ethernet frame destination.'
      ];
      nova(messages[Math.min(game.stage - 1, messages.length - 1)]);
    } else {
      const messages = [
        'Inspect the cache before trying to send. The table distinguishes valid, missing, and known-stale entries.',
        'A valid mapping can be reused without a new broadcast.',
        'A cache miss means the destination MAC is unknown. Resolve the .30 address with ARP.',
        'Remove the known stale .40 mapping before asking for the current address.',
        'The Forgotten Cache room has one valid, one missing, and one outdated record. Use a different action for each.',
        'The final link check is open after all three challenge records have been handled.'
      ];
      nova(messages[Math.min(game.stage - 1, messages.length - 1)]);
    }
  }

  function move(delta) {
    const p = game.player;
    const direction = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
    p.vx = direction * SPEED;
    if (direction) p.facing = direction;
    p.x = Math.max(12, Math.min(game.config.worldWidth - PLAYER_W - 12, p.x + p.vx * delta));
    const oldBottom = p.y + PLAYER_H;
    p.vy += GRAVITY * delta;
    p.y += p.vy * delta;
    p.grounded = false;
    const platforms = [{ x: 0, y: FLOOR, width: game.config.worldWidth, height: 100 }, { x: 620, y: 380, width: 150, height: 14 }, { x: 1710, y: 390, width: 170, height: 14 }, { x: 2580, y: 370, width: 160, height: 14 }];
    for (const platform of platforms) {
      const overlap = p.x + PLAYER_W > platform.x && p.x < platform.x + platform.width;
      if (overlap && p.vy >= 0 && oldBottom <= platform.y && p.y + PLAYER_H >= platform.y) {
        p.y = platform.y - PLAYER_H; p.vy = 0; p.grounded = true;
      }
    }
    p.frame += Math.abs(p.vx) * delta * .045;
    const target = Math.max(0, Math.min(game.config.worldWidth - game.width, p.x - game.width * .42));
    game.camera += (target - game.camera) * Math.min(1, delta * 6);
  }

  function requestReached(x) {
    if (game.packet?.kind !== 'request') return false;
    const firstX = game.devices[0].x;
    const lastX = game.devices[game.devices.length - 1].x;
    const lineStart = Math.max(0, firstX - 20);
    const lineEnd = game.chapter === 3 ? game.config.worldWidth - 60 : Math.min(game.config.worldWidth - 60, lastX + 80);
    const progress = Math.min(1, game.packet.elapsed / game.packet.duration);
    const radius = Math.max(game.packet.fromX - lineStart, lineEnd - game.packet.fromX) * progress;
    return x >= Math.max(lineStart, game.packet.fromX - radius) && x <= Math.min(lineEnd, game.packet.fromX + radius);
  }

  function drawDevice(device) {
    const x = device.x - 56, y = FLOOR - 99;
    ctx.fillStyle = '#b07d59'; ctx.fillRect(x, y + 49, 112, 9);
    ctx.fillStyle = '#8e634a'; ctx.fillRect(x + 8, y + 58, 8, 41); ctx.fillRect(x + 96, y + 58, 8, 41);
    ctx.fillStyle = '#366e5e'; ctx.fillRect(x + 26, y + 7, 60, 42);
    const isResponding = game.packet?.kind === 'reply' && device.id === game.targetId;
    const hasBroadcast = requestReached(device.x);
    ctx.fillStyle = isResponding ? '#fff1aa' : hasBroadcast ? '#a9edc9' : '#e5f3d4';
    ctx.fillRect(x + 31, y + 12, 50, 32);
    ctx.fillStyle = '#70b18a'; ctx.fillRect(x + 39, y + 19, 33, 3); ctx.fillRect(x + 39, y + 26, 24, 2); ctx.fillRect(x + 39, y + 32, 29, 2);
    ctx.fillStyle = '#d7e2c2'; ctx.fillRect(x + 37, y + 59, 39, 3); ctx.fillRect(x + 45, y + 64, 24, 2);
    ctx.fillStyle = isResponding ? '#f0ae64' : '#d6a86f'; ctx.beginPath(); ctx.ellipse(x + 95, y + 45, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#315f4d'; ctx.font = 'bold 10px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(device.name, device.x, y - 10);
    ctx.fillStyle = '#6f8e7f'; ctx.font = '7px "DejaVu Sans Mono", monospace'; ctx.fillText(device.ip, device.x, y + 112);
    if (game.chapter === 2 && game.requestDone && device.ip !== game.targetIp) {
      ctx.fillStyle = '#698776'; ctx.font = '6px "DejaVu Sans Mono", monospace'; ctx.fillText('NO REPLY', device.x, y + 124);
    }
    if (game.chapter === 2 && game.requestDone && device.ip === game.targetIp) {
      ctx.fillStyle = '#d87361'; ctx.font = '6px "DejaVu Sans Mono", monospace'; ctx.fillText('MATCH · REPLY', device.x, y + 124);
    }
  }

  function drawObject(object) {
    const x = object.x;
    if (object.type === 'switch') {
      ctx.fillStyle = '#356c5e'; ctx.fillRect(x - 71, FLOOR - 146, 142, 52);
      ctx.fillStyle = '#d5efcb'; ctx.fillRect(x - 64, FLOOR - 139, 128, 38);
      ctx.fillStyle = '#376c5c'; ctx.font = 'bold 9px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText('NEXUS SWITCH', x, FLOOR - 119);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = game.packet?.kind === 'request' ? '#f2c56b' : '#76b993'; ctx.fillRect(x - 46 + i * 18, FLOOR - 108, 8, 4); }
      return;
    }
    const color = object.type === 'communication' || object.type === 'final' ? '#df916d' : '#4d8c70';
    ctx.fillStyle = '#9b7856'; ctx.fillRect(x - 45, FLOOR - 8, 90, 8);
    ctx.fillStyle = '#8e634a'; ctx.fillRect(x - 38, FLOOR, 7, 24); ctx.fillRect(x + 30, FLOOR, 7, 24);
    ctx.fillStyle = '#356c5e'; ctx.fillRect(x - 32, FLOOR - 76, 64, 64);
    ctx.fillStyle = '#e3f1d7'; ctx.fillRect(x - 26, FLOOR - 70, 52, 45);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, FLOOR - 50, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#315f4d'; ctx.font = '7px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(object.name, x, FLOOR - 89);
    if (object.type === 'communication' || object.type === 'final') {
      ctx.fillStyle = '#f3e5b7'; ctx.fillRect(x - 19, FLOOR - 18, 38, 6);
    }
  }

  function drawLab() {
    const gradient = ctx.createLinearGradient(0, 0, 0, game.height);
    gradient.addColorStop(0, game.chapter === 2 ? '#a6dce1' : '#b5dccc');
    gradient.addColorStop(.63, game.chapter === 2 ? '#d2ead5' : '#dcebcf');
    gradient.addColorStop(1, '#e8edcf');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, game.width, game.height);
    ctx.save(); ctx.translate(-game.camera * .2, 0);
    for (let x = 0; x < game.config.worldWidth + 250; x += 310) {
      ctx.fillStyle = game.chapter === 2 ? '#e5f1de' : '#e1efdc'; ctx.fillRect(x, 58, 235, 210);
      ctx.fillStyle = game.chapter === 2 ? '#b7dfdd' : '#c0e0cb'; ctx.fillRect(x + 12, 74, 211, 135);
      ctx.strokeStyle = '#8cbcae'; ctx.lineWidth = 4; ctx.strokeRect(x + 10, 72, 215, 140);
      ctx.fillStyle = '#f1f3dc'; ctx.fillRect(x + 18, 80, 199, 119);
      ctx.strokeStyle = '#a4cdb9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 118, 80); ctx.lineTo(x + 118, 199); ctx.stroke();
      ctx.fillStyle = '#fff1c8'; ctx.beginPath(); ctx.arc(x + 176, 105, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = game.chapter === 2 ? '#8bb9a4' : '#82b49a'; ctx.fillRect(x + 18, 239, 199, 9);
      ctx.fillStyle = '#9a7655'; ctx.fillRect(x + 40, 310, 154, 7);
      for (let j = 0; j < 3; j++) { ctx.fillStyle = '#7baa85'; ctx.fillRect(x + 52 + j * 15, 280, 4, 30); }
    }
    ctx.restore();
    ctx.fillStyle = '#d2e6cf'; ctx.fillRect(0, FLOOR - 174, game.width, 174);
    ctx.strokeStyle = '#a9cdb5'; ctx.lineWidth = 1;
    for (let x = -game.camera % 84; x < game.width; x += 84) { ctx.beginPath(); ctx.moveTo(x, FLOOR - 174); ctx.lineTo(x, FLOOR); ctx.stroke(); }
    ctx.fillStyle = '#a3cbb3'; ctx.fillRect(0, FLOOR, game.width, 7);
    ctx.fillStyle = '#bfd6ba'; ctx.fillRect(0, FLOOR + 7, game.width, game.height - FLOOR - 7);
    ctx.save(); ctx.translate(-game.camera, 0);
    for (const object of game.config.objects) drawObject(object);
    for (const device of game.devices) drawDevice(device);
    drawNetworkConnections();
    drawPlayer();
    ctx.restore();
  }

  function drawNetworkConnections() {
    const y = FLOOR - 156;
    const firstDeviceX = game.devices[0].x;
    const lastDeviceX = game.devices[game.devices.length - 1].x;
    const lineStart = Math.max(0, firstDeviceX - 20);
    const lineEnd = game.chapter === 3 ? game.config.worldWidth - 60 : Math.min(game.config.worldWidth - 60, lastDeviceX + 80);
    ctx.strokeStyle = '#5da687'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(lineStart, y); ctx.lineTo(lineEnd, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#4b856c'; ctx.font = '7px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(game.chapter === 2 ? 'LOCAL NETWORK · ETHERNET' : 'OPERATIONS LAN · CACHE RESOLUTION', (lineStart + lineEnd) / 2, y - 8);
    for (const device of game.devices) {
      ctx.strokeStyle = game.packet?.kind === 'request' ? '#e2a947' : '#72a98d';
      ctx.beginPath(); ctx.moveTo(device.x, y); ctx.lineTo(device.x, FLOOR - 100); ctx.stroke();
    }
    if (game.packet) {
      const { kind, fromX, toX, elapsed, duration } = game.packet;
      const t = Math.min(1, elapsed / duration);
      if (kind === 'request') {
        const radius = Math.max(fromX - lineStart, lineEnd - fromX) * t;
        const left = Math.max(lineStart, fromX - radius);
        const right = Math.min(lineEnd, fromX + radius);
        ctx.strokeStyle = '#f1a94d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
        for (const device of game.devices) {
          if (device.x >= left && device.x <= right) { ctx.fillStyle = '#f3c964'; ctx.beginPath(); ctx.arc(device.x, y, 7 + Math.sin(game.elapsed * 10) * 2, 0, Math.PI * 2); ctx.fill(); }
        }
        for (const object of game.config.objects.filter((item) => item.type === 'challenge')) {
          if (object.x >= left && object.x <= right) { ctx.fillStyle = '#f3c964'; ctx.beginPath(); ctx.arc(object.x, y, 6 + Math.sin(game.elapsed * 10) * 2, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.fillStyle = '#fff7dc'; ctx.font = '8px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'left';
        ctx.fillText(`FF:FF:FF:FF:FF:FF · WHO HAS ${game.targetIp}?`, Math.max(lineStart + 8, Math.min(fromX + 8, lineEnd - 330)), y - 13);
      } else {
        const x = fromX + (toX - fromX) * t;
        ctx.strokeStyle = kind === 'reply' ? '#3d9879' : '#e28768'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fromX, y); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = kind === 'reply' ? '#3d9879' : '#e28768'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff7dc'; ctx.font = '8px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'left';
        const endpointMac = game.devices.find((device) => device.ip === game.targetIp)?.mac || ({
          '192.168.3.50': '55:55:55:55:55:50',
          '192.168.3.60': '66:66:66:66:66:60',
          '192.168.3.70': '77:77:77:77:77:70'
        })[game.targetIp] || 'UNKNOWN';
        const label = kind === 'reply'
          ? `UNICAST ARP REPLY · ${game.targetIp} → ${endpointMac}`
          : `ETHERNET FRAME · DST ${endpointMac}`;
        ctx.fillText(label, Math.min(lineEnd - 300, x + 10), y - 13);
      }
    }
  }

  function drawPlayer() {
    const p = game.player;
    const stride = Math.abs(p.vx) > 0 && p.grounded ? Math.sin(p.frame) * 5 : 0;
    ctx.save(); ctx.translate(p.x + PLAYER_W / 2, p.y); ctx.scale(p.facing, 1);
    ctx.fillStyle = '#335b4d'; ctx.beginPath(); ctx.ellipse(0, PLAYER_H - 2, 17, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c98267'; ctx.beginPath(); ctx.arc(0, 9, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#274f45'; ctx.beginPath(); ctx.arc(-1, 6, 10, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d7f274'; ctx.fillRect(-6, 8, 12, 3);
    ctx.fillStyle = '#f2c56b'; ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(10, 20); ctx.lineTo(12, 38); ctx.lineTo(-11, 38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#315c4d'; ctx.fillRect(-11, 37, 22, 3); ctx.strokeStyle = '#315c4d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 39); ctx.lineTo(-7 + stride, 47); ctx.moveTo(6, 39); ctx.lineTo(7 - stride, 47); ctx.stroke(); ctx.restore();
  }

  function beginPacket(kind, fromX, toX, duration, purpose) {
    game.packet = { kind, fromX, toX, duration, elapsed: 0, purpose };
  }

  function tick(timestamp) {
    if (!game?.active) return;
    const delta = Math.min((timestamp - (game.lastTime || timestamp)) / 1000, .04);
    game.lastTime = timestamp; game.elapsed += delta;
    if (game.mode === 'playing') {
      move(delta); updatePrompt();
      if (game.packet) {
        game.packet.elapsed += delta;
        if (game.packet.elapsed >= game.packet.duration) finishPacket(game.packet);
      }
    }
    drawLab();
    rafId = requestAnimationFrame(tick);
  }

  function onAction(event) {
    const button = event.target.closest('[data-extra-action]');
    if (button) handleAction(button.dataset.extraAction);
  }
  dialogActions.addEventListener('click', onAction);

  function onKeyDown(event) {
    if (!game?.active) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowLeft', 'ArrowRight', ' ', 'ArrowUp'].includes(event.key)) event.preventDefault();
    if (event.key === 'Escape') {
      if (game.mode === 'dialog') closeDialog();
      else if (game.mode === 'nova') closeNova();
      else if (game.mode === 'playing') pauseGame();
      return;
    }
    if (game.mode !== 'playing') return;
    if (key === 'e' && !event.repeat) interact();
    else if (key === 'h' && !event.repeat) hint();
    else if (key === 'i' && !event.repeat) showInventory();
    else if ((event.key === ' ' || event.key === 'ArrowUp') && !event.repeat && game.player.grounded) {
      game.player.vy = -JUMP; game.player.grounded = false;
    }
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(key)) keys.add(key);
  }
  function onKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
  }

  function closeNova() {
    window.clearTimeout(game.novaTimer);
    document.getElementById('novaPanel').hidden = true;
    if (game.mode === 'nova') {
      game.mode = 'playing';
      updatePrompt();
    }
  }

  window.addEventListener('arp-extra-chapter-start', (event) => startChapter(Number(event.detail.chapter)));
  window.addEventListener('arp-extra-chapter-brief', (event) => {
    const chapter = Number(event.detail.chapter);
    const briefing = chapter === 2
      ? ['CASE 02 · THE BROADCAST MYSTERY', 'The Broadcast Mystery', 'Several computers share one local network. PC-A knows PC-B’s IP, but must discover its MAC before sending a frame.', '“Watch the request travel to every host. Only the computer that owns the target IP should answer.”']
      : ['CASE 03 · THE DEVICE THAT ANSWERED', 'The Device That Answered', 'Some links are already in PC-A’s ARP Cache, one is missing, and another is known to be stale. Restore the network without unnecessary requests.', '“A cache can save time, but not every stored mapping is still trustworthy.”'];
    document.getElementById('extraBriefKicker').textContent = `NEXUS CYBER SYSTEMS · ${briefing[0]}`;
    document.getElementById('extraBriefTitle').textContent = briefing[1];
    document.getElementById('extraBriefCopy').textContent = briefing[2];
    document.getElementById('extraBriefNova').innerHTML = `<b>NOVA · FIELD ASSISTANT</b><br>${briefing[3]}`;
  });
  window.addEventListener('arp-extra-chapter-stop', () => { if (game) game.active = false; });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => keys.clear());
  window.addEventListener('resize', resize);
  document.querySelector('#novaPanel [data-close]').addEventListener('click', closeNova);

  refreshSelection();
})();
