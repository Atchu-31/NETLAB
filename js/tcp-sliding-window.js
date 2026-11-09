const MAX_SEGMENTS = 12;

let windowSize = 4;
let base = 1;
let nextSeq = 1;
let lastAck = null;

const segments = {};
const receiverBuffer = [];

const windowSizeSelect = document.getElementById("windowSize");
const sendBtn = document.getElementById("sendBtn");
const ackBtn = document.getElementById("ackBtn");
const lossBtn = document.getElementById("lossBtn");
const resetBtn = document.getElementById("resetBtn");

const windowContainer =
  document.getElementById("windowContainer");

const receiverBufferEl =
  document.getElementById("receiverBuffer");

const receiverMessage =
  document.getElementById("receiverMessage");

const eventMessage =
  document.getElementById("eventMessage");

const packetLayer =
  document.getElementById("packetLayer");

const baseValue =
  document.getElementById("baseValue");

const nextSeqValue =
  document.getElementById("nextSeqValue");

const windowValue =
  document.getElementById("windowValue");

const lastAckValue =
  document.getElementById("lastAckValue");

const windowBadge =
  document.getElementById("windowBadge");


/* =========================================================
   INITIALIZE
   ========================================================= */

function initialize() {

  windowSize =
    Number(windowSizeSelect.value);

  resetState();

}


/* =========================================================
   RESET
   ========================================================= */

function resetState() {

  base = 1;

  nextSeq = 1;

  lastAck = null;

  receiverBuffer.length = 0;

  Object.keys(segments).forEach(
    key => delete segments[key]
  );

  for (let i = 1; i <= MAX_SEGMENTS; i++) {

    segments[i] = {
      status: "ready"
    };

  }

  renderAll();

  showEvent(
    "TCP is ready. Send a segment to begin."
  );

  receiverMessage.textContent =
    "Waiting for incoming segment...";

}


/* =========================================================
   WINDOW CALCULATION
   ========================================================= */

function getWindowEnd() {

  return base + windowSize - 1;

}

function canSend() {

  return nextSeq <= getWindowEnd();

}


/* =========================================================
   SEND NEXT SEGMENT
   ========================================================= */

function sendNextSegment() {

  if (!canSend()) {

    showEvent(
      `Sending window is full. ACK ${base} is needed before the window can slide.`
    );

    return;

  }

  const seq = nextSeq;

  segments[seq].status = "sent";

  nextSeq++;

  renderAll();

  animatePacket(
    `SEQ ${seq}`,
    "data"
  );

  showEvent(
    `Segment ${seq} has been sent. It is now inside the TCP sending window and is waiting for an ACK.`
  );

}


/* =========================================================
   RECEIVE ACK
   ========================================================= */

function receiveAck() {

  if (base >= nextSeq) {

    showEvent(
      "There are no outstanding segments to acknowledge."
    );

    return;

  }

  const ackNumber = base;

  segments[ackNumber].status = "acked";

  lastAck = ackNumber;

  receiverBuffer.push(ackNumber);

  base++;

  renderAll();

  animatePacket(
    `ACK ${ackNumber}`,
    "ack"
  );

  showEvent(
    `ACK ${ackNumber} received. Segment ${ackNumber} is acknowledged, so the sending window slides forward.`
  );

}


/* =========================================================
   PACKET LOSS
   ========================================================= */

function losePacket() {

  if (base >= nextSeq) {

    showEvent(
      "No outstanding segment is available to mark as lost."
    );

    return;

  }

  const seq = base;

  segments[seq].status = "lost";

  renderAll();

  animatePacket(
    `SEQ ${seq} LOST`,
    "lost"
  );

  showEvent(
    `Segment ${seq} was lost. TCP cannot advance the base beyond this unacknowledged segment.`
  );

}


/* =========================================================
   ANIMATE PACKET
   ========================================================= */

function animatePacket(label, type) {

  const packet =
    document.createElement("div");

  packet.className =
    `packet ${type}`;

  packet.textContent =
    label;

  packetLayer.appendChild(packet);

  packet.addEventListener(
    "animationend",
    () => packet.remove()
  );

}


/* =========================================================
   RENDER EVERYTHING
   ========================================================= */

function renderAll() {

  renderWindow();

  renderReceiver();

  updateState();

}


/* =========================================================
   RENDER SENDING WINDOW
   ========================================================= */

function renderWindow() {

  windowContainer.innerHTML = "";

  const end =
    Math.min(
      getWindowEnd(),
      MAX_SEGMENTS
    );

  for (let seq = base; seq <= end; seq++) {

    const segment =
      document.createElement("div");

    const status =
      segments[seq]?.status || "ready";

    segment.className =
      `segment ${status}`;

    let label = "AVAILABLE";

    if (status === "sent") {
      label = "SENT";
    }

    if (status === "acked") {
      label = "ACKED";
    }

    if (status === "lost") {
      label = "LOST";
    }

    segment.innerHTML = `
      <span class="segment-number">
        ${seq}
      </span>

      <span class="segment-status">
        ${label}
      </span>
    `;

    windowContainer.appendChild(segment);

  }

  windowBadge.textContent =
    `WINDOW = ${windowSize}`;

}


/* =========================================================
   RENDER RECEIVER BUFFER
   ========================================================= */

function renderReceiver() {

  receiverBufferEl.innerHTML = "";

  if (receiverBuffer.length === 0) {

    receiverBufferEl.innerHTML = `
      <span style="
        color:#94a3b8;
        font-size:0.8rem;
        font-weight:700;
      ">
        No acknowledged segments yet
      </span>
    `;

    return;

  }

  receiverBuffer.forEach(seq => {

    const item =
      document.createElement("div");

    item.className =
      "receiver-segment";

    item.innerHTML = `
      <strong>
        ${seq}
      </strong>

      <small>
        RECEIVED
      </small>
    `;

    receiverBufferEl.appendChild(item);

  });

}


/* =========================================================
   UPDATE TCP STATE
   ========================================================= */

function updateState() {

  baseValue.textContent =
    base;

  nextSeqValue.textContent =
    nextSeq;

  windowValue.textContent =
    windowSize;

  lastAckValue.textContent =
    lastAck === null
      ? "—"
      : lastAck;

}


/* =========================================================
   EVENT MESSAGE
   ========================================================= */

function showEvent(message) {

  eventMessage.textContent =
    message;

}


/* =========================================================
   WINDOW SIZE CHANGE
   ========================================================= */

windowSizeSelect.addEventListener(
  "change",
  () => {

    windowSize =
      Number(windowSizeSelect.value);

    renderAll();

    showEvent(
      `Sending window size changed to ${windowSize}. The sender can have up to ${windowSize} unacknowledged segments inside the current window.`
    );

  }
);


/* =========================================================
   BUTTON EVENTS
   ========================================================= */

sendBtn.addEventListener(
  "click",
  sendNextSegment
);

ackBtn.addEventListener(
  "click",
  receiveAck
);

lossBtn.addEventListener(
  "click",
  losePacket
);

resetBtn.addEventListener(
  "click",
  resetState
);


/* =========================================================
   KEYBOARD SHORTCUTS
   ========================================================= */

document.addEventListener(
  "keydown",
  event => {

    if (
      event.target.tagName === "SELECT"
    ) {
      return;
    }

    if (event.key === "s") {
      sendNextSegment();
    }

    if (event.key === "a") {
      receiveAck();
    }

    if (event.key === "l") {
      losePacket();
    }

    if (event.key === "r") {
      resetState();
    }

  }
);


/* =========================================================
   START
   ========================================================= */

initialize();