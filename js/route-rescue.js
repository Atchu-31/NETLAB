
/* ============================================================
   PATHFINDER — Dijkstra Interactive Visualiser
   NETLAB · Unit 3 · Shortest Path Algorithm
   ============================================================ */
(() => {
'use strict';

// ── Reused algorithm core ─────────────────────────────────────────────────────
function dijkstra(graph, source) {
  const dist = {}, prev = {};
  graph.nodes.forEach(n => { dist[n] = Infinity; prev[n] = null; });
  dist[source] = 0;
  const unvisited = new Set(graph.nodes);
  const steps = [];
  while (unvisited.size > 0) {
    let u = null;
    unvisited.forEach(n => { if (u === null || dist[n] < dist[u]) u = n; });
    if (dist[u] === Infinity) break;
    steps.push({ action: 'select', node: u,
      dist: { ...dist }, prev: { ...prev } });
    unvisited.delete(u);
    const nbrs = graph.edges
      .filter(e => e.u === u || e.v === u)
      .map(e => ({ node: e.u === u ? e.v : e.u, cost: e.cost }))
      .filter(nb => unvisited.has(nb.node));
    nbrs.forEach(nb => {
      const alt = dist[u] + nb.cost;
      if (alt < dist[nb.node]) {
        dist[nb.node] = alt;
        prev[nb.node] = u;
        steps.push({ action: 'update', node: nb.node, via: u,
          cost: nb.cost, newDist: alt,
          dist: { ...dist }, prev: { ...prev } });
      }
    });
    steps.push({ action: 'visited', node: u,
      dist: { ...dist }, prev: { ...prev } });
  }
  return { dist, prev, steps };
}

function reconstructPath(prev, dest) {
  const path = []; let cur = dest;
  while (cur !== null) { path.unshift(cur); cur = prev[cur]; }
  return path;
}

function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

function buildRandomGraph() {
  // 6-node graph, always connected, meaningful alternative paths
  const nodes = ['SRC', 'P', 'Q', 'R', 'S', 'DST'];
  let edges;
  // Regenerate until shortest path is not trivially obvious
  do {
    edges = [
      { u: 'SRC', v: 'P',   cost: rnd(2, 8) },
      { u: 'SRC', v: 'Q',   cost: rnd(3, 9) },
      { u: 'P',   v: 'R',   cost: rnd(1, 6) },
      { u: 'Q',   v: 'R',   cost: rnd(2, 7) },
      { u: 'P',   v: 'S',   cost: rnd(4, 10) },
      { u: 'Q',   v: 'S',   cost: rnd(1, 4) },
      { u: 'R',   v: 'DST', cost: rnd(1, 5) },
      { u: 'S',   v: 'DST', cost: rnd(2, 6) }
    ];
  } while (!hasAlternativePaths({ nodes, edges, source: 'SRC', dest: 'DST' }));
  return { nodes, edges, source: 'SRC', dest: 'DST' };
}

function hasAlternativePaths(graph) {
  // Ensure at least 2 distinct paths exist SRC→DST
  const paths = findAllPaths(graph, graph.source, graph.dest, 4);
  return paths.length >= 2;
}

function findAllPaths(graph, src, dst, limit) {
  const paths = [];
  function dfs(node, path, visited) {
    if (node === dst) { paths.push([...path]); return; }
    if (paths.length >= limit) return;
    graph.edges.forEach(e => {
      const next = e.u === node ? e.v : (e.v === node ? e.u : null);
      if (next && !visited.has(next)) {
        visited.add(next); dfs(next, [...path, next], visited); visited.delete(next);
      }
    });
  }
  dfs(src, [src], new Set([src]));
  return paths;
}

// ── Fixed learn-mode graph ────────────────────────────────────────────────────
const LEARN_GRAPH = {
  nodes: ['SRC', 'A', 'B', 'C', 'DST'],
  edges: [
    { u: 'SRC', v: 'A',   cost: 4 },
    { u: 'SRC', v: 'B',   cost: 7 },
    { u: 'A',   v: 'C',   cost: 3 },
    { u: 'B',   v: 'C',   cost: 2 },
    { u: 'A',   v: 'DST', cost: 9 },
    { u: 'C',   v: 'DST', cost: 1 }
  ],
  source: 'SRC', dest: 'DST'
};

// ── DOM refs ──────────────────────────────────────────────────────────────────
const canvas  = document.getElementById('pfCanvas');
const ctx     = canvas.getContext('2d');
const $ = id => document.getElementById(id);

const el = {
  status:       $('pfStatus'),
  stageBadge:   $('stageBadge'),
  distBody:     $('distBody'),
  iterLabel:    $('iterLabel'),
  stepLabel:    $('stepLabel'),
  stepText:     $('stepText'),
  learnCtrl:    $('learnControls'),
  chalCtrl:     $('challengeControls'),
  btnPrev:      $('btnPrev'),
  btnNext:      $('btnNext'),
  btnAuto:      $('btnAuto'),
  btnReset:     $('btnReset'),
  btnConfirm:   $('btnConfirm'),
  btnChalReset: $('btnChalReset'),
  btnLearnMode: $('btnLearnMode'),
  btnChalMode:  $('btnChalMode'),
  btnRef:       $('btnRef'),
  footerMode:   $('pfFooterMode'),
  toast:        $('pfToast'),
  // overlays
  oTitle:       $('overlayTitle'),
  oStage:       $('overlayStage'),
  oComplete:    $('overlayStageComplete'),
  oResult:      $('overlayResult'),
  oRef:         $('overlayRef'),
  stageEyebrow: $('stageEyebrow'),
  stageTitle:   $('stageTitle'),
  stageDesc:    $('stageDesc'),
  stageObjs:    $('stageObjectives'),
  completeEyebrow: $('completeEyebrow'),
  completeTitle:   $('completeTitle'),
  completeDesc:    $('completeDesc'),
  resultSeal:   $('resultSeal'),
  resultEyebrow:$('resultEyebrow'),
  resultTitle:  $('resultTitle'),
  resultPath:   $('resultPath'),
  resultStats:  $('resultStats'),
  resultExplain:$('resultExplain'),
};

// ── App state ─────────────────────────────────────────────────────────────────
const S = {
  mode:        'learn',   // 'learn' | 'challenge'
  stage:       1,         // 1 | 2 | 3
  graph:       LEARN_GRAPH,
  nodePos:     {},        // name → {x,y}
  // algorithm
  steps:       [],
  stepIdx:     0,
  algoResult:  null,
  autoTimer:   null,
  // animation
  elapsed:     0,
  lastTs:      0,
  packetAnim:  null,      // {path, segIdx, t, done}
  nodeAnim:    {},        // name → {scale, glow}
  edgeAnim:    {},        // 'u-v' → {highlight, t}
  // challenge
  chalGraph:   null,
  chalResult:  null,
  chalVisited: new Set(),
  chalDist:    {},
  chalPrev:    {},
  chalCurrent: null,
  chalDone:    false,
  chalSelected:null,
  chalFeedback:null,
  // canvas
  W: 0, H: 0, dpr: 1,
  // hover
  hoverNode: null,
};

// ── Canvas resize ─────────────────────────────────────────────────────────────
function resize() {
  const wrap = canvas.parentElement;
  const rect = wrap.getBoundingClientRect();
  S.dpr = Math.min(window.devicePixelRatio || 1, 2);
  S.W = rect.width; S.H = rect.height;
  canvas.width  = Math.round(rect.width  * S.dpr);
  canvas.height = Math.round(rect.height * S.dpr);
  ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  layoutNodes();
}

// ── Node layout ───────────────────────────────────────────────────────────────
function layoutNodes() {
  const g = S.graph;
  const cx = S.W / 2, cy = S.H / 2;
  const n = g.nodes.length;
  // Place source left, dest right, others in between in a layered layout
  const pos = {};
  if (n === 5) {
    // LEARN_GRAPH: SRC A B C DST
    pos['SRC'] = { x: cx * 0.22, y: cy };
    pos['A']   = { x: cx * 0.80, y: cy * 0.45 };
    pos['B']   = { x: cx * 0.80, y: cy * 1.55 };
    pos['C']   = { x: cx * 1.35, y: cy };
    pos['DST'] = { x: cx * 1.78, y: cy };
  } else {
    // 6-node random: SRC P Q R S DST
    pos['SRC'] = { x: cx * 0.18, y: cy };
    pos['P']   = { x: cx * 0.72, y: cy * 0.42 };
    pos['Q']   = { x: cx * 0.72, y: cy * 1.58 };
    pos['R']   = { x: cx * 1.28, y: cy * 0.42 };
    pos['S']   = { x: cx * 1.28, y: cy * 1.58 };
    pos['DST'] = { x: cx * 1.82, y: cy };
  }
  S.nodePos = pos;
}

// ── Overlay helpers ───────────────────────────────────────────────────────────
function showOverlay(id) {
  ['oTitle','oStage','oComplete','oResult','oRef'].forEach(k => {
    el[k].hidden = (k !== id);
  });
}
function hideAllOverlays() {
  ['oTitle','oStage','oComplete','oResult','oRef'].forEach(k => { el[k].hidden = true; });
}

// ── Toast ─────────────────────────────────────────────────────────────────────
let toastTimer = 0;
function toast(msg) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2600);
}

