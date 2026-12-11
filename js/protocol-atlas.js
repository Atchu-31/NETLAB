
/* =========================================================
   NETLAB — PROTOCOL ATLAS
   Noiseless Data Link Layer Protocols
   ========================================================= */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const elements = {
    title: $("visTitle"),
    counter: $("visStepCounter"),
    sender: $("nodeSender"),
    receiver: $("nodeReceiver"),
    senderStatus: $("senderStatus"),
    receiverStatus: $("receiverStatus"),
    frame: $("framePacket"),
    frameLabel: $("frameLabel"),
    ack: $("ackPacket"),
    channel: $("paChannel"),
    ackArrow: $("ackArrowLabel"),
    progress: $("progressFill"),
    progressSteps: $("progressSteps"),
    stepTitle: $("stepTitle"),
    badge: $("stepBadge"),
    what: $("stepWhat"),
    senderText: $("stepSender"),
    receiverText: $("stepReceiver"),
    why: $("stepWhy"),
    log: $("eventLog"),
    theory: $("theoryContent"),
    play: $("btnPlay"),
    prev: $("btnPrev"),
    next: $("btnNext"),
    restart: $("btnRestart"),
    speed: $("speedSelect")
  };

  const protocols = [
    {
      name: "Unrestricted Simplex Protocol",
      theory: `
        <h3>How it works</h3>
        <ul class="pa-theory-list">
          <li>Communication takes place in one direction.</li>
          <li>The sender continuously sends frames.</li>
          <li>The receiver is always ready to accept frames.</li>
          <li>No acknowledgements are required.</li>
          <li>No flow control or error recovery is used.</li>
        </ul>
        <p class="field-help"><strong>Assumption:</strong> The receiver has an infinite processing capacity and buffer space for this idealised model.</p>
        <div class="pa-theory-formula">Sender → Receiver</div>
      `,
      steps: [
        {
          title: "Initialise communication",
          role: "SENDER",
          what: "The sender and receiver are ready for one-way communication.",
          sender: "The sender has data frames ready for transmission.",
          receiver: "The receiver is always ready to accept incoming frames.",
          why: "This protocol assumes an ideal receiver that never becomes overloaded.",
          senderState: "idle",
          receiverState: "idle",
          senderStatus: "Ready",
          receiverStatus: "Ready",
          action: "none",
          log: "Sender and receiver are initialised."
        },
        {
          title: "Prepare Frame 1",
          role: "SENDER",
          what: "The sender takes the first packet from the network layer and prepares a frame.",
          sender: "The sender encapsulates the packet into Frame 1.",
          receiver: "The receiver remains ready to receive data.",
          why: "The Data Link Layer organises network-layer packets into frames.",
          senderState: "sending",
          receiverState: "idle",
          senderStatus: "Preparing frame",
          receiverStatus: "Ready",
          action: "none",
          log: "Frame 1 is prepared by the sender."
        },
        {
          title: "Transmit Frame 1",
          role: "CHANNEL",
          what: "Frame 1 travels through the noiseless communication channel.",
          sender: "The sender transmits Frame 1 without waiting for an ACK.",
          receiver: "The receiver waits for the incoming frame.",
          why: "The channel is assumed to be perfect, so the frame cannot be lost or corrupted.",
          senderState: "sending",
          receiverState: "receiving",
          senderStatus: "Transmitting",
          receiverStatus: "Receiving",
          action: "frame",
          frame: "FRAME 1",
          log: "Frame 1 is transmitted through the channel."
        },
        {
          title: "Receive Frame 1",
          role: "RECEIVER",
          what: "The receiver successfully receives Frame 1.",
          sender: "The sender can continue preparing subsequent frames.",
          receiver: "The receiver accepts Frame 1.",
          why: "The receiver is assumed to be always ready and capable of accepting every frame.",
          senderState: "sending",
          receiverState: "receiving",
          senderStatus: "Sending next",
          receiverStatus: "Frame received",
          action: "none",
          log: "Receiver successfully accepts Frame 1."
        },
        {
          title: "Transmit Frame 2",
          role: "CHANNEL",
          what: "The sender sends the next frame without waiting for acknowledgement.",
          sender: "The sender transmits Frame 2 immediately.",
          receiver: "The receiver is ready to accept Frame 2.",
          why: "There is no flow-control mechanism restricting the sender.",
          senderState: "sending",
          receiverState: "receiving",
          senderStatus: "Transmitting",
          receiverStatus: "Receiving",
          action: "frame",
          frame: "FRAME 2",
          log: "Frame 2 is transmitted."
        },
        {
          title: "Receive Frame 2",
          role: "RECEIVER",
          what: "The receiver successfully accepts Frame 2.",
          sender: "The sender continues transmission independently.",
          receiver: "The receiver accepts Frame 2 and delivers its packet to the network layer.",
          why: "No acknowledgement is needed in this idealised protocol.",
          senderState: "sending",
          receiverState: "processing",
          senderStatus: "Continuing",
          receiverStatus: "Processing",
          action: "none",
          log: "Frame 2 is received and processed."
        },
        {
          title: "Transmission complete",
          role: "COMPLETE",
          what: "Both example frames have been delivered successfully.",
          sender: "The sender has transmitted the available example frames.",
          receiver: "The receiver has accepted both frames.",
          why: "This protocol demonstrates unrestricted one-way data transmission without flow control.",
          senderState: "idle",
          receiverState: "idle",
          senderStatus: "Complete",
          receiverStatus: "Complete",
          action: "none",
          log: "Transmission completed. No ACKs were exchanged."
        }
      ]
    },
    {
      name: "Simplex Stop-and-Wait Protocol",
      theory: `
        <h3>How it works</h3>
        <ul class="pa-theory-list">
          <li>The sender sends only one frame at a time.</li>
          <li>The sender waits for an acknowledgement.</li>
          <li>The receiver sends an ACK after accepting a frame.</li>
          <li>The next frame is sent only after the ACK arrives.</li>
          <li>Flow control prevents the sender from overwhelming the receiver.</li>
        </ul>
        <p class="field-help"><strong>Important:</strong> This is the noiseless Stop-and-Wait protocol, not Stop-and-Wait ARQ. There is no timeout or retransmission.</p>
        <div class="pa-theory-formula">Send → Wait → ACK → Send next</div>
      `,
      steps: [
        {
          title: "Initialise communication",
          role: "SENDER",
          what: "The sender and receiver prepare for one-way data transmission.",
          sender: "The sender has multiple frames ready but will send only one at a time.",
          receiver: "The receiver is ready to accept a frame.",
          why: "Stop-and-Wait introduces flow control by allowing only one outstanding frame.",
          senderState: "idle",
          receiverState: "idle",
          senderStatus: "Ready",
          receiverStatus: "Ready",
          action: "none",
          log: "Stop-and-Wait communication is initialised."
        },
        {
          title: "Prepare Frame 1",
          role: "SENDER",
          what: "The sender prepares Frame 1 for transmission.",
          sender: "The sender takes the first packet and creates Frame 1.",
          receiver: "The receiver waits for the frame.",
          why: "Only one frame is allowed to be outstanding at a time.",
          senderState: "sending",
          receiverState: "idle",
          senderStatus: "Preparing frame",
          receiverStatus: "Waiting",
          action: "none",
          log: "Sender prepares Frame 1."
        },
        {
          title: "Send Frame 1",
          role: "CHANNEL",
          what: "Frame 1 travels from the sender to the receiver.",
          sender: "The sender transmits Frame 1 and then waits.",
          receiver: "The receiver receives the incoming frame.",
          why: "The sender must not send another frame until the acknowledgement arrives.",
          senderState: "waiting",
          receiverState: "receiving",
          senderStatus: "Waiting for ACK",
          receiverStatus: "Receiving",
          action: "frame",
          frame: "FRAME 1",
          log: "Frame 1 is transmitted. Sender enters waiting state."
        },
        {
          title: "Receive and process Frame 1",
          role: "RECEIVER",
          what: "The receiver accepts and processes Frame 1.",
          sender: "The sender remains idle and waits for feedback.",
          receiver: "The receiver delivers the packet to the network layer.",
          why: "The receiver processes the frame before acknowledging it.",
          senderState: "waiting",
          receiverState: "processing",
          senderStatus: "Waiting for ACK",
          receiverStatus: "Processing",
          action: "none",
          log: "Receiver successfully processes Frame 1."
        },
        {
          title: "Send acknowledgement",
          role: "ACK",
          what: "The receiver sends an acknowledgement to confirm successful reception.",
          sender: "The sender continues waiting for the ACK.",
          receiver: "The receiver sends ACK 1 to the sender.",
          why: "The acknowledgement informs the sender that Frame 1 has been accepted and processed.",
          senderState: "waiting",
          receiverState: "sending",
          senderStatus: "Waiting for ACK",
          receiverStatus: "Sending ACK",
          action: "ack",
          log: "Receiver sends ACK 1."
        },
        {
          title: "Receive ACK 1",
          role: "SENDER",
          what: "The sender receives ACK 1 and is allowed to transmit the next frame.",
          sender: "The sender receives the acknowledgement and leaves the waiting state.",
          receiver: "The receiver is ready for the next frame.",
          why: "The acknowledgement acts as permission to proceed with the next frame.",
          senderState: "sending",
          receiverState: "idle",
          senderStatus: "ACK received",
          receiverStatus: "Ready",
          action: "none",
          log: "Sender receives ACK 1. Frame 1 transmission cycle is complete."
        },
        {
          title: "Send Frame 2",
          role: "CHANNEL",
          what: "The sender now transmits Frame 2.",
          sender: "The sender sends the next frame after receiving ACK 1.",
          receiver: "The receiver accepts Frame 2.",
          why: "The sender can proceed only after receiving the previous acknowledgement.",
          senderState: "waiting",
          receiverState: "receiving",
          senderStatus: "Waiting for ACK",
          receiverStatus: "Receiving",
          action: "frame",
          frame: "FRAME 2",
          log: "Frame 2 is transmitted."
        },
        {
          title: "Receive Frame 2",
          role: "RECEIVER",
          what: "The receiver successfully processes Frame 2.",
          sender: "The sender waits for ACK 2.",
          receiver: "The receiver accepts Frame 2 and delivers its packet.",
          why: "The same one-frame-at-a-time rule applies to every frame.",
          senderState: "waiting",
          receiverState: "processing",
          senderStatus: "Waiting for ACK",
          receiverStatus: "Processing",
          action: "none",
          log: "Receiver successfully processes Frame 2."
        },
        {
          title: "Send ACK 2",
          role: "ACK",
          what: "The receiver sends ACK 2 to confirm successful reception of Frame 2.",
          sender: "The sender waits for the second acknowledgement.",
          receiver: "The receiver transmits ACK 2.",
          why: "Each frame must be acknowledged before the sender proceeds.",
          senderState: "waiting",
          receiverState: "sending",
          senderStatus: "Waiting for ACK",
          receiverStatus: "Sending ACK",
          action: "ack",
          log: "Receiver sends ACK 2."
        },
        {
          title: "Transmission complete",
          role: "COMPLETE",
          what: "The sender receives ACK 2. Both frames have been delivered successfully.",
          sender: "The sender has completed both transmission cycles.",
          receiver: "The receiver has accepted and processed both frames.",
          why: "Stop-and-Wait provides flow control, but this noiseless version does not perform error recovery.",
          senderState: "idle",
          receiverState: "idle",
          senderStatus: "Complete",
          receiverStatus: "Complete",
          action: "none",
          log: "ACK 2 received. Transmission completed successfully."
        }
      ]
    }
  ];

  let protocolIndex = 0;
  let stepIndex = 0;
  let timer = null;
  let playing = false;

  const currentProtocol = () => protocols[protocolIndex];
  const currentStep = () => currentProtocol().steps[stepIndex];

  function stopPlayback() {
    if (timer) clearTimeout(timer);
    timer = null;
    playing = false;
    elements.play.textContent = "▶";
    elements.play.title = "Play";
    elements.play.setAttribute("aria-label", "Play");
  }

  function setNode(node, state) {
    node.className = "pa-node " + (state ? "state-" + state : "");
  }

  function clearPackets() {
    elements.frame.className = "pa-frame";
    elements.ack.className = "pa-ack";
    elements.frame.style.opacity = "0";
    elements.ack.style.opacity = "0";
  }

  function animatePacket(type, label) {
    const packet = type === "frame" ? elements.frame : elements.ack;
    packet.className = type === "frame" ? "pa-frame" : "pa-ack";

    if (type === "frame") {
      elements.frameLabel.textContent = label || "FRAME";
    }

    packet.style.opacity = "1";
    void packet.offsetWidth;
    packet.classList.add("anim-send");

    packet.addEventListener("animationend", () => {
      packet.classList.remove("anim-send");
      packet.classList.add("anim-done");
    }, { once: true });
  }

  function renderProgress() {
    const steps = currentProtocol().steps;
    const percent = steps.length > 1
      ? (stepIndex / (steps.length - 1)) * 100
      : 0;

    elements.progress.style.width = percent + "%";
    elements.progressSteps.innerHTML = "";

    steps.forEach((_, index) => {
      const dot = document.createElement("span");
      dot.className = "pa-progress-dot";

      if (index < stepIndex) dot.classList.add("done");
      if (index === stepIndex) dot.classList.add("current");

      elements.progressSteps.appendChild(dot);
    });

    elements.counter.textContent =
      `STEP ${stepIndex + 1} / ${steps.length}`;

    elements.progress.parentElement.setAttribute(
      "aria-valuenow",
      String(stepIndex + 1)
    );
    elements.progress.parentElement.setAttribute(
      "aria-valuemax",
      String(steps.length)
    );
  }

  function addLog(step, index) {
    if (index === 0) {
      elements.log.innerHTML = "";
    }

    const li = document.createElement("li");
    li.className = "pa-log-item";

    const roleClass = {
      SENDER: "log-sender",
      RECEIVER: "log-receiver",
      CHANNEL: "log-channel",
      ACK: "log-ack",
      COMPLETE: "log-receiver"
    };

    li.classList.add(roleClass[step.role] || "log-channel");

    const number = document.createElement("span");
    number.className = "pa-log-step";
    number.textContent = index + 1;

    const text = document.createElement("span");
    text.className = "pa-log-text";

    const strong = document.createElement("strong");
    strong.textContent = step.title;

    const description = document.createElement("span");
    description.textContent = step.log;

    text.append(strong, description);
    li.append(number, text);
    elements.log.appendChild(li);
  }

  function renderStep() {
    const step = currentStep();
    const protocol = currentProtocol();

    elements.title.textContent = protocol.name;
    elements.stepTitle.textContent =
      `Step ${stepIndex + 1} — ${step.title}`;
    elements.badge.textContent = step.role;
    elements.what.textContent = step.what;
    elements.senderText.textContent = step.sender;
    elements.receiverText.textContent = step.receiver;
    elements.why.textContent = step.why;

    elements.senderStatus.textContent = step.senderStatus;
    elements.receiverStatus.textContent = step.receiverStatus;

    setNode(elements.sender, step.senderState);
    setNode(elements.receiver, step.receiverState);

    clearPackets();

    elements.ackArrow.style.visibility =
      protocolIndex === 1 ? "visible" : "hidden";

    if (step.action === "frame") {
      animatePacket("frame", step.frame);
    } else if (step.action === "ack") {
      animatePacket("ack");
    }

    renderProgress();

    elements.prev.disabled = stepIndex === 0;
    elements.next.disabled =
      stepIndex === protocol.steps.length - 1;

    addLog(step, stepIndex);
  }

  function renderProtocol() {
    stopPlayback();
    stepIndex = 0;

    document.querySelectorAll(".pa-proto-btn").forEach((button) => {
      const active = Number(button.dataset.proto) === protocolIndex;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    elements.theory.innerHTML = currentProtocol().theory;
    renderStep();
  }

  function nextStep() {
    if (stepIndex < currentProtocol().steps.length - 1) {
      stepIndex++;
      renderStep();
    } else {
      stopPlayback();
    }
  }

  function previousStep() {
    if (stepIndex > 0) {
      stepIndex--;
      renderStep();
    }
  }

  function play() {
    if (playing) {
      stopPlayback();
      return;
    }

    if (stepIndex >= currentProtocol().steps.length - 1) {
      stepIndex = 0;
      renderStep();
    }

    playing = true;
    elements.play.textContent = "Ⅱ";
    elements.play.title = "Pause";
    elements.play.setAttribute("aria-label", "Pause");

    function advance() {
      if (!playing) return;

      if (stepIndex >= currentProtocol().steps.length - 1) {
        stopPlayback();
        return;
      }

      const delay = Number(elements.speed.value) || 1000;

      timer = setTimeout(() => {
        if (!playing) return;
        nextStep();

        if (stepIndex >= currentProtocol().steps.length - 1) {
          stopPlayback();
        } else {
          advance();
        }
      }, delay);
    }

    advance();
  }

  function restart() {
    stopPlayback();
    stepIndex = 0;
    renderStep();
  }

  function clearLog() {
    elements.log.innerHTML =
      '<li class="pa-log-empty">Event log cleared. Continue playback to record events.</li>';
  }

  document.querySelectorAll(".pa-proto-btn").forEach((button) => {
    button.addEventListener("click", () => {
      protocolIndex = Number(button.dataset.proto);
      renderProtocol();
    });
  });

  elements.play.addEventListener("click", play);
  elements.next.addEventListener("click", () => {
    stopPlayback();
    nextStep();
  });
  elements.prev.addEventListener("click", () => {
    stopPlayback();
    previousStep();
  });
  elements.restart.addEventListener("click", restart);
  $("btnClearLog").addEventListener("click", clearLog);

  elements.speed.addEventListener("change", () => {
    if (playing) {
      stopPlayback();
      play();
    }
  });

  renderProtocol();

})();
