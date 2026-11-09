/* =========================================================
   TCP WORKFLOW EXPLORER
========================================================= */


/* =========================================================
   WORKFLOW DATA
========================================================= */

const workflows = [

    /* =====================================================
       CASE 1
    ====================================================== */

    {
        category: "CONNECTION ESTABLISHMENT",

        title: "Three-Way Handshake",

        description:
            "TCP establishes a reliable connection by synchronizing sequence numbers between the client and server.",

        clientState: "Requesting",

        serverState: "Listening",

        endpointStates: [
            ["SYN sent / waiting", "Listening"],
            ["Awaiting final ACK", "SYN-ACK sent"],
            ["Established", "Established"]
        ],

        vivaQuestion:
            "Why does TCP need three steps to establish a connection?",

        vivaAnswer:
            "Both sides need to confirm that they can communicate while synchronizing their initial sequence numbers.",

        steps: [

            {
                title: "SYN",

                flags: "SYN",

                seq: "1000",

                ack: "—",

                purpose:
                    "Start the connection",

                explanation:
                    "The client sends SYN to request a TCP connection and synchronize its initial sequence number.",

                direction: "forward",

                status: "SYN SENT",

                stepPurpose:
                    "Client initiates connection"
            },

            {
                title: "SYN + ACK",

                flags: "SYN + ACK",

                seq: "5000",

                ack: "1001",

                purpose:
                    "Accept and synchronize",

                explanation:
                    "The server acknowledges the client's SYN and sends its own SYN so both sides can synchronize their sequence numbers.",

                direction: "backward",

                status: "SYN-ACK RECEIVED",

                stepPurpose:
                    "Server accepts the request"
            },

            {
                title: "ACK",

                flags: "ACK",

                seq: "1001",

                ack: "5001",

                purpose:
                    "Confirm connection",

                explanation:
                    "The client acknowledges the server's SYN. The three-way handshake is now complete.",

                direction: "forward",

                status: "CONNECTED",

                stepPurpose:
                    "Client confirms server's SYN"
            }
        ]
    },


    /* =====================================================
       CASE 2
    ====================================================== */

    {
        category: "CONNECTION RELEASE",

        title: "Graceful Four-Way Termination",

        description:
            "TCP closes each direction of its full-duplex connection independently, normally requiring four control segments.",

        clientState: "Closing",

        serverState: "Connected",

        endpointStates: [
            ["FIN sent", "Connected"],
            ["FIN acknowledged", "Connected"],
            ["Half-closed", "FIN sent"],
            ["Closed", "Closed"]
        ],

        vivaQuestion:
            "Why does TCP termination normally require four segments?",

        vivaAnswer:
            "TCP is full-duplex. Each direction is closed independently, so FIN and ACK are exchanged for both directions.",

        steps: [

            {
                title: "FIN",

                flags: "FIN",

                seq: "3000",

                ack: "7000",

                purpose:
                    "Client finishes sending",

                explanation:
                    "The client sends FIN to indicate that it has no more data to send in this direction.",

                direction: "forward",

                status: "FIN SENT",

                stepPurpose:
                    "Client closes its sending direction"
            },

            {
                title: "ACK",

                flags: "ACK",

                seq: "7000",

                ack: "3001",

                purpose:
                    "Acknowledge FIN",

                explanation:
                    "The server acknowledges the client's FIN. The client-to-server sending direction is now closed.",

                direction: "backward",

                status: "FIN ACKNOWLEDGED",

                stepPurpose:
                    "Server acknowledges client's FIN"
            },

            {
                title: "FIN",

                flags: "FIN",

                seq: "7000",

                ack: "3001",

                purpose:
                    "Server finishes sending",

                explanation:
                    "After completing its remaining data, the server sends its own FIN to close the opposite direction.",

                direction: "backward",

                status: "SERVER FIN SENT",

                stepPurpose:
                    "Server closes its sending direction"
            },

            {
                title: "ACK",

                flags: "ACK",

                seq: "3001",

                ack: "7001",

                purpose:
                    "Complete termination",

                explanation:
                    "The client acknowledges the server's FIN. The TCP connection is now gracefully closed.",

                direction: "forward",

                status: "CLOSED",

                stepPurpose:
                    "Client confirms final FIN"
            }
        ]
    },


    /* =====================================================
       CASE 3
    ====================================================== */

    {
        category: "ABNORMAL CONNECTION",

        title: "Connection Refused / Reset",

        description:
            "When a connection cannot be accepted normally, TCP can use RST to immediately reset the connection.",

        clientState: "Connection refused",

        serverState: "Resetting",

        endpointStates: [
            ["SYN sent", "Listening"],
            ["Connection refused", "Reset"]
        ],

        vivaQuestion:
            "What is the difference between FIN and RST?",

        vivaAnswer:
            "FIN performs graceful termination, while RST immediately aborts or resets the connection.",

        steps: [

            {
                title: "SYN",

                flags: "SYN",

                seq: "1000",

                ack: "—",

                purpose:
                    "Request connection",

                explanation:
                    "The client attempts to establish a TCP connection with the destination server.",

                direction: "forward",

                status: "CONNECTION REQUEST",

                stepPurpose:
                    "Client requests a connection"
            },

            {
                title: "RST + ACK",

                flags: "RST + ACK",

                seq: "0",

                ack: "1001",

                purpose:
                    "Immediately reset",

                explanation:
                    "Because the incoming SYN has no ACK, the server replies with RST + ACK. Its sequence number is 0 and it acknowledges the client's SYN with acknowledgement number 1001.",

                direction: "backward",

                status: "RESET",

                stepPurpose:
                    "Server refuses the connection"
            }
        ]
    },


    /* =====================================================
       CASE 4
    ====================================================== */

    {
        category: "RELIABILITY",

        title: "SYN Lost & Retransmitted",

        description:
            "TCP uses timeout and retransmission when an important handshake segment is lost before reaching the destination.",

        clientState: "Retransmitting",

        serverState: "Waiting",

        endpointStates: [
            ["Waiting for SYN-ACK", "No SYN received"],
            ["Timeout / retrying", "No SYN received"],
            ["SYN retransmitted", "Awaiting SYN"],
            ["SYN-ACK received", "SYN-ACK sent"],
            ["Established", "Established"]
        ],

        vivaQuestion:
            "What happens if the first SYN is lost?",

        vivaAnswer:
            "The server never receives it. After the retransmission timeout, the client retransmits the SYN and tries again.",

        steps: [

            {
                title: "SYN",

                flags: "SYN",

                seq: "1000",

                ack: "—",

                purpose:
                    "Start connection",

                explanation:
                    "The client sends a SYN, but the segment is lost somewhere in the network.",

                direction: "forward",

                lost: true,

                status: "SYN LOST",

                stepPurpose:
                    "Original SYN is lost"
            },

            {
                title: "TIMEOUT",

                flags: "—",

                seq: "—",

                ack: "—",

                purpose:
                    "Wait for response",

                explanation:
                    "The client waits for the expected SYN-ACK. When the retransmission timer expires, TCP knows that it has not received the expected response.",

                direction: "none",

                status: "TIMEOUT",

                stepPurpose:
                    "Retransmission timer expires"
            },

            {
                title: "SYN",

                flags: "SYN",

                seq: "1000",

                ack: "—",

                purpose:
                    "Retransmit request",

                explanation:
                    "The client retransmits the SYN because the original connection request did not receive a response.",

                direction: "forward",

                status: "SYN RETRANSMITTED",

                stepPurpose:
                    "Client retransmits SYN"
            },

            {
                title: "SYN + ACK",

                flags: "SYN + ACK",

                seq: "5000",

                ack: "1001",

                purpose:
                    "Accept connection",

                explanation:
                    "The server receives the retransmitted SYN and responds with SYN + ACK.",

                direction: "backward",

                status: "SYN-ACK RECEIVED",

                stepPurpose:
                    "Server accepts retransmitted SYN"
            },

            {
                title: "ACK",

                flags: "ACK",

                seq: "1001",

                ack: "5001",

                purpose:
                    "Complete handshake",

                explanation:
                    "The client acknowledges the server's SYN. The connection is now established.",

                direction: "forward",

                status: "CONNECTED",

                stepPurpose:
                    "Handshake completed"
            }
        ]
    },


    /* =====================================================
       CASE 5
    ====================================================== */

    {
        category: "DATA TRANSFER",

        title: "PSH + ACK Data Transfer",

        description:
            "TCP carries application data using sequence numbers and acknowledgements. PSH can request prompt delivery to the receiving application.",

        clientState: "Sending data",

        serverState: "Receiving data",

        endpointStates: [
            ["Sending data", "Receiving data"],
            ["Awaiting ACK", "Data acknowledged"],
            ["PSH data sent", "Data received"]
        ],

        vivaQuestion:
            "Is PSH required for every TCP data segment?",

        vivaAnswer:
            "No. PSH is optional. It can request that received data be pushed promptly to the application.",

        steps: [

            {
                title: "DATA + ACK",

                flags: "ACK",

                seq: "1001",

                ack: "5001",

                purpose:
                    "Send application data",

                explanation:
                    "The client sends 100 bytes of application data starting at sequence number 1001. The ACK confirms previously received data from the server.",

                direction: "forward",

                status: "DATA SENT",

                stepPurpose:
                    "Client sends application data"
            },

            {
                title: "ACK",

                flags: "ACK",

                seq: "5001",

                ack: "1101",

                purpose:
                    "Acknowledge data",

                explanation:
                    "The server acknowledges the bytes received from the client.",

                direction: "backward",

                status: "DATA ACKNOWLEDGED",

                stepPurpose:
                    "Server acknowledges received data"
            },

            {
                title: "PSH + ACK",

                flags: "PSH + ACK",

                seq: "1101",

                ack: "5001",

                purpose:
                    "Push data to application",

                explanation:
                    "The PSH flag requests prompt delivery of the received data to the application instead of unnecessarily waiting for additional data.",

                direction: "forward",

                status: "PSH DATA SENT",

                stepPurpose:
                    "Client pushes data to application"
            }
        ]
    }
];