// ── Status bar ────────────────────────────────────────────────────────────────
function setStatus(txt) {
  el.status.innerHTML = '<span class="pf-dot"></span> ' + txt;
}

// ── Stage badge + footer ──────────────────────────────────────────────────────
const STAGE_NAMES = ['', 'UNDERSTAND THE NETWORK', 'MASTER DIJKSTRA', 'FINAL ROUTING CHALLENGE'];
function updateBadge() {
  const modeLabel = S.mode === 'learn' ? 'LEARN' : 'CHALLENGE';
  el.stageBadge.textContent = 'STAGE ' + S.stage + ' · ' + STAGE_NAMES[S.stage];
  el.footerMode.textContent = modeLabel + ' MODE · STAGE ' + S.stage;
}

// ── Distance table render ─────────────────────────────────────────────────────
function renderDistTable(dist, prev, visited, current, updatedNode, pathNodes) {
  const g = S.graph;
  el.distBody.innerHTML = g.nodes.map(n => {
    const d = dist[n];
    const p = prev[n];
    const isSrc  = n === g.source;
    const isCur  = n === current;
    const isVis  = visited.has(n);
    const isUpd  = n === updatedNode;
    const isPath = pathNodes && pathNodes.includes(n);
    let cls = '';
    if (isPath)     cls = 'dt-path';
    else if (isCur) cls = 'dt-current';
    else if (isUpd) cls = 'dt-updated';
    else if (isVis) cls = 'dt-visited';
    else if (isSrc) cls = 'dt-source';
    const badge = isVis
      ? '<span class="dt-badge vis">DONE</span>'
      : isCur ? '<span class="dt-badge">NOW</span>' : '';
    return '<tr class="' + cls + '">'
      + '<td>' + n + '</td>'
      + '<td>' + (d === Infinity ? '&infin;' : d) + '</td>'
      + '<td>' + (p || '&mdash;') + '</td>'
      + '<td>' + badge + '</td>'
      + '</tr>';
  }).join('');
}

