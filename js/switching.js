/* =====================================
   NETLAB - SIMULATION 2
   SMART SWITCH DECISION LAB
===================================== */

const devices = {
    PC1: { mac: "AA:AA:AA:AA:AA:01", port: 1 },
    PC2: { mac: "BB:BB:BB:BB:BB:02", port: 2 },
    PC3: { mac: "CC:CC:CC:CC:CC:03", port: 3 },
    PC4: { mac: "DD:DD:DD:DD:DD:04", port: 4 },
    UNKNOWN: { mac: "EE:EE:EE:EE:EE:99", port: null }
};

const stages = [
    {
        title: "Frame Created",
        description: "The sender creates an Ethernet frame containing a source MAC address and a destination MAC address."
    },
    {
        title: "Frame Arrives",
        description: "The frame reaches the switch through the sender's connected port. The switch identifies the incoming port."
    },
    {
        title: "Learn Source MAC",
        description: "The switch records the source MAC address and its incoming port in the MAC address table. This is MAC learning."
    },
    {
        title: "Destination Lookup",
        description: "The switch searches its MAC address table for the destination MAC address."
    },
    {
        title: "Switch Decision",
        description: "The switch decides whether to flood, forward or filter the frame based on the destination lookup."
    },
    {
        title: "Delivery Outcome",
        description: "The switch sends the frame through the selected output port or ports. It never sends the frame back through its incoming port."
    }
];

let macTable = {};
let selectedPrediction = null;
let currentFrame = null;
let currentStage = -1;
let frameHistory = [];
let stats = { total: 0, flood: 0, forward: 0, filter: 0 };
let exampleRunning = false;
let exampleQueue = [];
let exampleMode = false;

const $ = id => document.getElementById(id);

const sourceSelect = $("sourceSelect");
const destinationSelect = $("destinationSelect");
const predictionFeedback = $("predictionFeedback");

function getDeviceName(mac) {
    const entry = Object.entries(devices).find(([, device]) => device.mac === mac);
    return entry ? entry[0] : "Unknown";
}

function updateMacPreview() {
    const source = devices[sourceSelect.value];
    const destination = devices[destinationSelect.value];

    $("sourceMac").textContent = source.mac;
    $("destinationMac").textContent = destination.mac;
}

function selectPrediction(prediction) {
    if (currentFrame && currentStage < 5) return;

    selectedPrediction = prediction;

    document.querySelectorAll("[data-prediction]").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.prediction === prediction
        );
    });

    predictionFeedback.textContent = `Your prediction: ${prediction}`;
    predictionFeedback.className = "sw-feedback";
}

document.querySelectorAll("[data-prediction]").forEach(button => {
    button.addEventListener("click", () => {
        selectPrediction(button.dataset.prediction);
    });
});

sourceSelect.addEventListener("change", updateMacPreview);
destinationSelect.addEventListener("change", updateMacPreview);

function clearTopologyHighlights() {
    document.querySelectorAll(".sw-pc").forEach(pc => {
        pc.classList.remove("is-source", "is-destination", "is-active");
    });

    document.querySelectorAll(".sw-port-lights i").forEach(port => {
        port.classList.remove("active");
    });
}

function highlightSourceAndDestination() {
    clearTopologyHighlights();

    if (!currentFrame) return;

    const sourceNode = document.querySelector(
        `[data-device="${currentFrame.source}"]`
    );

    if (sourceNode) sourceNode.classList.add("is-source");

    if (currentFrame.destination !== "UNKNOWN") {
        const destinationNode = document.querySelector(
            `[data-device="${currentFrame.destination}"]`
        );

        if (destinationNode) destinationNode.classList.add("is-destination");
    }
}

function highlightOutputPorts() {
    clearTopologyHighlights();

    if (!currentFrame) return;

    const sourceNode = document.querySelector(
        `[data-device="${currentFrame.source}"]`
    );

    if (sourceNode) sourceNode.classList.add("is-source");

    currentFrame.outputPorts.forEach(portNumber => {
        const portLight = document.querySelector(
            `.sw-port-lights i[data-port="${portNumber}"]`
        );

        if (portLight) portLight.classList.add("active");

        const target = Object.entries(devices).find(
            ([, device]) => device.port === portNumber
        );

        if (target) {
            const node = document.querySelector(
                `[data-device="${target[0]}"]`
            );

            if (node) node.classList.add("is-active");
        }
    });

    if (currentFrame.destination !== "UNKNOWN") {
        const destinationNode = document.querySelector(
            `[data-device="${currentFrame.destination}"]`
        );

        if (destinationNode && currentFrame.outputPorts.includes(
            devices[currentFrame.destination].port
        )) {
            destinationNode.classList.add("is-destination");
        }
    }
}