/* =========================================================
   ELEMENTS
========================================================= */

const caseCards =
    document.querySelectorAll(".case-card");

const category =
    document.getElementById("category");

const workflowTitle =
    document.getElementById("workflowTitle");

const workflowDescription =
    document.getElementById("workflowDescription");

const clientState =
    document.getElementById("clientState");

const serverState =
    document.getElementById("serverState");

const packetTitle =
    document.getElementById("packetTitle");

const packetFlags =
    document.getElementById("packetFlags");

const packetSeq =
    document.getElementById("packetSeq");

const packetAck =
    document.getElementById("packetAck");

const packetSender =
    document.getElementById("packetSender");

const packetReceiver =
    document.getElementById("packetReceiver");

const packetPurpose =
    document.getElementById("packetPurpose");

const packetExplanation =
    document.getElementById("packetExplanation");

const flagBadge =
    document.getElementById("flagBadge");

const packet =
    document.getElementById("packet");

const centerStatus =
    document.getElementById("centerStatus");

const directionLabel =
    document.getElementById("directionLabel");

const clientEndpoint =
    document.getElementById("clientEndpoint");

const serverEndpoint =
    document.getElementById("serverEndpoint");

const stepTrack =
    document.getElementById("stepTrack");

const progressFill =
    document.getElementById("progressFill");

