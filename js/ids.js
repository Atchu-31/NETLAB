(() => {
  const cases = {
    normal: {
      number: "01",
      kicker: "CASE 01 · TRAFFIC BASELINE",
      title: "Normal Traffic",
      scenario: "A client makes a small set of ordinary requests to a web server.",
      events: [
        ["09:41:01", "192.168.1.20 → web server · GET /index.html", "ok"],
        ["09:41:02", "192.168.1.20 → web server · GET /style.css", "ok"],
        ["09:41:03", "192.168.1.20 → web server · GET /image.png", "ok"],
        ["09:41:04", "192.168.1.20 → web server · GET /about.html", "ok"]
      ],
      metrics: [
        ["Events observed", "4 ordinary requests"],
        ["Pattern check", "Expected web browsing"],
        ["Threshold", "No rule exceeded"]
      ],
      result: "NORMAL TRAFFIC",
      resultDetail: "No suspicious behaviour detected · No IDS Alert",
      explanation: "The client requests related web resources at a steady, low rate. The observed activity matches an ordinary browsing pattern and does not cross a detection rule.",
      outcome: "clear",
      symbol: "✓"
    },
    "port-scan": {
      number: "02",
      kicker: "CASE 02 · CONNECTION PATTERN",
      title: "Port Scan",
      scenario: "One source contacts several different service ports on the same host.",
      events: [
        ["09:42:01", "192.168.1.10 → target · Port 21", "alert"],
        ["09:42:02", "192.168.1.10 → target · Port 22", "alert"],
        ["09:42:03", "192.168.1.10 → target · Port 23", "alert"],
        ["09:42:04", "192.168.1.10 → target · Port 25", "alert"],
        ["09:42:05", "192.168.1.10 → target · Port 53", "alert"],
        ["09:42:06", "192.168.1.10 → target · Port 80", "alert"],
        ["09:42:07", "192.168.1.10 → target · Port 443", "alert"]
      ],
      metrics: [
        ["Events observed", "7 connection attempts"],
        ["Distinct ports", "7"],
        ["Rule threshold", "More than 5 ports"]
      ],
      result: "IDS ALERT",
      resultDetail: "Possible Port Scan",
      explanation: "A single source tried many different destination ports in quick succession. This simplified pattern resembles service discovery or port scanning; an alert is raised for review, not automatic blocking.",
      outcome: "alert",
      symbol: "!"
    },
    "brute-force": {
      number: "03",
      kicker: "CASE 03 · AUTHENTICATION PATTERN",
      title: "Brute-Force Attempt",
      scenario: "A simulated account receives repeated failed login attempts in a short interval.",
      events: [
        ["09:43:01", "Account student · Login attempt · FAILED", "alert"],
        ["09:43:02", "Account student · Login attempt · FAILED", "alert"],
        ["09:43:03", "Account student · Login attempt · FAILED", "alert"],
        ["09:43:04", "Account student · Login attempt · FAILED", "alert"],
        ["09:43:05", "Account student · Login attempt · FAILED", "alert"]
      ],
      metrics: [
        ["Events observed", "5 login attempts"],
        ["Failed attempts", "5"],
        ["Threshold", "3 failures"]
      ],
      result: "IDS ALERT",
      resultDetail: "Possible Brute-Force Attack",
      explanation: "Five failed logins exceed the visible threshold of three. Repeated authentication failures may indicate password guessing, so the IDS generates an alert for an analyst.",
      outcome: "alert",
      symbol: "!"
    },
    "high-traffic": {
      number: "04",
      kicker: "CASE 04 · RATE ANOMALY",
      title: "High-Rate Traffic",
      scenario: "A simplified educational DoS-like traffic demonstration: a burst of 100 requests arrives in one simulated second.",
      events: [
        ["09:44:00", "Request 1 received · rate 1 req/s", "ok"],
        ["09:44:00", "Request 2 received · rate 2 req/s", "ok"],
        ["09:44:00", "Request 3 received · rate 3 req/s", "ok"],
        ["09:44:00", "Requests 4–10 received · rate 10 req/s", "alert"],
        ["09:44:00", "Requests 11–25 received · rate 25 req/s", "alert"],
        ["09:44:00", "Requests 26–50 received · rate 50 req/s", "alert"],
        ["09:44:00", "Requests 51–75 received · rate 75 req/s", "alert"],
        ["09:44:00", "Requests 76–100 received · rate 100 req/s", "alert"]
      ],
      metrics: [
        ["Requests observed", "100 in 1 second"],
        ["Current rate", "100 requests/second"],
        ["Normal threshold", "20 requests/second"]
      ],
      result: "IDS ALERT",
      resultDetail: "Abnormally High Traffic Rate",
      explanation: "The simulated rate reaches 100 requests per second, exceeding the example threshold of 20. This illustrates rate-based alerting only; it is not a real DoS detector and generates no network traffic.",
      outcome: "alert",
      symbol: "!"
    },
    signature: {
      number: "05",
      kicker: "CASE 05 · KNOWN PATTERN MATCH",
      title: "Signature-Based Detection",
      scenario: "The IDS compares an observed event identifier against its small local set of known signatures.",
      events: [
        ["09:45:01", "Incoming event · EVENT-218", "ok"],
        ["09:45:02", "Signature set loaded · 3 known patterns", "ok"],
        ["09:45:03", "Pattern comparison · SIM-TEST-001 matched", "alert"]
      ],
      metrics: [
        ["Events observed", "3"],
        ["Known signatures", "3 patterns"],
        ["Pattern check", "SIM-TEST-001 · MATCH"]
      ],
      result: "IDS ALERT",
      resultDetail: "Known Attack Pattern Detected",
      explanation: "The simulated event identifier exactly matches a known test signature, so the IDS alerts. Signature-based detection can miss completely new attacks when no matching signature exists.",
      outcome: "alert",
      symbol: "!"
    },
    "false-positive": {
      number: "06",
      kicker: "CASE 06 · ANALYST REVIEW",
      title: "False Positive",
      scenario: "A scheduled backup creates a short burst of requests that initially resembles suspicious high-rate activity.",
      events: [
        ["09:46:01", "Backup agent → archive service · Request 1", "ok"],
        ["09:46:02", "Backup agent → archive service · Request 2", "ok"],
        ["09:46:03", "Backup agent → archive service · Request 3", "ok"],
        ["09:46:04", "Backup agent → archive service · Request 4", "alert"],
        ["09:46:05", "Backup agent → archive service · Request 5", "alert"],
        ["09:46:06", "IDS rule · more than 3 requests in 6 seconds", "alert"],
        ["09:46:07", "Analyst checks source · approved nightly backup", "ok"]
      ],
      metrics: [
        ["Events observed", "7"],
        ["Initial rule", "Rate threshold exceeded"],
        ["Analyst context", "Approved backup job"]
      ],
      result: "FALSE POSITIVE",
      resultDetail: "Alert triggered, but activity is legitimate.",
      explanation: "The IDS correctly noticed a pattern that met its simple rate rule, but additional context showed that the source was an approved backup. A false positive is an alert on legitimate activity—an alert alone does not prove an attack occurred.",
      outcome: "false-positive",
      symbol: "!"
    }
  };

  const selectors = [...document.querySelectorAll(".ids-case-button")];
  if (!selectors.length) return;

  const elements = {
    kicker: document.getElementById("case-kicker"),
    title: document.getElementById("case-title"),
    scenario: document.getElementById("case-scenario"),
    events: document.getElementById("event-stream"),
    eventCount: document.getElementById("event-count"),
    analysisState: document.getElementById("analysis-state"),
    metrics: [
      document.getElementById("metric-events"),
      document.getElementById("metric-pattern"),
      document.getElementById("metric-threshold")
    ],
    result: document.getElementById("case-result"),
    resultSymbol: document.querySelector(".ids-result-symbol"),
    resultTitle: document.querySelector("#case-result strong"),
    resultDetail: document.querySelector("#case-result p"),
    explanation: document.getElementById("case-explanation"),
    start: document.getElementById("start-case"),
    reset: document.getElementById("reset-case"),
    processing: [...document.querySelectorAll(".ids-processing-step")]
  };

  let selectedCase = "normal";
  let timers = [];
  let running = false;

  function clearTimers() {
    timers.forEach(window.clearTimeout);
    timers = [];
    running = false;
    elements.start.disabled = false;
  }

  function updateProcessing(stage) {
    const stages = ["events", "monitor", "analysis", "decision"];
    const activeIndex = stage === "complete" ? stages.length : stages.indexOf(stage);
    elements.processing.forEach((element) => {
      const index = stages.indexOf(element.dataset.processing);
      element.classList.toggle("is-current", index === activeIndex);
      element.classList.toggle("is-complete", index < activeIndex);
    });
  }

  function showReady(caseData) {
    clearTimers();
    elements.kicker.textContent = caseData.kicker;
    elements.title.textContent = caseData.title;
    elements.scenario.textContent = caseData.scenario;
    elements.events.replaceChildren();

    const empty = document.createElement("li");
    empty.className = "ids-stream-empty";
    empty.textContent = "Start the demonstration to observe events.";
    elements.events.append(empty);

    elements.eventCount.textContent = "0 EVENTS";
    elements.analysisState.textContent = "STANDBY";
    elements.analysisState.className = "ids-analysis-state";
    elements.metrics[0].textContent = "0";
    elements.metrics[1].textContent = "Waiting";
    elements.metrics[2].textContent = "—";
    elements.result.className = "ids-result";
    elements.resultSymbol.textContent = "…";
    elements.resultTitle.textContent = "Ready to observe";
    elements.resultDetail.textContent = "The IDS result will appear when analysis is complete.";
    elements.explanation.textContent = "This is a simulated case. IDS alerts indicate suspicious activity for review; they do not automatically block traffic.";
    updateProcessing("events");
  }

  function addEvent(event, index) {
    if (index === 0) elements.events.replaceChildren();
    const item = document.createElement("li");
    item.className = event[2] === "alert"
      ? "is-alert-event"
      : event[2] === "ok"
        ? "is-ok-event"
        : "";
    const time = document.createElement("span");
    time.className = "ids-event-time";
    time.textContent = event[0];
    const description = document.createElement("span");
    description.textContent = event[1];
    item.append(time, description);
    elements.events.append(item);
    elements.events.scrollTop = elements.events.scrollHeight;
    elements.eventCount.textContent = `${index + 1} / ${cases[selectedCase].events.length} EVENTS`;
    elements.metrics[0].textContent = selectedCase === "high-traffic"
      ? `${[1, 2, 3, 10, 25, 50, 75, 100][index]} requests observed`
      : String(index + 1);
    elements.analysisState.textContent = "OBSERVING";
    elements.analysisState.className = "ids-analysis-state is-running";
  }

  function finishAnalysis(caseData) {
    updateProcessing("complete");
    elements.analysisState.textContent = caseData.outcome === "clear"
      ? "NO ALERT"
      : caseData.outcome === "false-positive"
        ? "ANALYST REVIEW"
        : "RULE MATCHED";
    elements.analysisState.className = caseData.outcome === "clear"
      ? "ids-analysis-state is-clear"
      : "ids-analysis-state is-alert";

    caseData.metrics.forEach((metric, index) => {
      elements.metrics[index].textContent = metric[1];
    });
    elements.result.className = `ids-result is-${caseData.outcome}`;
    elements.resultSymbol.textContent = caseData.symbol;
    elements.resultTitle.textContent = caseData.result;
    elements.resultDetail.textContent = caseData.resultDetail;
    elements.explanation.textContent = caseData.explanation;
    running = false;
    elements.start.disabled = false;
  }

  function startDemonstration() {
    clearTimers();
    running = true;
    elements.start.disabled = true;
    const caseData = cases[selectedCase];
    elements.events.replaceChildren();
    elements.eventCount.textContent = "0 EVENTS";
    elements.analysisState.textContent = "OBSERVING";
    elements.analysisState.className = "ids-analysis-state is-running";
    elements.result.className = "ids-result";
    elements.resultSymbol.textContent = "…";
    elements.resultTitle.textContent = "Analyzing activity";
    elements.resultDetail.textContent = "The IDS is monitoring the simulated event stream.";
    elements.explanation.textContent = "Incoming events are appearing in sequence. The IDS will evaluate the pattern after observation.";
    updateProcessing("monitor");

    const interval = 340;
    caseData.events.forEach((event, index) => {
      timers.push(window.setTimeout(() => addEvent(event, index), index * interval));
    });

    const analysisDelay = caseData.events.length * interval + 280;
    timers.push(window.setTimeout(() => {
      updateProcessing("analysis");
      elements.analysisState.textContent = "ANALYZING";
      elements.analysisState.className = "ids-analysis-state is-running";
      elements.metrics[0].textContent = selectedCase === "high-traffic"
        ? "100 requests in 1 second"
        : String(caseData.events.length);
      elements.metrics[1].textContent = "Evaluating observed pattern";
      elements.metrics[2].textContent = "Checking rule";
    }, analysisDelay));

    timers.push(window.setTimeout(
      () => finishAnalysis(caseData),
      analysisDelay + 650
    ));
  }

  function selectCase(caseId) {
    if (!cases[caseId]) return;
    selectedCase = caseId;
    selectors.forEach((button) => {
      const isSelected = button.dataset.case === caseId;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
    showReady(cases[caseId]);
  }

  selectors.forEach((button) => {
    button.addEventListener("click", () => selectCase(button.dataset.case));
  });
  elements.start.addEventListener("click", startDemonstration);
  elements.reset.addEventListener("click", () => showReady(cases[selectedCase]));
  window.addEventListener("pagehide", clearTimers, { once: true });

  showReady(cases[selectedCase]);
})();