// ── Step explanation text ─────────────────────────────────────────────────────
function stepExplain(step, stepIdx, totalSteps) {
  if (!step) {
    const path = reconstructPath(S.algoResult.prev, S.graph.dest);
    const cost = S.algoResult.dist[S.graph.dest];
    el.stepLabel.textContent = 'COMPLETE';
    el.stepText.innerHTML =
      '<strong>Algorithm finished.</strong> Shortest path: <strong>' +
      path.join(' &rarr; ') + '</strong> with total cost <strong>' + cost + '</strong>.<br>' +
      'The predecessor chain traces back from ' + S.graph.dest + ' to ' + S.graph.source + '.';
    return;
  }
  el.iterLabel.textContent = 'STEP ' + stepIdx + ' / ' + totalSteps;
  if (step.action === 'select') {
    el.stepLabel.textContent = 'SELECT MINIMUM';
    el.stepText.innerHTML =
      'Pick the <strong>unvisited node with the smallest tentative distance</strong>.<br>' +
      'Selected: <strong>' + step.node + '</strong> (dist = ' +
      (step.dist[step.node] === Infinity ? '&infin;' : step.dist[step.node]) + ').<br>' +
      'We always expand the cheapest known node next — this is the greedy choice that guarantees optimality.';
  } else if (step.action === 'update') {
    el.stepLabel.textContent = 'RELAX EDGE';
    el.stepText.innerHTML =
      '<strong>Relaxing edge ' + step.via + ' &rarr; ' + step.node + '</strong> (weight ' + step.cost + ').<br>' +
      '<code>dist[' + step.via + '] + ' + step.cost + ' = ' + step.newDist + '</code> &lt; previous distance.<br>' +
      'Update: <strong>dist[' + step.node + '] = ' + step.newDist + '</strong>, prev[' + step.node + '] = ' + step.via + '.';
  } else if (step.action === 'visited') {
    el.stepLabel.textContent = 'MARK VISITED';
    el.stepText.innerHTML =
      '<strong>' + step.node + '</strong> is now finalised.<br>' +
      'Its shortest distance (' + step.dist[step.node] + ') is confirmed and will not change.<br>' +
      'Visited nodes are never re-examined.';
  }
}

// ── Stage-2-complete guard ───────────────────────────────────────────────────
let stage2CompleteFired = false;

// ── Init step 0 ───────────────────────────────────────────────────────────────
function initStep0() {
  const g = S.graph;
  const dist = Object.fromEntries(g.nodes.map(n => [n, n === g.source ? 0 : Infinity]));
  const prev = Object.fromEntries(g.nodes.map(n => [n, null]));
  el.iterLabel.textContent = 'STEP 0';
  el.stepLabel.textContent = 'INITIALISE';
  el.stepText.innerHTML =
    'Set <code>dist[' + g.source + '] = 0</code>. All other nodes start at <code>&infin;</code>.<br>' +
    'The source is distance 0 from itself. We have not yet explored any edges.';
  renderDistTable(dist, prev, new Set(), null, null, null);
}

// ── Learn mode step navigation ────────────────────────────────────────────────
function getStateAtStep(idx) {
  if (idx === 0) {
    const g = S.graph;
    return {
      dist: Object.fromEntries(g.nodes.map(n => [n, n === g.source ? 0 : Infinity])),
      prev: Object.fromEntries(g.nodes.map(n => [n, null])),
      visited: new Set(),
      current: null,
      updated: null
    };
  }
  // Clamp to valid range — idx may equal steps.length (algorithm complete state)
  const clampedIdx = Math.min(idx, S.steps.length);
  const step = S.steps[clampedIdx - 1];
  const visited = new Set();
  for (let i = 0; i < clampedIdx; i++) {
    if (S.steps[i] && S.steps[i].action === 'visited') visited.add(S.steps[i].node);
  }
  return {
    dist: step.dist,
    prev: step.prev,
    visited,
    current: step.action === 'select' ? step.node : null,
    updated: step.action === 'update' ? step.node : null
  };
}

function applyLearnStep() {
  const idx = S.stepIdx;
  // BUG FIX 1: at idx=0, step is undefined — show INITIALISE, not COMPLETE
  if (idx === 0) {
    initStep0();
    el.btnPrev.disabled = true;
    el.btnNext.disabled = S.steps.length === 0;
    return;
  }
  const st = getStateAtStep(idx);
  const step = S.steps[idx - 1] || null;
  stepExplain(step, idx, S.steps.length);
  // Show path highlight in dist table when complete
  const pathNodes = (idx >= S.steps.length && S.algoResult)
    ? reconstructPath(S.algoResult.prev, S.graph.dest)
    : null;
  renderDistTable(st.dist, st.prev, st.visited, st.current, st.updated, pathNodes);
  el.btnPrev.disabled = idx === 0;
  el.btnNext.disabled = idx >= S.steps.length;
  // Animate node if selected
  if (step && step.action === 'select') triggerNodeAnim(step.node);
  if (step && step.action === 'update') triggerEdgeAnim(step.via, step.node);
  // Check if done — BUG FIX 3: guard against multiple firings
  if (idx >= S.steps.length) {
    el.btnNext.disabled = true;
    el.btnAuto.disabled = true;
    stopAuto();
    if (S.stage === 2 && !stage2CompleteFired) {
      stage2CompleteFired = true;
      setTimeout(showStage2Complete, 800);
    }
  }
}

function stepForward() {
  if (S.stepIdx < S.steps.length) { S.stepIdx++; applyLearnStep(); }
}
function stepBack() {
  if (S.stepIdx > 0) { S.stepIdx--; applyLearnStep(); }
}

let autoInterval = null;
function startAuto() {
  if (autoInterval) return;
  el.btnAuto.textContent = '⏸ PAUSE';
  autoInterval = setInterval(() => {
    if (S.stepIdx >= S.steps.length) { stopAuto(); return; }
    stepForward();
  }, 1200);
}
function stopAuto() {
  clearInterval(autoInterval); autoInterval = null;
  el.btnAuto.textContent = '▶ AUTO';
}
function toggleAuto() {
  if (autoInterval) stopAuto(); else startAuto();
}

function resetLearn() {
  stopAuto();
  S.stepIdx = 0;
  S.packetAnim = null;
  S.nodeAnim = {};
  S.edgeAnim = {};
  el.btnPrev.disabled = true;
  el.btnNext.disabled = false;
  el.btnAuto.disabled = false;
  el.btnAuto.textContent = '▶ AUTO';
  initStep0();
}