const stepText =
    document.getElementById("stepText");

const stepPurpose =
    document.getElementById("stepPurpose");

const caseCounter =
    document.getElementById("caseCounter");

const vivaQuestion =
    document.getElementById("vivaQuestion");

const vivaAnswer =
    document.getElementById("vivaAnswer");

const playBtn =
    document.getElementById("playBtn");

const nextBtn =
    document.getElementById("nextBtn");

const prevBtn =
    document.getElementById("prevBtn");

const stopBtn =
    document.getElementById("stopBtn");

const speedSelect =
    document.getElementById("speedSelect");


/* =========================================================
   STATE
========================================================= */

let currentCase = 0;

let currentStep = 0;

let isPlaying = false;

let isPaused = false;

const playbackSpeeds = {
    slow: 2600,
    normal: 1800,
    fast: 1100,
    "very-fast": 650
};

let playTimer = null;

let playTimerStartedAt = 0;

let remainingStepTime = 0;


/* =========================================================
   FLAG CLASS
========================================================= */

function getFlagClass(flags) {

    if (flags.includes("RST")) {
        return "rst";
    }

    if (flags.includes("FIN")) {
        return "fin";
    }

    if (flags.includes("PSH")) {
        return "psh";
    }

    if (flags.includes("SYN")) {
        return "syn";
    }

    if (flags.includes("ACK")) {
        return "ack";
    }

    return "timeout";
}


