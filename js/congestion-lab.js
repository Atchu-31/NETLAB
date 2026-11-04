const $ = id => document.getElementById(id);

let S = null;
let timer = null;

function cfg() {
    return {
        arrival: +$("arrival").value,
        link: +$("link").value,
            leakRate: +$("leakRate").value,
        qcap: +$("queueCap").value,
        bcap: +$("bucketCap").value,
        trate: +$("tokenRate").value,
        scenario: $("scenario").value
    };
}

function incoming(t, c) {
    if (c.scenario === "burst") {
        return t >= 5 && t <= 10
            ? c.arrival * 2
            : Math.round(c.arrival * 0.45);
    }

    if (c.scenario === "shortage") {
        return c.arrival;
    }

    return c.arrival;
}

function fresh() {
    let c = cfg();

    return {
        c,
        t: 0,
        n: 24,
        total: 0,
        a: [],
        phase: 0,
        current: null,

        l: {
            q: 0,
            d: 0,
            x: 0,
            out: 0,
            h: []
        },

        b: {
            q: 0,
            d: 0,
            x: 0,
            out: 0,
            tokens: c.bcap,
            generated: 0,
            stored: 0,
            wasted: 0,
            consumed: 0,
            h: []
        }
    };
}

const PHASES = ["arrivals", "queue", "tokens", "transmit"];
const EXPLANATIONS = {
    arrivals: ["1. Packets arrive", "The same incoming packet count enters both algorithms."],
        queue: ["2. Queue or drop", "Each algorithm accepts packets only while its finite queue has room. Excess packets are dropped immediately."],
    tokens: ["3. Generate tokens", "The token bucket adds its configured tokens, capped at bucket capacity. Tokens generated beyond that limit are discarded."],
    transmit: ["4. Transmit", "Leaky Bucket uses its fixed drain rate. Token Bucket also needs one stored token per packet; both remain limited by physical link capacity and leave unsent packets queued."]
};

function stop() {
    if (timer) {
        clearTimeout(timer);
        timer = null;
    }
}

function reset() {
    stop();

    S = fresh();

    $("status").textContent = "Ready";
    $("run").disabled = false;
    $("pause").disabled = true;
    $("resume").disabled = true;
    $("next").disabled = false;

    $("empty").hidden = false;

    $("analysis").textContent =
        "Your experiment interpretation will appear here.";

    ["gl", "gt", "dl", "dt", "xl", "xt", "rl", "rt", "al", "at"].forEach(id => {
        $(id).textContent = "—";
    });

    render();
}

function showPhase(name, detail, phase) {
    $("explanationTitle").textContent = name;
    $("explanationText").textContent = detail;
    $("tickLabel").textContent = `TICK ${Math.min(S.t + 1, S.n)} / ${S.n}`;
    document.querySelectorAll(".operation-order span").forEach((item, index) => {
        item.classList.toggle("active", index === phase);
    });
}

