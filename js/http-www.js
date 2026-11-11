(() => {
  const form = document.getElementById("request-form");
  if (!form) return;

  const methodInput = document.getElementById("request-method");
  const hostInput = document.getElementById("request-host");
  const pathInput = document.getElementById("request-path");
  const acceptInput = document.getElementById("request-accept");
  const bodyInput = document.getElementById("request-body");
  const bodyField = document.getElementById("body-field");
  const bodyHint = document.getElementById("body-hint");
  const requestOutput = document.querySelector("#request-output code");
  const responseOutput = document.querySelector("#response-output code");
  const responseStatus = document.getElementById("response-status");
  const flowStatus = document.getElementById("flow-status");
  const formError = document.getElementById("form-error");
  const buildButton = document.getElementById("build-request");
  const flowSteps = [...document.querySelectorAll(".http-flow-step")];
  let animationTimers = [];

  const knownResources = new Set(["/index.html", "/about.html", "/login"]);

  function updateBodyAvailability() {
    const acceptsBody = methodInput.value === "POST" || methodInput.value === "PUT";
    bodyInput.disabled = !acceptsBody;
    bodyField.classList.toggle("is-disabled", !acceptsBody);
    bodyHint.textContent = acceptsBody
      ? "Sent with Content-Type: application/x-www-form-urlencoded"
      : "Only sent with POST or PUT";
  }

  function normalizeHost(value) {
    const host = value.trim();
    const parsed = new URL(`http://${host}`);
    if (
      !host ||
      parsed.hostname !== host.split(":")[0].toLowerCase() ||
      parsed.username ||
      parsed.password ||
      parsed.pathname !== "/" ||
      parsed.search ||
      parsed.hash ||
      /\s/.test(host)
    ) {
      throw new Error("Enter a domain such as www.example.com, without a URL path.");
    }
    return host;
  }

  function normalizePath(value) {
    const path = value.trim();
    if (!path.startsWith("/") || /[\r\n\s]/.test(path)) {
      throw new Error("Enter a resource path beginning with / and without spaces.");
    }
    return path;
  }

  function createResponse(method, path, host, body, accept) {
    const exists = knownResources.has(path);
    let status;
    let pageContent;

    if (method === "POST" && path === "/login") {
      const username = new URLSearchParams(body).get("username");
      status = "200 OK";
      pageContent = `<h1>Login request received</h1><p>Welcome, ${escapeHtml(username || "student")}.</p><p>This demo server does not authenticate credentials.</p>`;
    } else if (method === "POST" || method === "PUT") {
      status = exists ? "200 OK" : "404 Not Found";
      pageContent = exists
        ? `<h1>${method === "POST" ? "Request received" : "Resource updated"}</h1><p>${escapeHtml(path)} on ${escapeHtml(host)}.</p>`
        : `<h1>Not Found</h1><p>${escapeHtml(path)} does not exist on ${escapeHtml(host)}.</p>`;
    } else if (method === "DELETE") {
      status = exists ? "200 OK" : "404 Not Found";
      pageContent = exists
        ? `<h1>Resource deleted</h1><p>${escapeHtml(path)} on ${escapeHtml(host)}.</p>`
        : `<h1>Not Found</h1><p>${escapeHtml(path)} does not exist on ${escapeHtml(host)}.</p>`;
    } else if (exists) {
      status = "200 OK";
      const resourceTitle = path === "/index.html"
        ? "Welcome to the Web"
        : path === "/about.html"
          ? "About this site"
          : "Login";
      pageContent = `<h1>${resourceTitle}</h1><p>Example response for ${escapeHtml(host)}${escapeHtml(path)}.</p>`;
    } else {
      status = "404 Not Found";
      pageContent = `<h1>Not Found</h1><p>${escapeHtml(path)} does not exist on ${escapeHtml(host)}.</p>`;
    }

    if (
      status.startsWith("200") &&
      accept !== "*/*" &&
      !accept.split(",").some((mediaType) => mediaType.trim() === "text/html")
    ) {
      status = "406 Not Acceptable";
      pageContent = "<h1>Not Acceptable</h1><p>This demo server only returns HTML resources.</p>";
    }

    const responseBody = `<!doctype html><html><body>${pageContent}</body></html>`;
    const contentLength = new TextEncoder().encode(responseBody).length;
    return {
      status,
      text: [
        `HTTP/1.1 ${status}`,
        "Content-Type: text/html; charset=utf-8",
        `Content-Length: ${contentLength}`,
        "",
        responseBody
      ].join("\n")
    };
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function resetFlow() {
    animationTimers.forEach(window.clearTimeout);
    animationTimers = [];
    flowSteps.forEach((step) => step.classList.remove("is-active", "is-complete"));
  }

  function animateFlow() {
    resetFlow();
    buildButton.disabled = true;

    flowSteps.forEach((step, index) => {
      const timer = window.setTimeout(() => {
        flowSteps.forEach((currentStep, currentIndex) => {
          currentStep.classList.toggle("is-active", currentIndex === index);
          if (currentIndex < index) currentStep.classList.add("is-complete");
        });
        flowStatus.textContent = [
          "Browser prepares request",
          "Request sent to server",
          "Server processes request",
          "Server returns response",
          "Browser receives response",
          "Browser renders the page"
        ][index];

        if (index === flowSteps.length - 1) {
          flowSteps[index].classList.remove("is-active");
          flowSteps[index].classList.add("is-complete");
          buildButton.disabled = false;
        }
      }, index * 450);
      animationTimers.push(timer);
    });
  }

  methodInput.addEventListener("change", updateBodyAvailability);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.hidden = true;
    formError.textContent = "";

    try {
      const method = methodInput.value;
      const host = normalizeHost(hostInput.value);
      const path = normalizePath(pathInput.value);
      const accept = acceptInput.value;
      const body = bodyInput.disabled ? "" : bodyInput.value.trim();
      const headers = [
        `Host: ${host}`,
        `Accept: ${accept}`
      ];

      if (body && (method === "POST" || method === "PUT")) {
        headers.push("Content-Type: application/x-www-form-urlencoded");
        headers.push(`Content-Length: ${new TextEncoder().encode(body).length}`);
      }

      requestOutput.textContent = [
        `${method} ${path} HTTP/1.1`,
        ...headers,
        "",
        body
      ].join("\n");

      const response = createResponse(method, path, host, body, accept);
      responseOutput.textContent = response.text;
      responseStatus.textContent = response.status;
      responseStatus.classList.toggle("is-success", response.status.startsWith("200"));
      responseStatus.classList.toggle("is-error", !response.status.startsWith("200"));
      animateFlow();
    } catch (error) {
      formError.textContent = error instanceof Error
        ? error.message
        : "The request could not be built.";
      formError.hidden = false;
    }
  });

  updateBodyAvailability();
})();