// ── Challenge mode ────────────────────────────────────────────────────────────
function initChallenge() {
  const g = S.chalGraph;
  S.chalVisited = new Set();
  S.chalDist    = Object.fromEntries(g.nodes.map(n => [n, n === g.source ? 0 : Infinity]));
  S.chalPrev    = Object.fromEntries(g.nodes.map(n => [n, null]));
  S.chalCurrent = null;
  S.chalDone    = false;
  S.chalSelected = null;
  if (S.chalFeedback) { S.chalFeedback.remove(); S.chalFeedback = null; }
  el.btnConfirm.disabled = true;
  renderDistTable(S.chalDist, S.chalPrev, S.chalVisited, null, null, null);
  el.iterLabel.textContent = 'CHALLENGE';
  el.stepLabel.textContent = 'YOUR TURN';
  el.stepText.innerHTML =
    'Click the <strong>unvisited node with the smallest tentative distance</strong> to select it.<br>' +
    'Then press <strong>CONFIRM SELECTION</strong>.<br>' +
    'Apply Dijkstra\'s algorithm step by step.';
}

function chalSelectNode(name) {
  if (S.chalDone) return;
  if (S.chalVisited.has(name)) {
    showChalFeedback('Node ' + name + ' is already visited. Pick an unvisited node.', 'err');
    return;
  }
  S.chalSelected = name;
  el.btnConfirm.disabled = false;
  el.stepText.innerHTML =
    'Selected: <strong>' + name + '</strong> (dist = ' +
    (S.chalDist[name] === Infinity ? '&infin;' : S.chalDist[name]) + ').<br>' +
    'Is this the unvisited node with the <strong>smallest tentative distance</strong>?<br>' +
    'Press <strong>CONFIRM SELECTION</strong> to proceed.';
  renderDistTable(S.chalDist, S.chalPrev, S.chalVisited, name, null, null);
}

function chalConfirm() {
  const name = S.chalSelected;
  if (!name) return;
  const g = S.chalGraph;
  // Find correct minimum
  let correctMin = null;
  g.nodes.forEach(n => {
    if (!S.chalVisited.has(n)) {
      if (correctMin === null || S.chalDist[n] < S.chalDist[correctMin]) correctMin = n;
    }
  });
  if (S.chalDist[correctMin] === Infinity) {
    showChalFeedback('No reachable unvisited nodes remain. The algorithm is complete.', 'ok');
    finishChallenge(); return;
  }
  if (name !== correctMin) {
    showChalFeedback(
      'Incorrect. ' + name + ' has dist=' + (S.chalDist[name] === Infinity ? '∞' : S.chalDist[name]) +
      ' but ' + correctMin + ' has dist=' + (S.chalDist[correctMin] === Infinity ? '∞' : S.chalDist[correctMin]) +
      '. Always pick the smallest unvisited distance.', 'err');
    S.chalSelected = null;
    el.btnConfirm.disabled = true;
    return;
  }
  // Correct — process node
  S.chalCurrent = name;
  S.chalVisited.add(name);
  triggerNodeAnim(name);
  // Relax neighbours
  const nbrs = g.edges
    .filter(e => e.u === name || e.v === name)
    .map(e => ({ node: e.u === name ? e.v : e.u, cost: e.cost }))
    .filter(nb => !S.chalVisited.has(nb.node));
  let updated = [];
  nbrs.forEach(nb => {
    const alt = S.chalDist[name] + nb.cost;
    if (alt < S.chalDist[nb.node]) {
      S.chalDist[nb.node] = alt;
      S.chalPrev[nb.node] = name;
      updated.push(nb.node);
      triggerEdgeAnim(name, nb.node);
    }
  });
  renderDistTable(S.chalDist, S.chalPrev, S.chalVisited, null, null, null);
  let msg = 'Correct! Processed <strong>' + name + '</strong>. ';
  if (updated.length > 0) {
    msg += 'Updated distances for: <strong>' + updated.join(', ') + '</strong>.';
  } else {
    msg += 'No neighbour distances improved.';
  }
  showChalFeedback(msg, 'ok');
  S.chalSelected = null;
  el.btnConfirm.disabled = true;
  // Check if destination visited
  if (S.chalVisited.has(g.dest)) {
    setTimeout(finishChallenge, 600);
    return;
  }
  // Check if all reachable visited
  const anyLeft = g.nodes.some(n => !S.chalVisited.has(n) && S.chalDist[n] < Infinity);
  if (!anyLeft) { setTimeout(finishChallenge, 600); return; }
  el.stepLabel.textContent = 'YOUR TURN';
  el.stepText.innerHTML =
    'Good. Now pick the next <strong>unvisited node with the smallest tentative distance</strong>.';
}

function showChalFeedback(msg, type) {
  if (!S.chalFeedback) {
    S.chalFeedback = document.createElement('div');
    S.chalFeedback.className = 'pf-chal-feedback';
    el.stepText.after(S.chalFeedback);
  }
  S.chalFeedback.className = 'pf-chal-feedback ' + type;
  S.chalFeedback.innerHTML = msg;
}

function finishChallenge() {
  S.chalDone = true;
  const g = S.chalGraph;
  const path = reconstructPath(S.chalPrev, g.dest);
  const cost = S.chalDist[g.dest];
  if (cost === Infinity) {
    showResult(false, path, cost, g);
    return;
  }
  // Animate packet then show result
  startPacketAnim(path, g);
  setTimeout(() => showResult(true, path, cost, g), path.length * 1400 + 400);
}

// ── Packet animation ──────────────────────────────────────────────────────────
function startPacketAnim(path, graph) {
  const rpos = S.nodePos;
  const waypoints = path.map(n => rpos[n]).filter(Boolean);
  if (waypoints.length < 2) return;
  S.packetAnim = { waypoints, segIdx: 0, t: 0, done: false };
  // Highlight path edges
  for (let i = 0; i < path.length - 1; i++) {
    const key = edgeKey(path[i], path[i+1]);
    S.edgeAnim[key] = { highlight: 1, path: true };
  }
}

