/* NETLAB - ARQ Control Room
   Guided scenarios for Stop-and-Wait, Go-Back-N and Selective Repeat ARQ.
*/

(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const scenarios = {

    /* STOP-AND-WAIT ARQ */

    stop: {
      title: "Stop-and-Wait ARQ",
      window: "1",
      scenario: "Frame loss, ACK loss and timeout",
      theory: "Only one unacknowledged frame may be in transit. A timer protects the sender when a frame or ACK is lost.",

      steps: [
        [
          "Start transmission", "SENDER",
          "The sender is ready with data frame 0.",
          "The sender may send one frame, then must wait for its ACK.",
          "The receiver is ready for the expected frame 0.",
          "The sender window is one frame; there can be only one outstanding frame.",
          "Ready", "Ready", "0", "0", "Empty", 0, ""
        ],
        [
          "Send frame 0", "CHANNEL",
          "Frame 0 is transmitted toward the receiver.",
          "The sender starts its timer and waits for ACK 0.",
          "The receiver waits for frame 0.",
          "The timer is needed because the channel may lose a frame or its acknowledgement.",
          "Waiting for ACK 0", "Listening", "0", "1", "Empty", 0, "data:0"
        ],
        [
          "Receive frame 0", "RECEIVER",
          "The receiver gets frame 0 correctly and delivers its data.",
          "The sender is still waiting for ACK 0.",
          "The receiver accepts frame 0 and advances its expected sequence number.",
          "A correctly received frame is delivered only once.",
          "Waiting for ACK 0", "Frame 0 accepted", "0", "1", "Empty", 0, ""
        ],
        [
          "Send ACK 0", "CHANNEL",
          "The receiver sends ACK 0, but the ACK is lost in the channel.",
          "The sender does not receive the ACK and continues waiting.",
          "The receiver has already accepted frame 0.",
          "An ACK can be lost even when its data frame arrives successfully.",
          "Timer running", "ACK 0 sent", "0", "1", "Empty", 0, "ack:0:lost"
        ],
        [
          "Timeout expires", "SENDER",
          "No ACK arrives before the timer expires.",
          "The sender retransmits frame 0 because it cannot know whether the data or ACK was lost.",
          "The receiver has already accepted frame 0 and expects the next sequence number.",
          "The sender must retransmit after timeout; sequence numbers let the receiver detect duplicates.",
          "Timeout", "Expecting frame 1", "0", "0", "Empty", 1, ""
        ],
        [
          "Retransmit frame 0", "CHANNEL",
          "The sender sends frame 0 again.",
          "The sender restarts its timer and waits for ACK 0.",
          "The receiver recognises frame 0 as a duplicate and does not deliver it twice.",
          "The receiver discards duplicate data but sends the ACK again.",
          "Waiting for ACK 0", "Duplicate detected", "0", "1", "Empty", 1, "data:0"
        ],
        [
          "ACK 0 arrives", "CHANNEL",
          "The receiver's repeated ACK 0 reaches the sender.",
          "The sender stops the timer and marks frame 0 complete.",
          "The receiver has already delivered frame 0 once.",
          "The ACK confirms successful delivery; the duplicate was not delivered again.",
          "ACK received", "Frame 0 already delivered", "1", "0", "Empty", 1, "ack:0"
        ],
        [
          "Send frame 1", "CHANNEL",
          "The sender transmits frame 1.",
          "The sender starts a new timer and waits for ACK 1.",
          "The receiver expects frame 1.",
          "Stop-and-Wait now advances to the next sequence number.",
          "Waiting for ACK 1", "Listening for frame 1", "1", "0", "Empty", 1, "data:1"
        ],
        [
          "Frame 1 and ACK 1 succeed", "COMPLETE",
          "Frame 1 is received and ACK 1 reaches the sender.",
          "The sender stops the timer and completes the transfer.",
          "The receiver accepts frame 1 and delivers it once.",
          "The protocol recovers from lost ACK through timeout and retransmission.",
          "Complete", "Complete", "2", "0", "Empty", 1, "ack:1"
        ]
      ]
    },

    /* GO-BACK-N ARQ */

    gbn: {
      title: "Go-Back-N ARQ",
      window: "3",
      scenario: "Window transmission with a lost frame",
      theory: "The sender can transmit several frames within its window. The receiver accepts only the next expected frame and sends cumulative ACKs.",

      steps: [
        [
          "Initialise sliding window", "SENDER",
          "The sender and receiver initialise a window of three frames.",
          "The sender may send frames 0, 1 and 2 without waiting for each ACK.",
          "The receiver initially expects frame 0.",
          "Go-Back-N improves link use by allowing multiple outstanding frames.",
          "Ready · window 0–2", "Expecting frame 0", "0", "0", "Empty", 0, ""
        ],
        [
          "Transmit frames 0, 1 and 2", "CHANNEL",
          "The sender pipelines three frames into the channel.",
          "Frames 0, 1 and 2 are sent; the timer is associated with the oldest unacknowledged frame.",
          "The receiver waits for frame 0.",
          "A sliding window allows transmission to continue before acknowledgements return.",
          "Window full", "Listening", "0", "3", "Empty", 0, "data:0"
        ],
        [
          "Frame 0 received", "RECEIVER",
          "Frame 0 arrives correctly and is accepted.",
          "The sender still has frames outstanding.",
          "The receiver accepts frame 0 and now expects frame 1.",
          "The receiver's next expected sequence number advances in order.",
          "Waiting for ACK 0", "Accepted frame 0", "0", "2", "Empty", 0, ""
        ],
        [
          "Frame 1 is lost", "CHANNEL",
          "Frame 1 disappears in the unreliable channel.",
          "The sender does not immediately know that frame 1 was lost.",
          "The receiver is still expecting frame 1.",
          "A missing frame creates a gap in the ordered stream.",
          "Waiting · timer active", "Expecting frame 1", "0", "2", "Empty", 0, "data:1:lost"
        ],
        [
          "Frame 2 arrives out of order", "RECEIVER",
          "Frame 2 arrives, but frame 1 has not arrived.",
          "The sender may already have sent the full window.",
          "The receiver discards frame 2 because Go-Back-N does not buffer out-of-order frames.",
          "Only the next expected frame is accepted in Go-Back-N.",
          "Waiting for cumulative ACK", "Discarded out-of-order frame 2", "0", "1", "Empty", 0, "data:2"
        ],
        [
          "Duplicate ACK 0", "CHANNEL",
          "The receiver repeats ACK 0, indicating that it is still waiting for frame 1.",
          "The sender receives a duplicate cumulative ACK; its base has not advanced.",
          "The receiver continues to acknowledge the last in-order frame.",
          "A cumulative ACK identifies the last in-order frame received in this example.",
          "Base remains 0", "Still expects frame 1", "0", "1", "Empty", 0, "ack:0"
        ],
        [
          "Timeout for frame 1", "SENDER",
          "The timer for the oldest unacknowledged frame expires.",
          "The sender goes back to the base of its window, frame 1.",
          "The receiver still needs frame 1 before it can accept later frames.",
          "Go-Back-N retransmits the lost frame and every later outstanding frame.",
          "Timeout · retransmit from 1", "Expecting frame 1", "0", "0", "Empty", 1, ""
        ],
        [
          "Retransmit frames 1 and 2", "CHANNEL",
          "The sender retransmits frame 1 and then frame 2.",
          "Both outstanding frames are sent again.",
          "The receiver accepts frame 1, then accepts frame 2 in order.",
          "Frames after the lost frame are retransmitted even if they may have reached the receiver earlier.",
          "Retransmitting 1, 2", "Receiving in order", "0", "2", "Empty", 1, "data:1"
        ],
        [
          "Cumulative ACK advances", "COMPLETE",
          "The receiver sends a cumulative acknowledgement covering frames 1 and 2.",
          "The sender advances its base past the acknowledged frames; the window can move forward.",
          "The receiver has accepted frames 0, 1 and 2 in order.",
          "One cumulative ACK can confirm several consecutive frames.",
          "Complete · base 3", "All three frames delivered", "3", "0", "Empty", 1, "ack:2"
        ]
      ]
    },

    /* SELECTIVE REPEAT ARQ */

    sr: {
      title: "Selective Repeat ARQ",
      window: "3",
      scenario: "One lost frame with out-of-order buffering",
      theory: "The receiver acknowledges frames individually and buffers correctly received out-of-order frames. Only missing or damaged frames are retransmitted.",

      steps: [
        [
          "Initialise selective window", "SENDER",
          "The sender and receiver initialise a window of three frames.",
          "The sender may transmit frames 0, 1 and 2.",
          "The receiver can accept and buffer frames that arrive out of order.",
          "Selective Repeat avoids discarding correctly received later frames.",
          "Ready · window 0–2", "Expecting frame 0", "0", "0", "Empty", 0, ""
        ],
        [
          "Transmit frames 0, 1 and 2", "CHANNEL",
          "The sender pipelines three frames into the channel.",
          "Frames 0, 1 and 2 are sent; each frame is tracked individually.",
          "The receiver waits for incoming frames.",
          "Multiple outstanding frames improve throughput on long-delay links.",
          "Window full", "Listening", "0", "3", "Empty", 0, "data:0"
        ],
        [
          "Frame 0 received and ACKed", "RECEIVER",
          "Frame 0 arrives correctly and is delivered.",
          "The sender awaits individual acknowledgements.",
          "The receiver accepts frame 0 and sends ACK 0.",
          "Each frame is acknowledged separately in Selective Repeat.",
          "Waiting for ACKs", "Accepted frame 0", "0", "2", "Empty", 0, "ack:0"
        ],
        [
          "Frame 1 is lost", "CHANNEL",
          "Frame 1 is lost in the channel.",
          "The sender's timer for frame 1 continues independently.",
          "The receiver still expects frame 1 for in-order delivery.",
          "The protocol can isolate the missing frame without discarding other frames.",
          "Waiting for ACK 1", "Gap at frame 1", "0", "2", "Empty", 0, "data:1:lost"
        ],
        [
          "Frame 2 arrives and is buffered", "RECEIVER",
          "Frame 2 arrives even though frame 1 is missing.",
          "The sender may receive ACK 2 independently.",
          "The receiver stores frame 2 in its buffer and sends ACK 2.",
          "Unlike Go-Back-N, Selective Repeat accepts valid out-of-order frames.",
          "Waiting for ACK 1", "Buffered frame 2", "0", "1", "2", 0, "ack:2"
        ],
        [
          "ACK 2 reaches sender", "CHANNEL",
          "ACK 2 arrives, confirming that frame 2 was received.",
          "The sender marks frame 2 acknowledged, but cannot slide past missing frame 1.",
          "The receiver keeps frame 2 buffered until frame 1 arrives.",
          "Selective acknowledgements report individual frame reception.",
          "Frame 2 acknowledged", "Buffer contains 2", "0", "0", "2", 0, "ack:2"
        ],
        [
          "Frame 1 timer expires", "SENDER",
          "The timer for frame 1 expires; other acknowledged frames are not retransmitted.",
          "The sender retransmits only frame 1.",
          "The receiver still has frame 2 safely buffered.",
          "Selective Repeat retransmits only the missing or damaged frame.",
          "Retransmit frame 1 only", "Waiting for frame 1", "0", "0", "2", 1, ""
        ],
        [
          "Frame 1 arrives", "RECEIVER",
          "The retransmitted frame 1 arrives correctly.",
          "The sender waits for ACK 1.",
          "The receiver accepts frame 1, then delivers buffered frame 2 in order.",
          "Buffering allows the receiver to restore the correct sequence without retransmitting frame 2.",
          "Waiting for ACK 1", "Accepted 1 · released buffered 2", "0", "1", "Empty", 1, "data:1"
        ],
        [
          "ACK 1 completes transfer", "COMPLETE",
          "ACK 1 reaches the sender and all three frames are confirmed.",
          "The sender can slide its window forward.",
          "The receiver has delivered frames 0, 1 and 2 in order.",
          "Only frame 1 needed retransmission, making recovery more efficient.",
          "Complete · window advances", "All frames delivered", "3", "0", "Empty", 1, "ack:1"
        ]
      ]
    }
  };


  /* QUIZ QUESTIONS */

  const questions = [
    {
      q: "Which ARQ protocol allows only one unacknowledged frame at a time?",
      a: ["Go-Back-N", "Stop-and-Wait", "Selective Repeat", "All three"],
      c: 1,
      e: "Stop-and-Wait has a sender window size of one."
    },
    {
      q: "In Go-Back-N, what happens to a correctly received frame that arrives after a missing frame?",
      a: ["It is buffered", "It is delivered out of order", "It is discarded", "It is retransmitted by receiver"],
      c: 2,
      e: "The receiver discards out-of-order frames and repeats its cumulative ACK."
    },
    {
      q: "Which protocol buffers correctly received out-of-order frames?",
      a: ["Stop-and-Wait", "Go-Back-N", "Selective Repeat", "None"],
      c: 2,
      e: "Selective Repeat buffers later frames until the missing frame arrives."
    },
    {
      q: "What does a timeout indicate to the sender?",
      a: ["The receiver is powered off", "An expected ACK did not arrive in time", "The frame was definitely corrupted", "The window is full"],
      c: 1,
      e: "A timeout means the sender did not receive the expected ACK before the timer expired."
    },
    {
      q: "Which protocol generally causes the fewest unnecessary retransmissions after one frame is lost?",
      a: ["Go-Back-N", "Selective Repeat", "Stop-and-Wait always", "None"],
      c: 1,
      e: "Selective Repeat retransmits only the missing or damaged frame."
    }
  ];


  /* SIMULATION STATE */

  let protocol = "stop";
  let index = 0;
  let timer = null;
  let quizIndex = 0;
  let quizLocked = false;


  const el = {
    title: $("protocolTitle"),
    counter: $("stepCounter"),
    sender: $("senderState"),
    receiver: $("receiverState"),
    sendWindow: $("sendWindow"),
    receiveWindow: $("receiveWindow"),
    data: $("dataPacket"),
    ack: $("ackPacket"),
    note: $("channelNote"),
    fill: $("progressFill"),
    stepTitle: $("stepTitle"),
    role: $("stepRole"),
    desc: $("stepDescription"),
    senderExp: $("senderExplanation"),
    receiverExp: $("receiverExplanation"),
    why: $("whyExplanation"),
    base: $("baseValue"),
    next: $("nextValue"),
    buffer: $("bufferValue"),
    retry: $("retryValue"),
    log: $("eventLog"),
    play: $("play"),
    prev: $("previous"),
    nextBtn: $("next")
  };


  const current = () => scenarios[protocol].steps[index];


  /* EVENT LOG */

  function addLog(message) {
    const li = document.createElement("li");
    li.textContent = message;
    el.log.appendChild(li);
    el.log.scrollTop = el.log.scrollHeight;
  }


  /* PACKET DISPLAY */

  function paintPacket(node, label, state, isAck = false) {
    node.textContent = label;

    node.className =
      "np-packet " +
      (isAck ? "ack-packet " : "data-packet ") +
      (state === "hidden" ? "" : "show") +
      (state === "lost" ? " lost" : "");
  }


  /* UPDATE THE INTERFACE */

  function render() {
    const data = scenarios[protocol];
    const s = current();
    const total = data.steps.length;

    el.title.textContent = data.title;
    el.counter.textContent = `STEP ${index + 1} / ${total}`;

    $("scenarioLabel").textContent = "Scenario: " + data.scenario;
    $("windowLabel").textContent = "Window size: " + data.window;

    el.sender.textContent = s[6];
    el.receiver.textContent = s[7];

    el.base.textContent = s[8];
    el.next.textContent = s[9];
    el.buffer.textContent = s[10];
    el.retry.textContent = s[11];

    el.stepTitle.textContent = s[0];
    el.role.textContent = s[1];
    el.desc.textContent = s[2];

    el.senderExp.textContent = s[3];
    el.receiverExp.textContent = s[4];
    el.why.textContent = s[5];

    el.note.textContent = s[13] || data.theory;

    const seq = protocol === "stop"
      ? ["0"]
      : ["0", "1", "2"];

    el.sendWindow.innerHTML = seq.map(n =>
      `<span class="${Number(n) < Number(s[8]) ? "acked" : ""}">${n}</span>`
    ).join("");

    el.receiveWindow.innerHTML = seq.map(n =>
      `<span class="${
        String(s[10]).includes(n)
          ? "buffered"
          : Number(n) < Number(s[8])
            ? "acked"
            : ""
      }">${n}</span>`
    ).join("");


    /* Show the current data or ACK packet */

    const event = s[12] || "";

    if (event.startsWith("data:")) {
      const parts = event.split(":");

      paintPacket(
        el.data,
        "FRAME " + parts[1],
        parts[2] === "lost" ? "lost" : "show"
      );

      paintPacket(el.ack, "ACK", "hidden", true);

    } else if (event.startsWith("ack:")) {
      const parts = event.split(":");
      const n = parts[1];

      paintPacket(el.data, "FRAME", "hidden");

      paintPacket(
        el.ack,
        "ACK " + n,
        parts[2] === "lost" ? "lost" : "show",
        true
      );

    } else {
      paintPacket(el.data, "FRAME", "hidden");
      paintPacket(el.ack, "ACK", "hidden", true);
    }


    /* Progress and controls */

    el.fill.style.width = ((index + 1) / total * 100) + "%";

    el.prev.disabled = index === 0;
    el.nextBtn.disabled = index === total - 1;

    el.play.textContent =
      index === total - 1
        ? "↺ Replay"
        : timer
          ? "Ⅱ Pause"
          : "▶ Play";

    if (index === 0) {
      el.log.innerHTML = "<li>Simulation is ready.</li>";
    }
  }


  /* PLAYBACK CONTROLS */

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }

    el.play.textContent = "▶ Play";
  }


  function go(n) {
    stop();

    index = Math.max(
      0,
      Math.min(scenarios[protocol].steps.length - 1, n)
    );

    render();

    const s = current();

    if (s[12]) {
      addLog(s[0] + ": " + s[2]);
    }
  }


  function play() {
    if (timer) {
      stop();
      return;
    }

    if (index === scenarios[protocol].steps.length - 1) {
      index = 0;
      render();
      el.log.innerHTML = "";
    }

    const delay = Number($("speed").value);

    timer = setInterval(() => {
      if (index >= scenarios[protocol].steps.length - 1) {
        stop();
        return;
      }

      index++;
      render();

      const s = current();
      addLog(s[0] + ": " + s[2]);

    }, delay);

    el.play.textContent = "Ⅱ Pause";
  }


  /* PROTOCOL SELECTION */

  function selectProtocol(key) {
    stop();

    protocol = key;
    index = 0;

    document.querySelectorAll(".np-tab").forEach(button => {
      const active = button.dataset.protocol === key;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    el.log.innerHTML = "<li>Simulation is ready.</li>";

    render();
  }


  /* BUTTON EVENT LISTENERS */

  $("restart").addEventListener("click", () => {
    stop();
    index = 0;

    el.log.innerHTML = "<li>Simulation restarted.</li>";

    render();
  });

  $("previous").addEventListener("click", () => {
    go(index - 1);
  });

  $("next").addEventListener("click", () => {
    go(index + 1);
  });

  el.play.addEventListener("click", play);

  $("clearLog").addEventListener("click", () => {
    el.log.innerHTML = "<li>Event log cleared.</li>";
  });

  document.querySelectorAll(".np-tab").forEach(button => {
    button.addEventListener("click", () => {
      selectProtocol(button.dataset.protocol);
    });
  });


  /* QUIZ */

  function renderQuestion() {
    const q = questions[quizIndex];

    quizLocked = false;

    $("quizArea").innerHTML = `
      <p class="np-question">${quizIndex + 1}. ${q.q}</p>

      <div class="np-options">
        ${q.a.map((answer, i) => `
          <button class="np-option" data-answer="${i}">
            ${String.fromCharCode(65 + i)}. ${answer}
          </button>
        `).join("")}
      </div>
    `;

    $("quizFeedback").textContent =
      "Choose an answer to check your understanding.";

    document.querySelectorAll(".np-option").forEach(button => {

      button.addEventListener("click", () => {

        if (quizLocked) return;

        quizLocked = true;

        const chosen = Number(button.dataset.answer);

        document.querySelectorAll(".np-option").forEach((option, i) => {

          option.disabled = true;

          if (i === q.c) {
            option.classList.add("correct");
          }

        });

        if (chosen !== q.c) {
          button.classList.add("wrong");
        }

        $("quizFeedback").textContent =
          (chosen === q.c ? "Correct! " : "Not quite. ") + q.e;

      });

    });

    $("nextQuestion").disabled =
      quizIndex === questions.length - 1;
  }


  $("nextQuestion").addEventListener("click", () => {

    if (quizIndex < questions.length - 1) {
      quizIndex++;
      renderQuestion();
    }

  });


  /* INITIALISE */

  render();
  renderQuestion();

})();