function renderMacTable() {
    const body = $("macTableBody");
    const entries = Object.entries(macTable);

    $("tableCount").textContent = `${entries.length} ENTRIES`;

    if (!entries.length) {
        body.innerHTML = `
            <tr><td colspan="4" class="sw-empty">
                No addresses learned yet.
            </td></tr>`;
        return;
    }

    body.innerHTML = entries.map(([mac, port]) => `
        <tr>
            <td>${mac}</td>
            <td>Port ${port}</td>
            <td>${getDeviceName(mac)}</td>
            <td>Dynamic</td>
        </tr>
    `).join("");
}

function renderStats() {
    $("framesCount").textContent = stats.total;
    $("floodCount").textContent = stats.flood;
    $("forwardCount").textContent = stats.forward;
    $("filterCount").textContent = stats.filter;
}

function renderHistory() {
    const list = $("frameHistory");

    if (!frameHistory.length) {
        list.innerHTML = `<li class="sw-empty">No frames processed yet.</li>`;
        return;
    }

    list.innerHTML = frameHistory.map((item, index) => `
        <li>
            <strong>Frame ${index + 1}: ${item.source} → ${item.destination}</strong>
            <small>Decision: ${item.decision} · Incoming Port: ${item.incomingPort} · Output: ${item.output}</small>
        </li>
    `).join("");
}

function setStageDisplay(stageNumber) {
    document.querySelectorAll(".sw-stage").forEach((element, index) => {
        element.classList.toggle("active", index === stageNumber);
        element.classList.toggle("done", index < stageNumber);
    });

    $("progressFill").style.width =
        `${Math.max(0, (stageNumber + 1) / stages.length * 100)}%`;

    $("stageCounter").textContent =
        stageNumber < 0 ? "WAITING" : `STEP ${stageNumber + 1} / 6`;
}

function explainStage(title, description) {
    $("stageExplanation").innerHTML = `
        <strong>${title}</strong>
        <p>${description}</p>
    `;
}

function resetDecisionDisplay() {
    $("decisionLabel").textContent = "NO RESULT";

    $("decisionResult").className = "sw-decision neutral";
    $("decisionResult").innerHTML = `
        <strong>Waiting for result</strong>
        <p>The switch decision will appear here.</p>
    `;

    $("incomingPort").textContent = "—";
    $("destinationLookup").textContent = "—";
    $("outputPorts").textContent = "—";
}

function createFrame(sourceName, destinationName) {
    const source = devices[sourceName];
    const destination = devices[destinationName];

    return {
        source: sourceName,
        destination: destinationName,
        sourceMac: source.mac,
        destinationMac: destination.mac,
        incomingPort: source.port,
        outputPorts: [],
        lookupResult: null,
        decision: null,
        delivered: false,
        counted: false,
        prediction: selectedPrediction
    };
}

function calculateSwitchDecision(frame) {
    const destinationPort = macTable[frame.destinationMac];

    frame.lookupResult = destinationPort ?? null;

    if (destinationPort === undefined) {
        frame.decision = "Flood";

        frame.outputPorts = [1, 2, 3, 4].filter(
            port => port !== frame.incomingPort
        );

    } else if (destinationPort === frame.incomingPort) {
        frame.decision = "Filter";
        frame.outputPorts = [];

    } else {
        frame.decision = "Forward";
        frame.outputPorts = [destinationPort];
    }
}