function operation() {
    if (S.t >= S.n) return;

    const c = S.c;
    const phase = S.phase;
    const stage = PHASES[phase];
    if (!S.current) {
        S.current = { incoming: incoming(S.t, c), acceptedL: 0, acceptedB: 0, droppedL: 0, droppedB: 0 };
    }
    const current = S.current;
    const [title, detail] = EXPLANATIONS[stage];

    if (stage === "arrivals") {
        current.incoming = incoming(S.t, c);
        S.l.incoming = current.incoming;
        S.b.incoming = current.incoming;
        S.l.out = 0;
        S.b.out = 0;
        S.a.push(current.incoming);
        S.total += current.incoming;
        animatePackets("leakyNetwork", "sender", "incoming", current.incoming, "packet-leaky");
        animatePackets("tokenNetwork", "sender", "incoming", current.incoming, "packet-token");
        $("empty").hidden = true;
    } else if (stage === "queue") {
        current.acceptedL = Math.min(current.incoming, Math.max(0, c.qcap - S.l.q));
        current.droppedL = current.incoming - current.acceptedL;
        S.l.q += current.acceptedL;
        S.l.x += current.droppedL;

        current.acceptedB = Math.min(current.incoming, Math.max(0, c.qcap - S.b.q));
        current.droppedB = current.incoming - current.acceptedB;
        S.b.q += current.acceptedB;
        S.b.x += current.droppedB;

        animatePackets("leakyNetwork", "incoming", "queue", current.acceptedL, "packet-leaky");
        animatePackets("leakyNetwork", "incoming", "drop", current.droppedL, "packet-drop");
        animatePackets("tokenNetwork", "incoming", "queue", current.acceptedB, "packet-token");
        animatePackets("tokenNetwork", "incoming", "drop", current.droppedB, "packet-drop");
    } else if (stage === "tokens") {
        const before = S.b.tokens;
        S.b.tokens = Math.min(c.bcap, S.b.tokens + c.trate);
        const stored = S.b.tokens - before;
        S.b.generated += c.trate;
        S.b.stored += stored;
        S.b.wasted += c.trate - stored;
        current.storedTokens = stored;
        animateTokenGeneration(stored);
    } else {
        const l = S.l;
        l.out = Math.min(l.q, c.link, c.leakRate);
        l.q -= l.out;
        l.d += l.out;
        l.h.push(l.out);

        const b = S.b;
        b.out = Math.min(b.q, c.link, b.tokens);
        b.q -= b.out;
        b.tokens -= b.out;
        b.d += b.out;
        b.consumed += b.out;
        b.h.push(b.out);

        animatePackets("leakyNetwork", "queue", "receiver", l.out, "packet-leaky");
        animatePackets("tokenNetwork", "queue", "receiver", b.out, "packet-token");
    }

    showPhase(title, `${detail} ${phaseDetail(stage, current)}`, phase);
    S.phase++;
    render();

    if (S.phase === PHASES.length) {
        S.phase = 0;
        S.current = null;
        S.t++;
        $("status").textContent = `Tick ${S.t} of ${S.n}`;
        $("tickLabel").textContent = `TICK ${S.t} / ${S.n}`;
        if (S.t >= S.n) finish();
    } else {
        $("status").textContent = `Tick ${S.t + 1} of ${S.n} · ${phase + 1}/4 operations`;
    }
}

function phaseDetail(stage, current) {
    if (stage === "arrivals") return `${current.incoming} packet${current.incoming === 1 ? "" : "s"} arrived.`;
    if (stage === "queue") return `Leaky Bucket accepted ${current.acceptedL} and dropped ${current.droppedL}; Token Bucket accepted ${current.acceptedB} and dropped ${current.droppedB}.`;
    if (stage === "tokens") return `${current.storedTokens} token${current.storedTokens === 1 ? " was" : "s were"} stored this tick. ${S.b.wasted ? `${S.b.wasted} generated tokens have been discarded because the bucket was full.` : "No generated tokens were lost to a full bucket."}`;
    return `Leaky Bucket sent ${S.l.out} at a configured rate of ${S.c.leakRate}; Token Bucket sent ${S.b.out} and consumed ${S.b.out} token${S.b.out === 1 ? "" : "s"}. Neither exceeded the link capacity of ${S.c.link}.`;
}

function finish() {
    stop();
    $("status").textContent = "Experiment completed";
    $("run").disabled = true;
    $("pause").disabled = true;
    $("resume").disabled = true;
    $("next").disabled = true;
    document.querySelectorAll(".operation-order span").forEach(item => item.classList.remove("active"));
    $("explanationTitle").textContent = "Experiment complete";
    $("explanationText").textContent = "Review the comparison table and graph. The result depends on the selected traffic, queue, link, and token settings.";
    analysis();
}

function run() {
    if (S.t >= S.n) reset();
    $("run").disabled = true;
    $("pause").disabled = false;
    $("resume").disabled = true;
    $("status").textContent = "Running automatically";
    schedule();
}

function schedule() {
    if (!timer) {
        timer = setTimeout(() => {
            timer = null;
            operation();
            if (!timer && S.t < S.n && $("pause").disabled === false) schedule();
        }, +$("speed").value);
    }
}