/* =========================================================
   SELECT CASE
========================================================= */

function selectCase(index) {

    stopPlayback();

    currentCase = index;

    currentStep = 0;
    isPaused = false;
    remainingStepTime = 0;

    packet.replaceChildren();
    packet.className = "";
    packet.style.removeProperty("left");
    packet.style.removeProperty("transform");
    packet.style.removeProperty("animation-play-state");

    caseCards.forEach((card, i) => {

        card.classList.toggle(
            "active",
            i === index
        );

        card.setAttribute(
            "aria-pressed",
            String(i === index)
        );

    });

    updateWorkflow();
}


/* =========================================================
   UPDATE WORKFLOW
========================================================= */

function updateWorkflow() {

    const workflow =
        workflows[currentCase];

    const step =
        workflow.steps[currentStep];

    category.textContent =
        workflow.category;

    workflowTitle.textContent =
        workflow.title;

    workflowDescription.textContent =
        workflow.description;

    const [activeClientState, activeServerState] =
        workflow.endpointStates[currentStep];

    clientState.textContent =
        activeClientState;

    serverState.textContent =
        activeServerState;

    packetTitle.textContent =
        step.title;

    packetFlags.textContent =
        step.flags;

    const sender =
        step.direction === "backward" ? "Server" : "Client";

    const receiver =
        step.direction === "forward" ? "Server" : "Client";

    packetSender.textContent =
        step.direction === "none" ? "Client (timer)" : sender;

    packetReceiver.textContent =
        step.direction === "none"
            ? "No segment — awaiting SYN+ACK"
            : step.lost
                ? "Network (segment lost)"
                : receiver;

    packetSeq.textContent =
        step.seq;

    packetAck.textContent =
        step.ack;

    packetPurpose.textContent =
        step.purpose;

    packetExplanation.textContent =
        step.explanation;

    centerStatus.textContent =
        step.status;

    directionLabel.textContent =
        step.direction === "none"
            ? "CLIENT WAITING — NO RESPONSE"
            : step.lost
                ? "CLIENT → NETWORK (LOST)"
                : step.direction === "forward"
                    ? "CLIENT → SERVER"
                    : "SERVER → CLIENT";

    clientEndpoint.classList.toggle(
        "sender",
        sender === "Client"
    );

    serverEndpoint.classList.toggle(
        "sender",
        sender === "Server"
    );

    vivaQuestion.textContent =
        workflow.vivaQuestion;

    vivaAnswer.textContent =
        workflow.vivaAnswer;

    stepText.textContent =
        `Step ${currentStep + 1} of ${workflow.steps.length}`;

    stepPurpose.textContent =
        step.stepPurpose;

    caseCounter.textContent =
        `CASE ${String(currentCase + 1).padStart(2, "0")} / 05`;

    updateFlagBadge(step.flags);

    updateProgress(workflow.steps.length);

    updateStepTrack(workflow.steps);

    animatePacket(step);

    updateButtons();

    if (isPlaying) {
        scheduleNextStep();
    }
}


