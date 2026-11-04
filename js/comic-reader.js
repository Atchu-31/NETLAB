
const comicViewer = document.getElementById("comic-viewer");
const comicFrame = document.getElementById("comic-pdf");
const loadingScreen = document.getElementById("comic-loading");

const zoomInButton = document.getElementById("zoom-in");
const zoomOutButton = document.getElementById("zoom-out");
const zoomLevel = document.getElementById("zoom-level");
const fullscreenButton = document.getElementById("fullscreen-btn");

let zoom = 100;

function hideLoadingScreen() {
  loadingScreen.hidden = true;
}

// Hide the loading screen when the iframe loads.
// The delay gives Firefox time to begin rendering its PDF viewer.
comicFrame.addEventListener("load", () => {
  setTimeout(hideLoadingScreen, 800);
});

function updateZoom() {
  zoomLevel.textContent = `${zoom}%`;

  const baseURL = comicFrame.src.split("#")[0];
  comicFrame.src = `${baseURL}#toolbar=1&navpanes=1&zoom=${zoom}`;
}

zoomInButton.addEventListener("click", () => {
  if (zoom < 200) {
    zoom += 10;
    updateZoom();
  }
});

zoomOutButton.addEventListener("click", () => {
  if (zoom > 50) {
    zoom -= 10;
    updateZoom();
  }
});

fullscreenButton.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await comicViewer.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
});

document.addEventListener("fullscreenchange", () => {
  fullscreenButton.textContent = document.fullscreenElement
    ? "Exit Fullscreen"
    : "Fullscreen";
});