function showDecision() {
    const frame = currentFrame;

    const result = $("decisionResult");

    result.className = `sw-decision ${frame.decision.toLowerCase()}`;

    let explanation = "";

    if (frame.decision === "Flood") {
        explanation = "The destination MAC is unknown. The switch floods the frame through every port except the incoming port.";
    } else if (frame.decision === "Forward") {
        explanation = `The destination MAC is known on Port ${frame.lookupResult}. The switch forwards the frame only through that port.`;
    } else {
        explanation = "The destination MAC is associated with the same incoming port. The switch filters the frame instead of sending it back through that port.";
    }

    result.innerHTML = `
        <strong>${frame.decision.toUpperCase()}</strong>
        <p>${explanation}</p>
    `;

    $("decisionLabel").textContent = frame.decision.toUpperCase();
    $("incomingPort").textContent = `Port ${frame.incomingPort}`;
    $("destinationLookup").textContent =
        frame.lookupResult === null ? "Not found" : `Port ${frame.lookupResult}`;

    $("outputPorts").textContent =
        frame.outputPorts.length
            ? frame.outputPorts.map(port => `Port ${port}`).join(", ")
            : "No output ports";

    if (frame.prediction) {
        const correct = frame.prediction === frame.decision;

        predictionFeedback.textContent = correct
            ? `Correct prediction! The switch performed ${frame.decision}.`
            : `Not quite! You predicted ${frame.prediction}, but the switch performed ${frame.decision}.`;

        predictionFeedback.className =
            `sw-feedback ${correct ? "correct" : "wrong"}`;
    }

    $("networkStatus").textContent =
        `${frame.decision}: ${frame.outputPorts.length ? "Output through " + frame.outputPorts.map(p => "Port " + p).join(", ") : "Frame filtered"}`;
}

function completeFrame() {
    const frame = currentFrame;

    if (!frame || frame.counted) return;

    frame.counted = true;
    frame.delivered = true;

    stats.total++;

    if (frame.decision === "Flood") stats.flood++;
    if (frame.decision === "Forward") stats.forward++;
    if (frame.decision === "Filter") stats.filter++;

    frameHistory.push({
        source: frame.source,
        destination: frame.destination,
        incomingPort: frame.incomingPort,
        decision: frame.decision,
        output: frame.outputPorts.length
            ? frame.outputPorts.map(port => `Port ${port}`).join(", ")
            : "None"
    });

    renderStats();
    renderHistory();

    $("nextStepBtn").disabled = true;
    $("processAllBtn").disabled = true;
    $("startFrameBtn").disabled = false;

    if (exampleRunning) {
        exampleRunning = false;
    }

    if (exampleMode) {
        if (exampleQueue.length > 0) {
            $("startFrameBtn").textContent = "Start Next Example";
        } else {
            exampleMode = false;
            $("startFrameBtn").textContent = "Start Frame";
        }
    }
}

function processNextStep() {
    if (!currentFrame || currentStage >= 5) return;

    currentStage++;
    setStageDisplay(currentStage);

    const frame = currentFrame;

    switch (currentStage) {
        case 0:
            explainStage(
                "Step 1: Frame Created",
                `${frame.source} creates a frame with source MAC ${frame.sourceMac} and destination MAC ${frame.destinationMac}.`
            );
            highlightSourceAndDestination();
            break;

        case 1:
            explainStage(
                "Step 2: Frame Arrives",
                `The frame arrives at the switch through Port ${frame.incomingPort}, which is connected to ${frame.source}.`
            );
            break;

        case 2:
            macTable[frame.sourceMac] = frame.incomingPort;
            renderMacTable();

            explainStage(
                "Step 3: Source MAC Learned",
                `The switch learns that ${frame.sourceMac} is reachable through Port ${frame.incomingPort}. The MAC table has been updated.`
            );
            break;

        case 3:
            calculateSwitchDecision(frame);

            explainStage(
                "Step 4: Destination Lookup",
                frame.lookupResult === null
                    ? `The destination MAC ${frame.destinationMac} is not present in the MAC table.`
                    : `The destination MAC ${frame.destinationMac} is found on Port ${frame.lookupResult}.`
            );
            break;

        case 4:
            showDecision();

            explainStage(
                "Step 5: Switch Decision",
                `${frame.decision}: ${frame.outputPorts.length ? "The frame will be sent through " + frame.outputPorts.map(p => "Port " + p).join(", ") + "." : "The frame will not be forwarded."}`
            );
            break;

        case 5:
            highlightOutputPorts();

            explainStage(
                "Step 6: Delivery Outcome",
                frame.outputPorts.length
                    ? `The frame is sent through ${frame.outputPorts.map(p => "Port " + p).join(", ")}. The incoming Port ${frame.incomingPort} is excluded.`
                    : `The frame is filtered. No output port is used because the destination is on the incoming port.`
            );

            completeFrame();
            break;
    }
}