function pause() {
    stop();
    $("pause").disabled = true;
    $("resume").disabled = false;
    $("status").textContent = "Paused";
}

function resume() {
    $("pause").disabled = false;
    $("resume").disabled = true;
    $("status").textContent = "Running automatically";
    schedule();
}

function render() {

    let c = S.c;
    let l = S.l;
    let b = S.b;

    // LEAKY BUCKET DISPLAY

    $("lf").style.width =
        (100 * l.q / c.qcap) + "%";

    $("lq").textContent =
        `${l.q} / ${c.qcap}`;

    $("lo").textContent =
        `${l.out} / ${c.link}`;

    $("li").textContent = l.incoming || 0;
    $("lIncomingMetric").textContent = l.incoming || 0;
    $("lOutputMetric").textContent = l.out;
    $("lDropMetric").textContent = l.x;

    $("ld").textContent = l.d;
    $("lx").textContent = l.x;
    $("lr").textContent = l.q;
    renderQueue("lQueuePackets", l.q);

    // TOKEN BUCKET DISPLAY

    $("bf").style.width =
        (100 * b.q / c.qcap) + "%";

    $("br").textContent = `${b.q} / ${c.qcap}`;

    $("bt").textContent =
        `${b.tokens} / ${c.bcap} tokens`;

    $("bo").textContent =
        `${b.out} / ${c.link}`;

    $("bi").textContent = b.incoming || 0;
    $("bIncomingMetric").textContent = b.incoming || 0;
    $("bOutputMetric").textContent = b.out;
    $("bDropMetric").textContent = b.x;
    $("bWaitingMetric").textContent = b.q;

    $("bd").textContent = b.d;
    $("bx").textContent = b.x;
    renderQueue("bQueuePackets", b.q);

    $("dots").innerHTML = "";

    for (let i = 0; i < c.bcap; i++) {
        let d = document.createElement("i");

        d.style.opacity =
            i < b.tokens ? "1" : "0.13";

        $("dots").append(d);
    }

    $("tokenTick").textContent = `Generated this tick: ${S.current && S.phase >= 3 ? S.current.storedTokens || 0 : 0} stored`;
    $("tokenGenerated").textContent = `Generated total: ${b.generated} (${b.wasted} discarded at capacity)`;
    $("tokenConsumed").textContent = `Consumed by packets: ${b.consumed}`;
    $("tokenRateReadout").textContent = c.trate;

    draw();
}

function renderQueue(id, count) {
    const queue = $(id);
    queue.replaceChildren();
    const visible = Math.min(count, 30);
    for (let index = 0; index < visible; index++) {
        const packet = document.createElement("i");
        packet.className = "queue-packet";
        queue.append(packet);
    }
}

function animateTokenGeneration(count) {
    if (!count) return;
    const status = document.querySelector(".token-status");
    const source = status.querySelector('[data-role="tokenSource"]');
    const target = status.querySelector('[data-role="tokens"]');
    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const parentRect = status.getBoundingClientRect();
    for (let index = 0; index < Math.min(count, 12); index++) {
        const token = document.createElement("i");
        token.className = "token-flight";
        token.style.left = `${sourceRect.left + sourceRect.width / 2 - parentRect.left}px`;
        token.style.top = `${sourceRect.top + sourceRect.height / 2 - parentRect.top}px`;
        status.append(token);
        const animation = token.animate([
            { transform: "translate(0, 0) scale(0.65)", opacity: 0.25 },
            { transform: `translate(${targetRect.left + targetRect.width / 2 - sourceRect.left - sourceRect.width / 2}px, ${targetRect.top + targetRect.height / 2 - sourceRect.top - sourceRect.height / 2}px) scale(1)`, opacity: 1 }
        ], { duration: Math.min(380, Math.max(130, +$("speed").value * 0.65)), easing: "ease-out" });
        animation.onfinish = () => token.remove();
    }
}

