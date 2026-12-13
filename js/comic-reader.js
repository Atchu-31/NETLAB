/* =========================================================
   NETLAB COMIC READER
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

  const comicFrame = document.getElementById("comic-pdf");
  const comicViewer = document.getElementById("comic-viewer");

  const zoomInButton = document.getElementById("zoom-in");
  const zoomOutButton = document.getElementById("zoom-out");
  const zoomLevel = document.getElementById("zoom-level");

  const fullscreenButton =
    document.getElementById("fullscreen-btn");

  const comicTitle =
    document.getElementById("comic-title");

  const comicSubtitle =
    document.getElementById("comic-subtitle");

  const comicDescription =
    document.getElementById("comic-description");

  const downloadPdf =
    document.getElementById("download-pdf");

  const breadcrumbUnit =
    document.getElementById("breadcrumb-unit");

  const breadcrumbTopic =
    document.getElementById("breadcrumb-topic");

  const comicUnitLabel =
    document.getElementById("comic-unit-label");

  const backToUnit =
    document.getElementById("back-to-unit");

  const topBackToUnit =
    document.getElementById("top-back-to-unit");

  const footerUnit =
    document.getElementById("site-footer-unit");

  const footerUnitLink =
    document.getElementById("site-footer-link");


  /* =======================================================
     COMIC FILES
     ======================================================= */

  const comics = {

    "ipv4-ipv6": {
      title: "IPv4 and IPv6",
      subtitle: "IPv4 and IPv6 Addressing",
      description:
        "Learn IPv4 and IPv6 addressing through an illustrated comic lesson.",
      unit: "UNIT 3",
      explanationKey: "ipv4-ipv6",
      pdf: "../assets/comics/unit-3/IPv4-and-IPv6-address.pdf",
      unitPage: "unit-3.html"
    },

    "framing-ddl": {
      title: "Framing",
      subtitle: "Framing in Data Link Layer",
      description:
        "Learn how data is divided into frames through an illustrated Data Link Layer comic.",
      unit: "UNIT 2",
      explanationKey: "framing",
      pdf: "../assets/comics/unit-2/framing-in-ddl.pdf",
      unitPage: "unit-2.html"
    },

    "rsa": {
      title: "RSA",
      subtitle: "RSA Public-Key Cryptography",
      description:
        "Explore RSA public-key cryptography through an illustrated comic lesson.",
      unit: "UNIT 5",
      explanationKey: "rsa",
      pdf: "../assets/comics/unit-5/rsa.pdf",
      unitPage: "unit-5.html"
    },

    "udp": {
      title: "UDP",
      subtitle: "User Datagram Protocol",
      description:
        "Learn about UDP and datagram delivery through an illustrated comic lesson.",
      unit: "UNIT 4",
      explanationKey: "udp",
      pdf: "../assets/comics/unit-5/udp.pdf",
      unitPage: "unit-4.html"
    }

  };


  /* =======================================================
     READ ?comic=
     ======================================================= */

  const params =
    new URLSearchParams(window.location.search);

  const comicKey =
    params.get("comic") || "ipv4-ipv6";

  const comic =
    comics[comicKey] || comics["ipv4-ipv6"];

  const explanationElement =
    document.getElementById("topic-explanation");

  if (comic.explanationKey) {
    window.renderNETLABTopicExplanation(
      explanationElement,
      comic.explanationKey
    );
  }


  console.log("Comic selected:", comicKey);
  console.log("PDF path:", comic.pdf);


  /* =======================================================
     UPDATE PAGE TEXT
     ======================================================= */

  document.title =
    `${comic.title} Comic | NETLAB`;

  if (comicTitle) {
    comicTitle.innerHTML =
      `${comic.title} <span>Comic</span>`;
  }

  if (comicSubtitle) {
    comicSubtitle.textContent =
      comic.subtitle;
  }

  if (comicDescription) {
    comicDescription.textContent =
      comic.description;
  }

  if (breadcrumbUnit) {
    breadcrumbUnit.textContent =
      comic.unit;
    breadcrumbUnit.href =
      comic.unitPage;
  }

  if (breadcrumbTopic) {
    breadcrumbTopic.textContent =
      comic.title.toUpperCase();
  }

  if (comicUnitLabel) {
    comicUnitLabel.textContent =
      `COMPUTER NETWORKS · ${comic.unit}`;
  }

  if (backToUnit) {
    backToUnit.href =
      comic.unitPage;

    backToUnit.textContent =
      `← Back to ${comic.unit}`;
  }

  if (topBackToUnit) {
    topBackToUnit.href = comic.unitPage;
    topBackToUnit.textContent = `← Back to ${comic.unit}`;
  }

  const activeUnitLink =
    document.querySelector(`.topic-common-nav a[href="${comic.unitPage}"]`);
  if (activeUnitLink) {
    activeUnitLink.setAttribute("aria-current", "page");
  }

  if (footerUnit) {
    footerUnit.textContent =
      `${comic.unit} · ${comic.title}`;
  }

  if (footerUnitLink) {
    footerUnitLink.href =
      comic.unitPage;

    footerUnitLink.textContent =
      `← Back to ${comic.unit}`;
  }


  /* =======================================================
     LOAD PDF
     ======================================================= */

  if (comicFrame) {

    const pdfURL =
      `${comic.pdf}#toolbar=1&navpanes=1&view=FitH`;

    console.log("Loading PDF:", pdfURL);

    comicFrame.src = pdfURL;

  } else {

    console.error("ERROR: #comic-pdf iframe was not found.");

  }


  /* =======================================================
     DOWNLOAD PDF
     ======================================================= */

  if (downloadPdf) {
    downloadPdf.href = comic.pdf;
  }


  /* =======================================================
     ZOOM
     ======================================================= */

  let zoom = 100;


  function updateZoom() {

    if (!comicFrame) {
      return;
    }

    if (zoomLevel) {
      zoomLevel.textContent =
        `${zoom}%`;
    }

    comicFrame.src =
      `${comic.pdf}#toolbar=1&navpanes=1&zoom=${zoom}`;

  }


  if (zoomInButton) {

    zoomInButton.addEventListener(
      "click",
      function () {

        if (zoom < 200) {
          zoom += 10;
          updateZoom();
        }

      }
    );

  }


  if (zoomOutButton) {

    zoomOutButton.addEventListener(
      "click",
      function () {

        if (zoom > 50) {
          zoom -= 10;
          updateZoom();
        }

      }
    );

  }


  /* =======================================================
     FULLSCREEN
     ======================================================= */

  if (fullscreenButton && comicViewer) {

    fullscreenButton.addEventListener(
      "click",
      async function () {

        try {

          if (!document.fullscreenElement) {

            await comicViewer.requestFullscreen();

          } else {

            await document.exitFullscreen();

          }

        } catch (error) {

          console.error(
            "Fullscreen error:",
            error
          );

        }

      }
    );

  }


  /* =======================================================
     FULLSCREEN BUTTON TEXT
     ======================================================= */

  document.addEventListener(
    "fullscreenchange",
    function () {

      if (!fullscreenButton) {
        return;
      }

      fullscreenButton.textContent =
        document.fullscreenElement
          ? "Exit Fullscreen"
          : "Fullscreen";

    }
  );

});