/* =========================================================
   FLAG BADGE
========================================================= */

function updateFlagBadge(flags) {

    flagBadge.textContent =
        flags;

    flagBadge.className =
        "flag-badge " +
        getFlagClass(flags);
}


/* =========================================================
   PROGRESS
========================================================= */

function updateProgress(totalSteps) {

    const percentage =
        ((currentStep + 1) / totalSteps) * 100;

    progressFill.style.width =
        `${percentage}%`;
}

function updateStepTrack(steps) {

    stepTrack.style.gridTemplateColumns =
        `repeat(${steps.length}, minmax(0, 1fr))`;

    stepTrack.replaceChildren();

    steps.forEach((step, index) => {

        const marker =
            document.createElement("div");

        marker.className =
            "step-marker";

        marker.textContent =
            `${String(index + 1).padStart(2, "0")} · ${step.title}`;

        if (index < currentStep) {
            marker.classList.add("completed");
        }

        if (index === currentStep) {
            marker.classList.add("active");
            marker.setAttribute("aria-current", "step");
        }

        stepTrack.appendChild(marker);
    });
}


/* =========================================================
   PACKET ANIMATION
========================================================= */

function animatePacket(step) {

    packet.innerHTML = "";

    packet.className = "";
    packet.style.animationPlayState = "";

    if (step.direction === "none") {

        const timeout =
            document.createElement("div");

        timeout.className =
            "packet-bubble packet-timeout";

        timeout.textContent =
            step.title;

        timeout.style.animationDuration =
            `${playbackSpeeds[speedSelect.value]}ms`;

        packet.appendChild(timeout);
        packet.classList.add("packet-timeout");

        packet.style.setProperty(
            "--packet-duration",
            `${playbackSpeeds[speedSelect.value]}ms`
        );

        return;
    }


    const bubble =
        document.createElement("div");

    bubble.className =
        "packet-bubble";

    bubble.textContent =
        step.title;

    const colorClass =
        getFlagClass(step.flags);

    const colors = {

        syn: "#1769d2",

        ack: "#16815e",

        fin: "#b86c08",

        rst: "#c63838",

        psh: "#7c4bc4",

        timeout: "#8998a1"
    };

    bubble.style.background =
        colors[colorClass];

    packet.appendChild(bubble);

    packet.style.setProperty(
        "--packet-duration",
        `${playbackSpeeds[speedSelect.value]}ms`
    );

    if (step.lost) {
        packet.classList.add("packet-lost");
        return;
    }

    if (step.direction === "forward") {

        packet.classList.add(
            "packet-forward"
        );

    } else {

        packet.classList.add(
            "packet-backward"
        );
    }
}


/* =========================================================
   BUTTON STATE
========================================================= */

function updateButtons() {

    const workflow =
        workflows[currentCase];

    prevBtn.disabled =
        currentStep === 0;

    nextBtn.disabled =
        currentStep >=
        workflow.steps.length - 1;

    if (isPlaying) {
        playBtn.textContent =
            "❚❚ Pause";
        playBtn.setAttribute("aria-label", "Pause workflow");
    } else if (currentStep === workflow.steps.length - 1) {
        playBtn.textContent =
            "↻ Replay Workflow";
        playBtn.setAttribute("aria-label", "Replay workflow");
    } else {
        playBtn.textContent =
            "▶ Play Workflow";
        playBtn.setAttribute("aria-label", "Play workflow");
    }

    stopBtn.disabled =
        !isPlaying && currentStep === 0;
}


/* =========================================================
   NEXT STEP
========================================================= */