function animatePackets(networkId, fromRole, toRole, count, packetClass) {
    if (!count) return;
    const network = $(networkId);
    const layer = network.querySelector(".packet-layer");
    const from = fromRole === "drop" ? network.querySelector('[data-role="drop"]') : network.querySelector(`[data-role="${fromRole}"]`);
    const to = toRole === "drop" ? network.querySelector('[data-role="drop"]') : network.querySelector(`[data-role="${toRole}"]`);
    if (!from || !to) return;

    const layerRect = layer.getBoundingClientRect();
    const fromRect = from.getBoundingClientRect();
    const toRect = to.getBoundingClientRect();
    const startX = fromRect.left + fromRect.width / 2 - layerRect.left;
    const startY = fromRect.top + fromRect.height / 2 - layerRect.top;
    const endX = toRect.left + toRect.width / 2 - layerRect.left;
    const endY = toRect.top + toRect.height / 2 - layerRect.top;
    const duration = Math.min(380, Math.max(130, +$("speed").value * 0.65));
    const delayStep = Math.max(0, Math.min(20, (+$("speed").value - duration) / Math.min(count, 24)));

    for (let index = 0; index < Math.min(count, 24); index++) {
        const packet = document.createElement("i");
        packet.className = `moving-packet ${packetClass}`;
        packet.style.left = `${startX - 5}px`;
        packet.style.top = `${startY - 5}px`;
        layer.append(packet);
        const animation = packet.animate([
            { transform: "translate(0, 0) scale(0.7)", opacity: 0.3 },
            { transform: `translate(${(endX - startX) * 0.55}px, ${(endY - startY) * 0.55}px) scale(1.15)`, opacity: 1, offset: 0.65 },
            { transform: `translate(${endX - startX}px, ${endY - startY}px) scale(0.8)`, opacity: 0.2 }
        ], { duration, delay: index * delayStep, easing: "ease-in-out" });
        animation.onfinish = () => packet.remove();
    }
}