function updatePacketAnim(delta) {
  const a = S.packetAnim;
  if (!a || a.done) return;
  a.t += delta * 0.9;
  if (a.t >= 1) {
    a.t = 0; a.segIdx++;
    if (a.segIdx >= a.waypoints.length - 1) { a.done = true; }
  }
}

// ── Node / edge animation triggers ───────────────────────────────────────────
function triggerNodeAnim(name) {
  S.nodeAnim[name] = { scale: 1.25, glow: 1.0, t: 0 };
}
function edgeKey(u, v) { return [u, v].sort().join('-'); }
function triggerEdgeAnim(u, v) {
  S.edgeAnim[edgeKey(u, v)] = { highlight: 1.0, path: false };
}
function updateAnims(delta) {
  Object.keys(S.nodeAnim).forEach(n => {
    const a = S.nodeAnim[n];
    a.t += delta * 3;
    a.scale = 1 + 0.25 * Math.max(0, 1 - a.t);
    a.glow  = Math.max(0, 1 - a.t);
    if (a.t >= 1) delete S.nodeAnim[n];
  });
  Object.keys(S.edgeAnim).forEach(k => {
    const a = S.edgeAnim[k];
    if (!a.path) {
      a.highlight -= delta * 0.8;
      if (a.highlight <= 0) delete S.edgeAnim[k];
    }
  });
}

// ── Canvas drawing ────────────────────────────────────────────────────────────
function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  drawGrid();
  drawEdges();
  drawNodes();
  drawPacket();
}

function drawGrid() {
  ctx.strokeStyle = '#dde6f8';
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = 0; x < S.W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S.H); ctx.stroke();
  }
  for (let y = 0; y < S.H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S.W, y); ctx.stroke();
  }
}

function getNodeState(name) {
  const g = S.graph;
  const isSrc = name === g.source;
  const isDst = name === g.dest;
  // Learn mode
  if (S.mode === 'learn') {
    const st = getStateAtStep(S.stepIdx);
    const isCur = st.current === name;
    const isVis = st.visited.has(name);
    const isUpd = st.updated === name;
    // path highlight when done
    let isPath = false;
    if (S.stepIdx >= S.steps.length && S.algoResult) {
      const path = reconstructPath(S.algoResult.prev, g.dest);
      isPath = path.includes(name);
    }
    return { isSrc, isDst, isCur, isVis, isUpd, isPath };
  }
  // Challenge mode
  const isCur = S.chalCurrent === name;
  const isVis = S.chalVisited.has(name);
  const isSel = S.chalSelected === name;
  let isPath = false;
  if (S.chalDone && S.chalPrev) {
    const path = reconstructPath(S.chalPrev, g.dest);
    isPath = path.includes(name);
  }
  return { isSrc, isDst, isCur, isVis, isUpd: false, isPath, isSel };
}

function nodeColor(ns) {
  if (ns.isPath)  return { fill: '#dcfce7', stroke: '#16a34a', sw: 3 };
  if (ns.isCur)   return { fill: '#fef9c3', stroke: '#ca8a04', sw: 3 };
  if (ns.isSel)   return { fill: '#fff7ed', stroke: '#ea580c', sw: 3 };
  if (ns.isUpd)   return { fill: '#eff6ff', stroke: '#2563eb', sw: 2.5 };
  if (ns.isVis)   return { fill: '#f1f5f9', stroke: '#94a3b8', sw: 1.5 };
  if (ns.isSrc)   return { fill: '#f0fdf4', stroke: '#16a34a', sw: 2 };
  if (ns.isDst)   return { fill: '#f5f3ff', stroke: '#7c3aed', sw: 2 };
  return { fill: '#eff6ff', stroke: '#93c5fd', sw: 1.5 };
}