function nextStep() {

    if (isPlaying) {
        pausePlayback();
    }

    const workflow =
        workflows[currentCase];

    if (
        currentStep <
        workflow.steps.length - 1
    ) {

        isPaused = false;
        remainingStepTime = 0;
        currentStep++;

        updateWorkflow();

    } else {

        stopPlayback();
    }
}


/* =========================================================
   PREVIOUS STEP
========================================================= */

function previousStep() {

    if (isPlaying) {
        pausePlayback();
    }

    if (currentStep > 0) {

        isPaused = false;
        remainingStepTime = 0;
        currentStep--;

        updateWorkflow();
    }
}


/* =========================================================
   PLAY WORKFLOW
========================================================= */

function playWorkflow() {

    if (isPlaying) {
        pausePlayback();
        return;
    }

    if (isPaused && currentStep < workflows[currentCase].steps.length - 1) {
        isPaused = false;
        isPlaying = true;
        packet.style.animationPlayState = "running";

        if (packet.firstElementChild) {
            packet.firstElementChild.style.animationPlayState = "running";
        }

        updateButtons();
        scheduleNextStep(remainingStepTime);
        return;
    }

    if (currentStep >= workflows[currentCase].steps.length - 1) {
        currentStep = 0;
    }

    isPaused = false;
    isPlaying = true;
    updateWorkflow();
}


/* =========================================================
   PLAYBACK CONTROLS
========================================================= */

function scheduleNextStep(delay = playbackSpeeds[speedSelect.value] + 150) {

    if (playTimer) {
        clearTimeout(playTimer);
        playTimer = null;
    }

    remainingStepTime = delay;
    playTimerStartedAt = Date.now();

    playTimer = setTimeout(() => {
        playTimer = null;
        remainingStepTime = 0;

        const workflow = workflows[currentCase];

        if (currentStep >= workflow.steps.length - 1) {
            pausePlayback();
            return;
        }

        currentStep++;
        updateWorkflow();
    }, delay);
}

function pausePlayback() {

    if (playTimer) {
        remainingStepTime = Math.max(
            0,
            remainingStepTime - (Date.now() - playTimerStartedAt)
        );

        clearTimeout(playTimer);
        playTimer = null;
    }

    isPlaying = false;
    isPaused = true;
    packet.style.animationPlayState = "paused";

    if (packet.firstElementChild) {
        packet.firstElementChild.style.animationPlayState = "paused";
    }

    updateButtons();
}

function stopPlayback() {

    if (playTimer) {
        clearTimeout(playTimer);
        playTimer = null;
    }

    isPlaying = false;
    isPaused = false;
    remainingStepTime = 0;
    packet.style.animationPlayState = "";

    if (packet.firstElementChild) {
        packet.firstElementChild.style.animationPlayState = "";
    }
}


/* =========================================================
   EVENT LISTENERS
========================================================= */

caseCards.forEach((card) => {

    card.addEventListener(
        "click",
        () => {

            const index =
                Number(
                    card.dataset.case
                );

            selectCase(index);
        }
    );

});


nextBtn.addEventListener(
    "click",
    nextStep
);


prevBtn.addEventListener(
    "click",
    previousStep
);


playBtn.addEventListener(
    "click",
    playWorkflow
);

stopBtn.addEventListener(
    "click",
    () => {
        stopPlayback();
        currentStep = 0;
        updateWorkflow();
    }
);

speedSelect.addEventListener(
    "change",
    () => {
        const wasPaused = isPaused;

        if (wasPaused) {
            isPaused = false;
        }

        updateWorkflow();

        if (wasPaused) {
            isPaused = true;
            remainingStepTime = playbackSpeeds[speedSelect.value] + 150;
            packet.style.animationPlayState = "paused";

            if (packet.firstElementChild) {
                packet.firstElementChild.style.animationPlayState = "paused";
            }
        }
    }
);

/* =========================================================
   INITIAL LOAD
========================================================= */

caseCards.forEach((card, index) => {
    card.setAttribute("aria-pressed", String(index === currentCase));
});

updateWorkflow();