function draw() {

    let cv = $("chart");
    let ctx = cv.getContext("2d");

    let w = cv.clientWidth || 650;
    let h = 220;
    let dpr = window.devicePixelRatio || 1;

    cv.width = w * dpr;
    cv.height = h * dpr;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    let p = {
        l: 32,
        r: 12,
        t: 12,
        b: 25
    };

    let pw = w - p.l - p.r;
    let ph = h - p.t - p.b;

    let m = Math.max(
        4,
        ...S.a,
        ...S.l.h,
        ...S.b.h
    );

    ctx.font = "13px 'Manrope', Arial";

    for (let i = 0; i <= 4; i++) {

        let y = p.t + ph * i / 4;

        ctx.strokeStyle = "#e8eeff";

        ctx.beginPath();
        ctx.moveTo(p.l, y);
        ctx.lineTo(w - p.r, y);
        ctx.stroke();

        ctx.fillStyle = "#4a5a7a";

        ctx.fillText(
            String(Math.round(m * (4 - i) / 4)),
            3,
            y + 4
        );
    }

    let sets = [
        { v: S.a, c: "#ea580c" },
        { v: S.l.h, c: "#0891b2" },
        { v: S.b.h, c: "#7c3aed" }
    ];

    sets.forEach(o => {

        if (!o.v.length) return;

        ctx.beginPath();
        ctx.strokeStyle = o.c;
        ctx.lineWidth = 2.5;

        o.v.forEach((v, i) => {

            let x = p.l + i / (S.n - 1) * pw;
            let y = p.t + ph - v / m * ph;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    });

    ctx.fillStyle = "#4a5a7a";
    ctx.textAlign = "center";
    [1, 6, 12, 18, 24].forEach(tick => {
        const x = p.l + (tick - 1) / (S.n - 1) * pw;
        ctx.fillText(String(tick), x, h - 5);
    });
    ctx.textAlign = "left";
}

function analysis() {

    let l = S.l;
    let b = S.b;
    let n = S.t;

    let vals = [
        ["g", S.total, S.total],
        ["d", l.d, b.d],
        ["x", l.x, b.x],
        ["r", l.q, b.q],
        ["a", (l.d / n).toFixed(2), (b.d / n).toFixed(2)]
    ];

    vals.forEach(([k, x, y]) => {
        $(k + "l").textContent = x;
        $(k + "t").textContent = y;
    });

    let msg =
        `Both mechanisms received the same ${S.total} packets over ${n} ticks. `;

    if (b.d > l.d) {
        msg +=
            `Token Bucket delivered ${b.d - l.d} more packets in this run because stored tokens can permit short bursts. `;
    } else if (l.d > b.d) {
        msg +=
            `Leaky Bucket delivered ${l.d - b.d} more packets in this run under these settings. `;
    } else {
        msg +=
            "Both delivered the same number of packets in this run. ";
    }

    msg +=
        `Leaky Bucket dropped ${l.x} and has ${l.q} queued; ` +
        `Token Bucket dropped ${b.x} and has ${b.q} queued. ` +
        "Outcomes depend on the selected traffic and parameters.";

    $("analysis").textContent = msg;
}

function labels() {

    [
        ["arrival", "av"],
        ["link", "lv"],
        ["leakRate", "leakValue"],
        ["queueCap", "qv"],
        ["bucketCap", "bv"],
        ["tokenRate", "tv"]
    ].forEach(([a, b]) => {
        $(b).textContent = $(a).value;
    });
    $("speedValue").textContent = $("speed").value;
}

function setScenarioNote() {
    const notes = {
        normal: "Normal traffic: arrivals match the link rate. Watch the queue stay steady and compare how each mechanism treats a regular flow.",
        burst: "Sudden traffic burst: arrivals rise sharply on ticks 6–11. The finite queues can overflow; stored tokens may allow a short burst, but outcomes depend on capacity and rates.",
        shortage: "Token shortage: packets arrive faster than tokens are generated. Token Bucket packets wait for tokens even when the link has room. Try raising token generation or lowering arrivals."
    };
    $("experimentNote").textContent = notes[$("scenario").value];
}

function setMode(mode) {
    const isStep = mode === "step";
    const wasRunning = timer !== null;
    stop();
    if (wasRunning) {
        $("pause").disabled = true;
        $("resume").disabled = false;
        $("status").textContent = "Paused";
    }
    $("stepMode").setAttribute("aria-pressed", String(isStep));
    $("autoMode").setAttribute("aria-pressed", String(!isStep));
    $("stepControls").hidden = !isStep;
    $("autoControls").hidden = isStep;
    if (S && S.t === 0 && S.phase === 0) {
        $("status").textContent = isStep ? "Ready · Step-by-Step" : "Ready · Automatic";
    }
}

function presetScenario() {
    const presets = {
        normal: { arrival: 3, link: 5, leakRate: 3, queueCap: 12, bucketCap: 8, tokenRate: 3 },
        burst: { arrival: 3, link: 5, leakRate: 3, queueCap: 12, bucketCap: 8, tokenRate: 3 },
        shortage: { arrival: 7, link: 5, leakRate: 3, queueCap: 12, bucketCap: 4, tokenRate: 1 }
    };
    Object.entries(presets[$("scenario").value]).forEach(([id, value]) => {
        $(id).value = value;
    });
    labels();
    setScenarioNote();
    reset();
}

// Update experiment whenever a setting changes.

[
    "arrival",
    "link",
    "leakRate",
    "queueCap",
    "bucketCap",
    "tokenRate"
].forEach(id => {

    $(id).addEventListener("input", () => {
        labels();
        if (id === "scenario") setScenarioNote();
        reset();
    });

});

$("scenario").addEventListener("change", presetScenario);
$("speed").addEventListener("input", labels);

// BUTTON EVENTS

$("run").onclick = run;
$("next").onclick = () => {
    if (S.t >= S.n) reset();
    operation();
};
$("pause").onclick = pause;
$("resume").onclick = resume;
$("stepMode").onclick = () => setMode("step");
$("autoMode").onclick = () => setMode("auto");
$("reset").onclick = reset;

window.addEventListener("resize", () => {
    if (S && S.t) {
        draw();
    }
});

labels();
setScenarioNote();
reset();