function drawNodes() {
  const g = S.graph;
  const R = Math.max(22, Math.min(30, S.W / 28));
  g.nodes.forEach(name => {
    const pos = S.nodePos[name];
    if (!pos) return;
    const ns = getNodeState(name);
    const col = nodeColor(ns);
    const anim = S.nodeAnim[name];
    const scale = anim ? anim.scale : 1;
    const glow  = anim ? anim.glow  : 0;
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.scale(scale, scale);
    // Glow
    if (glow > 0 || ns.isPath || ns.isCur || ns.isSel) {
      const glowColor = ns.isSel ? '#ea580c' : ns.isPath ? '#16a34a' : '#2563eb';
      ctx.shadowColor = glowColor;
      ctx.shadowBlur  = 14 * (glow > 0 ? glow : ns.isPath ? 0.7 : 0.5);
    }
    // Circle
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = col.fill; ctx.fill();
    ctx.strokeStyle = col.stroke; ctx.lineWidth = col.sw; ctx.stroke();
    ctx.shadowBlur = 0;
    // Label
    const isHover = S.hoverNode === name;
    ctx.fillStyle = ns.isVis ? '#94a3b8' : ns.isPath ? '#15803d' : ns.isCur ? '#92400e' : ns.isSel ? '#c2410c' : '#0f1e3d';
    ctx.font = 'bold ' + Math.round(R * 0.52) + 'px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 0, 0);
    // Sub-label
    if (ns.isSrc || ns.isDst) {
      ctx.fillStyle = ns.isSrc ? '#16a34a' : '#7c3aed';
      ctx.font = '8px "DM Mono", monospace';
      ctx.fillText(ns.isSrc ? 'SOURCE' : 'DEST', 0, R + 12);
    }
    // Hover ring
    if (isHover && !ns.isVis && S.mode === 'challenge') {
      ctx.strokeStyle = '#ea580c88';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.arc(0, 0, R + 5, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  });
}

function drawEdges() {
  const g = S.graph;
  const R = Math.max(22, Math.min(30, S.W / 28));
  // Determine path edges for highlighting
  let pathEdges = new Set();
  if (S.mode === 'learn' && S.stepIdx >= S.steps.length && S.algoResult) {
    const path = reconstructPath(S.algoResult.prev, g.dest);
    for (let i = 0; i < path.length - 1; i++) pathEdges.add(edgeKey(path[i], path[i+1]));
  }
  if (S.mode === 'challenge' && S.chalDone && S.chalPrev) {
    const path = reconstructPath(S.chalPrev, g.dest);
    for (let i = 0; i < path.length - 1; i++) pathEdges.add(edgeKey(path[i], path[i+1]));
  }

  g.edges.forEach(e => {
    const a = S.nodePos[e.u], b = S.nodePos[e.v];
    if (!a || !b) return;
    const key = edgeKey(e.u, e.v);
    const ea  = S.edgeAnim[key];
    const isPath = pathEdges.has(key);
    const hl = ea ? ea.highlight : 0;

    // Line
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    if (isPath) {
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#16a34a'; ctx.shadowBlur = 10;
      ctx.setLineDash([]);
    } else if (hl > 0) {
      ctx.strokeStyle = 'rgba(37,99,235,' + hl + ')';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#2563eb'; ctx.shadowBlur = 8 * hl;
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = '#b0c0e8';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 0;
      ctx.setLineDash([6, 4]);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Cost label
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const pad = 10;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#c8d4f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(mx - pad, my - pad + 1, pad * 2, pad * 2 - 2, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isPath ? '#15803d' : hl > 0 ? '#1d4ed8' : '#4a5a7a';
    ctx.font = 'bold 12px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(e.cost, mx, my);
  });
}

function drawPacket() {
  const a = S.packetAnim;
  if (!a || a.done) return;
  const seg = a.segIdx;
  if (seg >= a.waypoints.length - 1) return;
  const p1 = a.waypoints[seg], p2 = a.waypoints[seg + 1];
  const px = p1.x + (p2.x - p1.x) * a.t;
  const py = p1.y + (p2.y - p1.y) * a.t;
  // Trail
  ctx.fillStyle = 'rgba(37,99,235,.12)';
  ctx.beginPath(); ctx.arc(px, py, 12, 0, Math.PI * 2); ctx.fill();
  // Packet
  ctx.shadowColor = '#2563eb'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#2563eb';
  ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  // Inner dot
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
}

// ── Stage management ──────────────────────────────────────────────────────────
const STAGE_DATA = {
  1: {
    eyebrow: 'STAGE 1 OF 3',
    title:   'Understand the Network',
    desc:    'Explore the weighted graph. Click any node or edge to learn about it. Understand what nodes, edges and edge weights represent before running the algorithm.',
    objs:    ['Click each node to see its connections', 'Click each edge to see its weight', 'Identify the source (SRC) and destination (DST)', 'Understand why edge weight matters more than hop count']
  },
  2: {
    eyebrow: 'STAGE 2 OF 3',
    title:   'Master Dijkstra',
    desc:    'Step through the algorithm one operation at a time. Use Next Step, Previous Step, or Auto Play. Watch the distance table update and understand each decision.',
    objs:    ['Initialise distances: source = 0, all others = infinity', 'Select the unvisited node with the smallest distance', 'Relax edges: update neighbours if a shorter path is found', 'Mark the selected node as visited and repeat']
  },
  3: {
    eyebrow: 'STAGE 3 OF 3',
    title:   'Final Routing Challenge',
    desc:    'A new randomised network has appeared. Apply Dijkstra\'s algorithm independently. Select the correct node at each step. The packet will travel the shortest path you calculate.',
    objs:    ['Inspect the new graph topology', 'Apply Dijkstra step by step without guidance', 'Identify the shortest path to DST', 'Watch the packet travel your calculated route']
  }
};

function showStageIntro(stage) {
  // BUG FIX 2: update S.stage here so btnStageBegin calls beginStage with the correct stage
  S.stage = stage;
  const d = STAGE_DATA[stage];
  el.stageEyebrow.textContent = d.eyebrow;
  el.stageTitle.textContent   = d.title;
  el.stageDesc.textContent    = d.desc;
  el.stageObjs.innerHTML = d.objs.map(o =>
    '<div class="pf-obj-item">' + o + '</div>'
  ).join('');
  showOverlay('oStage');
}

function beginStage(stage) {
  S.stage = stage;
  hideAllOverlays();
  updateBadge();
  setStatus('STAGE ' + stage + ' ACTIVE');

  if (stage === 1) {
    S.graph = LEARN_GRAPH;
    layoutNodes();
    S.stepIdx = 0;
    S.steps = [];
    S.algoResult = null;
    S.packetAnim = null;
    S.nodeAnim = {};
    S.edgeAnim = {};
    el.learnCtrl.hidden = false;
    el.chalCtrl.hidden  = true;
    el.btnPrev.disabled = true;
    el.btnNext.disabled = true;
    el.btnAuto.disabled = true;
    el.iterLabel.textContent = 'EXPLORE';
    el.stepLabel.textContent = 'STAGE 1';
    el.stepText.innerHTML =
      'Click any <strong>node</strong> to see its connections and cost.<br>' +
      'Click any <strong>edge label</strong> to learn about that link.<br>' +
      'When ready, press <strong>NEXT STAGE</strong> below.';
    renderDistTable(
      Object.fromEntries(LEARN_GRAPH.nodes.map(n => [n, n === LEARN_GRAPH.source ? 0 : Infinity])),
      Object.fromEntries(LEARN_GRAPH.nodes.map(n => [n, null])),
      new Set(), null, null, null
    );
    // Show a "next stage" button in controls
    el.btnNext.disabled = false;
    el.btnNext.textContent = 'NEXT STAGE →';
    el.btnPrev.disabled = true;
    el.btnAuto.disabled = true;
    el.btnReset.textContent = 'RESET';
  } else if (stage === 2) {
    // BUG FIX 4: stop any running auto before entering stage 2
    stopAuto();
    stage2CompleteFired = false;  // BUG FIX 3: reset guard
    S.graph = LEARN_GRAPH;
    layoutNodes();
    S.algoResult = dijkstra(LEARN_GRAPH, LEARN_GRAPH.source);
    S.steps = S.algoResult.steps;
    S.stepIdx = 0;
    S.packetAnim = null;
    S.nodeAnim = {};
    S.edgeAnim = {};
    el.learnCtrl.hidden = false;
    el.chalCtrl.hidden  = true;
    el.btnNext.textContent = 'NEXT →';
    el.btnAuto.textContent = '▶ AUTO';
    el.btnAuto.disabled = false;
    el.btnPrev.disabled = true;
    initStep0();
  } else if (stage === 3) {
    // BUG FIX 4: stop any running auto before entering stage 3
    stopAuto();
    S.mode = 'challenge';
    S.chalGraph  = buildRandomGraph();
    S.chalResult = dijkstra(S.chalGraph, S.chalGraph.source);
    S.graph = S.chalGraph;
    layoutNodes();
    S.packetAnim = null;
    S.nodeAnim = {};
    S.edgeAnim = {};
    el.learnCtrl.hidden = true;
    el.chalCtrl.hidden  = false;
    el.btnLearnMode.classList.remove('active');
    el.btnChalMode.classList.add('active');
    initChallenge();
  }
}

function showStage2Complete() {
  // BUG FIX 5: do not fire if user has already left stage 2
  if (S.stage !== 2 || S.mode !== 'learn') return;
  const path = reconstructPath(S.algoResult.prev, LEARN_GRAPH.dest);
  const cost = S.algoResult.dist[LEARN_GRAPH.dest];
  startPacketAnim(path, LEARN_GRAPH);
  el.completeEyebrow.textContent = 'STAGE 2 COMPLETE';
  el.completeTitle.innerHTML = 'Algorithm <span>Mastered</span>';
  el.completeDesc.textContent =
    'Shortest path: ' + path.join(' → ') + ' with total cost ' + cost + '. ' +
    'You stepped through every select, relax and visit operation. ' +
    'Stage 3 gives you a new graph to solve independently.';
  setTimeout(() => { if (S.stage === 2 && S.mode === 'learn') showOverlay('oComplete'); }, 1800);
}

function showResult(success, path, cost, graph) {
  el.resultSeal.className = 'pf-seal' + (success ? '' : ' fail');
  el.resultSeal.textContent = success ? '✓' : '✗';
  el.resultEyebrow.textContent = success ? 'SHORTEST PATH FOUND' : 'DESTINATION UNREACHABLE';
  el.resultTitle.innerHTML = success ? 'Packet <span>Delivered</span>' : 'Route <span>Failed</span>';
  if (success) {
    el.resultPath.innerHTML =
      '<span class="rp-label">SHORTEST PATH</span>' +
      '<span class="rp-nodes">' + path.join(' → ') + '</span>' +
      '<span class="rp-cost">Total cost: ' + cost + '</span>';
    // Compare with correct result
    const correct = S.chalResult;
    const correctPath = reconstructPath(correct.prev, graph.dest);
    const correctCost = correct.dist[graph.dest];
    el.resultStats.innerHTML =
      '<div class="pf-stat"><span>YOUR COST</span><strong>' + cost + '</strong></div>' +
      '<div class="pf-stat"><span>OPTIMAL COST</span><strong>' + correctCost + '</strong></div>' +
      '<div class="pf-stat"><span>HOPS</span><strong>' + (path.length - 1) + '</strong></div>' +
      '<div class="pf-stat"><span>NODES VISITED</span><strong>' + S.chalVisited.size + '</strong></div>';
    el.resultExplain.textContent =
      'Dijkstra guarantees the minimum-cost path by always expanding the closest unvisited node. ' +
      'The optimal route is ' + correctPath.join(' → ') + ' (cost ' + correctCost + '). ' +
      (cost === correctCost ? 'You found it correctly.' : 'Your path cost ' + cost + ' — check your relaxation steps.');
  } else {
    el.resultPath.innerHTML = '<span class="rp-label">RESULT</span><span class="rp-nodes">No path to DST</span>';
    el.resultStats.innerHTML = '';
    el.resultExplain.textContent = 'The destination is unreachable from the source in this graph.';
  }
  showOverlay('oResult');
}

// ── Game loop ─────────────────────────────────────────────────────────────────
function frame(ts) {
  const delta = Math.min((ts - (S.lastTs || ts)) / 1000, 0.05);
  S.lastTs = ts;
  S.elapsed += delta;
  updateAnims(delta);
  updatePacketAnim(delta);
  draw();
  requestAnimationFrame(frame);
}

// ── Canvas interaction ────────────────────────────────────────────────────────
function canvasClick(e) {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (S.W / rect.width);
  const my = (e.clientY - rect.top)  * (S.H / rect.height);
  const R  = Math.max(22, Math.min(30, S.W / 28));
  const g  = S.graph;

  // Check nodes
  for (const name of g.nodes) {
    const pos = S.nodePos[name];
    if (!pos) continue;
    const dx = mx - pos.x, dy = my - pos.y;
    if (dx * dx + dy * dy <= (R + 6) * (R + 6)) {
      if (S.mode === 'challenge' && S.stage === 3 && !S.chalDone) {
        chalSelectNode(name);
      } else {
        showNodeInfo(name);
      }
      return;
    }
  }
  // Check edge labels
  for (const edge of g.edges) {
    const a = S.nodePos[edge.u], b = S.nodePos[edge.v];
    if (!a || !b) continue;
    const emx = (a.x + b.x) / 2, emy = (a.y + b.y) / 2;
    if (Math.abs(mx - emx) < 14 && Math.abs(my - emy) < 14) {
      showEdgeInfo(edge);
      return;
    }
  }
}

function canvasMouseMove(e) {
  if (S.mode !== 'challenge') { S.hoverNode = null; return; }
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (S.W / rect.width);
  const my = (e.clientY - rect.top)  * (S.H / rect.height);
  const R  = Math.max(22, Math.min(30, S.W / 28));
  let found = null;
  for (const name of S.graph.nodes) {
    const pos = S.nodePos[name];
    if (!pos) continue;
    const dx = mx - pos.x, dy = my - pos.y;
    if (dx * dx + dy * dy <= (R + 8) * (R + 8)) { found = name; break; }
  }
  S.hoverNode = found;
  canvas.style.cursor = (found && !S.chalVisited.has(found)) ? 'pointer' : 'default';
}

function showNodeInfo(name) {
  const g = S.graph;
  const links = g.edges.filter(e => e.u === name || e.v === name);
  const isSrc = name === g.source, isDst = name === g.dest;
  el.stepLabel.textContent = 'NODE: ' + name;
  el.stepText.innerHTML =
    '<strong>' + name + '</strong> — ' +
    (isSrc ? 'Source node. Algorithm starts here with distance 0.' :
     isDst ? 'Destination node. We want the shortest path to reach here.' :
     'Intermediate node.') + '<br>' +
    'Connected to: ' + links.map(e => {
      const peer = e.u === name ? e.v : e.u;
      return '<strong>' + peer + '</strong> (cost ' + e.cost + ')';
    }).join(', ') + '.';
  triggerNodeAnim(name);
}

function showEdgeInfo(edge) {
  el.stepLabel.textContent = 'EDGE: ' + edge.u + ' — ' + edge.v;
  el.stepText.innerHTML =
    'Link between <strong>' + edge.u + '</strong> and <strong>' + edge.v + '</strong>.<br>' +
    'Weight (cost): <strong>' + edge.cost + '</strong>.<br>' +
    'When relaxing from ' + edge.u + ': <code>dist[' + edge.u + '] + ' + edge.cost + '</code> is compared against <code>dist[' + edge.v + ']</code>.';
  triggerEdgeAnim(edge.u, edge.v);
}

// ── Mode switching ────────────────────────────────────────────────────────────
function switchToLearn() {
  stopAuto();
  // BUG FIX 5: clean up chalFeedback DOM element before switching away from challenge
  if (S.chalFeedback) { S.chalFeedback.remove(); S.chalFeedback = null; }
  S.mode = 'learn';
  S.stage = 1;
  S.graph = LEARN_GRAPH;
  layoutNodes();
  S.packetAnim = null;
  S.nodeAnim = {};
  S.edgeAnim = {};
  stage2CompleteFired = false;
  el.btnLearnMode.classList.add('active');
  el.btnChalMode.classList.remove('active');
  el.learnCtrl.hidden = false;
  el.chalCtrl.hidden  = true;
  hideAllOverlays();
  showStageIntro(1);
}

function switchToChallenge() {
  stopAuto();
  S.mode = 'challenge';
  S.stage = 3;
  S.chalGraph  = buildRandomGraph();
  S.chalResult = dijkstra(S.chalGraph, S.chalGraph.source);
  S.graph = S.chalGraph;
  layoutNodes();
  S.packetAnim = null;
  S.nodeAnim = {};
  S.edgeAnim = {};
  el.btnLearnMode.classList.remove('active');
  el.btnChalMode.classList.add('active');
  el.learnCtrl.hidden = true;
  el.chalCtrl.hidden  = false;
  hideAllOverlays();
  updateBadge();
  setStatus('CHALLENGE MODE');
  initChallenge();
}

// ── Event listeners ───────────────────────────────────────────────────────────
canvas.addEventListener('click', canvasClick);
canvas.addEventListener('mousemove', canvasMouseMove);

el.btnPrev.addEventListener('click', () => {
  if (S.stage === 2) stepBack();
});
el.btnNext.addEventListener('click', () => {
  if (S.stage === 1) { showStageIntro(2); }
  else if (S.stage === 2) stepForward();
});
el.btnAuto.addEventListener('click', toggleAuto);
el.btnReset.addEventListener('click', () => {
  if (S.stage === 1) beginStage(1);
  else if (S.stage === 2) { resetLearn(); beginStage(2); }
});
el.btnConfirm.addEventListener('click', chalConfirm);
el.btnChalReset.addEventListener('click', () => {
  S.chalGraph  = buildRandomGraph();
  S.chalResult = dijkstra(S.chalGraph, S.chalGraph.source);
  S.graph = S.chalGraph;
  layoutNodes();
  S.packetAnim = null;
  S.nodeAnim = {};
  S.edgeAnim = {};
  initChallenge();
  toast('NEW GRAPH GENERATED');
});
el.btnLearnMode.addEventListener('click', switchToLearn);
el.btnChalMode.addEventListener('click', switchToChallenge);
el.btnRef.addEventListener('click', () => showOverlay('oRef'));

$('btnStartLearn').addEventListener('click', () => {
  S.mode = 'learn';
  el.btnLearnMode.classList.add('active');
  el.btnChalMode.classList.remove('active');
  showStageIntro(1);
});
$('btnStartChallenge').addEventListener('click', () => {
  switchToChallenge();
});
document.querySelectorAll('[data-pf-mode]').forEach(button => {
  button.addEventListener('click', () => {
    const shell = document.querySelector('.pf-shell');
    shell.hidden = false;
    window.dispatchEvent(new Event('resize'));
    shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $(button.dataset.pfMode === 'learn' ? 'btnStartLearn' : 'btnStartChallenge').click();
  });
});
$('btnStageBegin').addEventListener('click', () => {
  beginStage(S.stage);
});
$('btnNextStage').addEventListener('click', () => {
  const next = S.stage + 1;
  if (next <= 3) showStageIntro(next);
  else showOverlay('oTitle');
});
$('btnCompleteMenu').addEventListener('click', () => showOverlay('oTitle'));
$('btnResultReplay').addEventListener('click', () => {
  hideAllOverlays();
  if (S.mode === 'learn') beginStage(2);
  else switchToChallenge();
});
$('btnResultMenu').addEventListener('click', () => showOverlay('oTitle'));
$('btnRefClose').addEventListener('click',  () => hideAllOverlays());
$('btnRefClose2').addEventListener('click', () => hideAllOverlays());

window.addEventListener('resize', () => { resize(); });

// ── Init ──────────────────────────────────────────────────────────────────────
resize();
S.graph = LEARN_GRAPH;
layoutNodes();
setStatus('READY');
showOverlay('oTitle');
requestAnimationFrame(frame);

})(); // end IIFE