function startFrame(sourceName, destinationName, prediction) {
    if (currentFrame && !currentFrame.counted) return;

    currentFrame = createFrame(sourceName, destinationName);
    currentStage = -1;
    selectedPrediction = prediction || null;

    document.querySelectorAll("[data-prediction]").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.prediction === selectedPrediction
        );
    });

    if (selectedPrediction) {
        predictionFeedback.textContent = `Your prediction: ${selectedPrediction}`;
        predictionFeedback.className = "sw-feedback";
    } else {
        predictionFeedback.textContent = "No prediction selected.";
        predictionFeedback.className = "sw-feedback";
    }

    resetDecisionDisplay();
    setStageDisplay(-1);

    $("networkStatus").textContent = "Frame created. Ready to process.";
    explainStage(
        "Ready to process",
        `${sourceName} is sending a frame to ${destinationName}. Click Next Step to observe the switch operation.`
    );

    highlightSourceAndDestination();

    $("nextStepBtn").disabled = false;
    $("processAllBtn").disabled = false;
    $("startFrameBtn").disabled = true;
}

function processAll() {
    if (!currentFrame || currentFrame.counted) return;

    while (currentStage < 5) {
        processNextStep();
    }
}

function clearPrediction() {
    selectedPrediction = null;

    document.querySelectorAll("[data-prediction]").forEach(button => {
        button.classList.remove("selected");
    });

    predictionFeedback.textContent = "No prediction selected.";
    predictionFeedback.className = "sw-feedback";
}

function resetLab() {
    exampleQueue = [];
    exampleMode = false;
    $("startFrameBtn").textContent = "Start Frame";
    $("startFrameBtn").onclick = null;
    macTable = {};
    currentFrame = null;
    currentStage = -1;
    frameHistory = [];
    stats = { total: 0, flood: 0, forward: 0, filter: 0 };
    exampleRunning = false;

    sourceSelect.value = "PC1";
    destinationSelect.value = "PC2";

    clearPrediction();
    updateMacPreview();
    renderMacTable();
    renderStats();
    renderHistory();

    setStageDisplay(-1);
    resetDecisionDisplay();
    clearTopologyHighlights();

    $("networkStatus").textContent = "Waiting for a frame...";
    explainStage("Ready to begin", "Choose the source, destination and prediction, then start a frame.");

    $("nextStepBtn").disabled = true;
    $("processAllBtn").disabled = true;
    $("startFrameBtn").disabled = false;
}

function clearMacTable() {
    macTable = {};
    renderMacTable();

    $("networkStatus").textContent = "MAC address table cleared.";

    if (currentFrame && currentStage < 5) {
        explainStage(
            "MAC Table Cleared",
            "The MAC table is empty. Continue processing to observe how the switch learns the source MAC address again."
        );
    }
}

/* EXAMPLE SEQUENCE
   1. PC1 -> PC2 : Flood
   2. PC2 -> PC1 : Forward
   3. PC1 -> PC2 : Forward
*/

function runExampleSequence() {
    if (currentFrame && !currentFrame.counted) return;

    resetLab();

    exampleMode = true;

    exampleQueue = [
        { source: "PC1", destination: "PC2", prediction: "Flood" },
        { source: "PC2", destination: "PC1", prediction: "Forward" },
        { source: "PC1", destination: "PC2", prediction: "Forward" }
    ];

    startNextExample();
}

function startNextExample() {
    if (!exampleQueue.length) {
        exampleMode = false;
        $("startFrameBtn").textContent = "Start Frame";
        return;
    }

    const item = exampleQueue.shift();

    startFrame(
        item.source,
        item.destination,
        item.prediction
    );
}

$("startFrameBtn").addEventListener("click", () => {
    if (currentFrame && !currentFrame.counted) return;

    if (exampleMode) {
        startNextExample();
        return;
    }

    startFrame(
        sourceSelect.value,
        destinationSelect.value,
        selectedPrediction
    );
});

$("nextStepBtn").addEventListener("click", processNextStep);
$("processAllBtn").addEventListener("click", processAll);
$("resetBtn").addEventListener("click", resetLab);
$("clearTableBtn").addEventListener("click", clearMacTable);
$("clearHistoryBtn").addEventListener("click", () => {
    frameHistory = [];
    renderHistory();
});
$("exampleBtn").addEventListener("click", runExampleSequence);

/* INITIALIZE */
updateMacPreview();
renderMacTable();
renderStats();
renderHistory();
setStageDisplay(-1);
resetDecisionDisplay();