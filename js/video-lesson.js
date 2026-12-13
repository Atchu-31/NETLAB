const videoLessons = {
  "flow-and-error-control": {
    title: "Flow and Error Control",
    unit: "Unit 2",
    unitPage: "unit-2.html",
    description:
      "Understand how flow control regulates the rate of data transmission and how error control detects and handles transmission errors.",
    explanationKey: "flow-error-control",
    video: "../assets/videos/unit-2/flow-and-error-control.mp4"
  },

  "mac-sublayer": {
    title: "MAC Sublayer",
    unit: "Unit 2",
    unitPage: "unit-2.html",
    description:
      "Learn about the Medium Access Control sublayer and how devices share access to a communication medium.",
    explanationKey: "mac-sublayer",
    video: "../assets/videos/unit-2/mac-sublayer.mp4"
  },

  "switching-techniques": {
    title: "Switching Techniques",
    unit: "Unit 2",
    unitPage: "unit-2.html",
    description:
      "Explore switching techniques used in computer networks to transfer data between devices.",
    explanationKey: "switching-techniques",
    video: "../assets/videos/unit-2/switching-techniques.mp4"
  },

  "hamming-code": {
    title: "Hamming Code",
    unit: "Unit 2",
    unitPage: "unit-2.html",
    description:
      "Learn how Hamming Code uses parity bits to detect and correct single-bit errors during data transmission.",
    explanationKey: "hamming-code",
    video: "../assets/videos/unit-2/hamming-code.mp4"
  },

  "tunneling": {
    title: "Tunneling",
    unit: "Unit 3",
    unitPage: "unit-3.html",
    description:
      "Understand tunneling and how encapsulation allows packets to travel through another network.",
    explanationKey: "tunneling",
    video: "../assets/videos/unit-3/tunneling.mp4"
  },

  "internetworking-routing": {
    title: "Internetworking Routing",
    unit: "Unit 3",
    unitPage: "unit-3.html",
    description:
      "Learn how different networks are interconnected and how routing determines the path taken by packets.",
    explanationKey: "internetworking-routing",
    video: "../assets/videos/unit-3/internetworking-and-routing.mp4"
  },

  "berkeley-sockets": {
    title: "Berkeley Sockets",
    unit: "Unit 4",
    unitPage: "unit-4.html",
    description:
      "Understand how socket programming provides communication between applications using network connections.",
    explanationKey: "berkeley-sockets",
    video: "../assets/videos/unit-4/berkeley-socket.mp4"
  },

  "dns": {
    title: "DNS",
    unit: "Unit 5",
    unitPage: "unit-5.html",
    description:
      "Understand how the Domain Name System translates human-readable domain names into IP addresses.",
    explanationKey: "dns",
    video: "../assets/videos/unit-5/dns.mp4"
  },

  "email": {
    title: "Email",
    unit: "Unit 5",
    unitPage: "unit-5.html",
    description:
      "Learn how email services and network protocols support sending and receiving messages.",
    explanationKey: "email",
    video: "../assets/videos/unit-5/email.mp4"
  }
};


const params = new URLSearchParams(window.location.search);
const videoKey = params.get("video");
const lesson = videoLessons[videoKey];


const videoElement = document.getElementById("lesson-video");
const videoSource = document.getElementById("lesson-video-source");
const errorElement = document.getElementById("video-error");
const errorMessage = document.getElementById("video-error-message");


function showVideoError(message) {
  videoElement.hidden = true;
  errorElement.hidden = false;
  errorMessage.textContent = message;
}


if (!lesson) {

  document.title = "Video Not Found | NETLAB";

  document.getElementById("video-title").textContent =
    "Video Not Found";

  document.getElementById("video-description").textContent =
    "The requested video lesson does not exist.";

  document.getElementById("video-info-title").textContent =
    "Video unavailable";

  document.getElementById("video-info-description").textContent =
    "Please return to a unit page and select an available video lesson.";

  showVideoError(
    "Please select a valid video topic from a unit page."
  );

} else {

  const explanationElement = document.getElementById("topic-explanation");
  const topBackLink = document.getElementById("top-back-to-unit");

  if (lesson.explanationKey) {
    window.renderNETLABTopicExplanation(
      explanationElement,
      lesson.explanationKey
    );
  }

  document.title = `${lesson.title} | NETLAB`;

  document.getElementById("video-title").textContent =
    lesson.title;

  document.getElementById("video-breadcrumb-title").textContent =
    lesson.title.toUpperCase();

  const videoUnitLabel = document.getElementById("video-unit-label");
  videoUnitLabel.textContent = lesson.unit.toUpperCase();
  videoUnitLabel.href = lesson.unitPage;

  document.getElementById("video-unit-eyebrow").textContent =
    `COMPUTER NETWORKS · ${lesson.unit.toUpperCase()}`;

  document.getElementById("video-description").textContent =
    lesson.description;

  document.getElementById("video-info-title").textContent =
    lesson.title;

  document.getElementById("video-info-description").textContent =
    lesson.description;


  const backLink = document.getElementById("back-to-unit");
  const footerUnitLink = document.getElementById("video-unit-link");

  backLink.href = lesson.unitPage;
  backLink.textContent = `← Back to ${lesson.unit}`;

  if (topBackLink) {
    topBackLink.href = lesson.unitPage;
    topBackLink.textContent = `← Back to ${lesson.unit}`;
  }

  footerUnitLink.href = lesson.unitPage;
  footerUnitLink.textContent = `← Back to ${lesson.unit}`;

  const activeUnitLink = document.querySelector(`.topic-common-nav a[href="${lesson.unitPage}"]`);
  if (activeUnitLink) activeUnitLink.setAttribute("aria-current", "page");


  videoSource.src = lesson.video;
  videoElement.load();


  videoElement.addEventListener("error", () => {

    showVideoError(
      "The video file could not be loaded. Check whether the MP4 file exists at the expected location."
    );

  });

}