const eventCards = document.querySelectorAll(".event-card");

const phaseValue = document.getElementById("phaseValue");
const cwndValue = document.getElementById("cwndValue");
const ssthreshValue = document.getElementById("ssthreshValue");

const cwndLine = document.getElementById("cwndLine");
const graphPoints = document.getElementById("graphPoints");

const thresholdLine = document.getElementById("thresholdLine");

const eventMarker = document.getElementById("eventMarker");
const markerTitle = document.getElementById("markerTitle");
const markerText = document.getElementById("markerText");

const rttValue = document.getElementById("rttValue");
const changeValue = document.getElementById("changeValue");
const lossValue = document.getElementById("lossValue");

const analysisTitle = document.getElementById("analysisTitle");
const analysisText = document.getElementById("analysisText");
const keyPoint = document.getElementById("keyPoint");

const responseDetection =
    document.getElementById("responseDetection");

const responseMechanism =
    document.getElementById("responseMechanism");

const responseCwnd =
    document.getElementById("responseCwnd");

const responsePhase =
    document.getElementById("responsePhase");

const resetBtn =
    document.getElementById("resetBtn");


/*
 * Each graph uses:
 *
 * x = RTT number
 * y = congestion window in MSS
 *
 * The values are illustrative so that
 * the behaviour is easy to understand visually.
 */

const EVENTS = {

    normal: {

        phase: "Congestion Avoidance",

        cwnd: "22 MSS",

        ssthresh: "16 MSS",

        values: [
            1, 2, 4, 8,
            16, 18, 20, 22,
            24, 26
        ],

        marker: 8,

        markerTitle: "Normal ACKs",

        markerText:
            "cwnd continues increasing",

        rtt: "RTT 8",

        change: "Increasing",

        loss: "None",

        detection:
            "Successful ACKs",

        mechanism:
            "Slow Start / Congestion Avoidance",

        responseCwnd:
            "Increase",

        responsePhase:
            "Congestion Avoidance",

        analysisTitle:
            "TCP is increasing its sending rate",

        analysisText:
            "ACKs are arriving successfully, so TCP can continue probing for more available bandwidth. Before reaching ssthresh, growth is rapid; after ssthresh, growth becomes more gradual.",

        key:
            "<strong>Key observation:</strong> cwnd grows rapidly during Slow Start and then changes to approximately linear growth after ssthresh."

    },


    threshold: {

        phase: "Congestion Avoidance",

        cwnd: "16 MSS",

        ssthresh: "16 MSS",

        values: [
            1, 2, 4, 8,
            16, 17, 18, 19,
            20, 21
        ],

        marker: 5,

        markerTitle:
            "ssthresh reached",

        markerText:
            "Slow Start → CA",

        rtt: "RTT 5",

        change: "Becomes linear",

        loss: "None",

        detection:
            "cwnd reached ssthresh",

        mechanism:
            "Congestion Avoidance",

        responseCwnd:
            "Slow increase",

        responsePhase:
            "Congestion Avoidance",

        analysisTitle:
            "TCP changes from rapid to gradual growth",

        analysisText:
            "When cwnd reaches ssthresh, TCP leaves Slow Start and enters Congestion Avoidance. The window is increased more cautiously instead of continuing exponential growth.",

        key:
            "<strong>Key observation:</strong> ssthresh is the boundary between rapid Slow Start growth and slower Congestion Avoidance growth."

    },


    duplicate: {

        phase: "Fast Recovery",

        cwnd: "10 MSS",

        ssthresh: "10 MSS",

        values: [
            1, 2, 4, 8,
            16, 20, 24, 10,
            11, 12
        ],

        marker: 8,

        markerTitle:
            "3 Duplicate ACKs",

        markerText:
            "Fast Retransmit",

        rtt: "RTT 8",

        change: "Reduced",

        loss: "3 Duplicate ACKs",

        detection:
            "Possible segment loss",

        mechanism:
            "Fast Retransmit + Fast Recovery",

        responseCwnd:
            "Reduce",

        responsePhase:
            "Fast Recovery",

        analysisTitle:
            "TCP detected possible packet loss",

        analysisText:
            "Three duplicate ACKs indicate that a segment may have been lost while later segments are still reaching the receiver. TCP Reno performs Fast Retransmit and enters Fast Recovery.",

        key:
            "<strong>Key observation:</strong> 3 duplicate ACKs cause a reduction in the sending rate without waiting for the retransmission timeout."

    },


    timeout: {

        phase: "Slow Start",

        cwnd: "1 MSS",

        ssthresh: "10 MSS",

        values: [
            1, 2, 4, 8,
            16, 24, 30, 1,
            2, 4
        ],

        marker: 8,

        markerTitle:
            "Timeout",

        markerText:
            "Severe congestion",

        rtt: "RTT 8",

        change: "Sharp decrease",

        loss: "Timeout",

        detection:
            "ACK not received",

        mechanism:
            "Retransmission Timeout",

        responseCwnd:
            "Strong reduction",

        responsePhase:
            "Slow Start",

        analysisTitle:
            "TCP reacted strongly to a timeout",

        analysisText:
            "A timeout is treated as a serious congestion signal. TCP sharply reduces its sending rate, updates ssthresh, and restarts Slow Start.",

        key:
            "<strong>Key observation:</strong> a timeout causes a much stronger response than 3 duplicate ACKs."

    }

};


/* Convert cwnd value to SVG coordinates */

function createPoints(values) {

    const width = 800;
    const height = 420;

    const maxCwnd = 32;

    const xStep =
        width / (values.length - 1);

    return values.map((value, index) => {

        const x = index * xStep;

        const y =
            height -
            (value / maxCwnd) * height;

        return {
            x,
            y,
            value
        };

    });

}


/* Draw graph */

function drawGraph(values) {

    const points =
        createPoints(values);

    const pointString =
        points
            .map(point =>
                `${point.x},${point.y}`
            )
            .join(" ");

    cwndLine.setAttribute(
        "points",
        pointString
    );

    graphPoints.innerHTML = "";

    points.forEach((point, index) => {

        const circle =
            document.createElementNS(
                "http://www.w3.org/2000/svg",
                "circle"
            );

        circle.setAttribute(
            "cx",
            point.x
        );

        circle.setAttribute(
            "cy",
            point.y
        );

        circle.setAttribute(
            "r",
            index === points.length - 1
                ? "7"
                : "5"
        );

        circle.setAttribute(
            "class",
            "graph-point"
        );

        graphPoints.appendChild(circle);

    });

}


/* Position loss/event marker */

function positionMarker(eventIndex, totalPoints) {

    const percentage =
        (eventIndex / (totalPoints - 1)) * 100;

    eventMarker.style.left =
        `${percentage}%`;

}


/* Update analyzer */

function updateEvent(eventName) {

    const data =
        EVENTS[eventName];

    eventCards.forEach(card => {

        card.classList.toggle(
            "active",
            card.dataset.event === eventName
        );

    });


    phaseValue.textContent =
        data.phase;

    cwndValue.textContent =
        data.cwnd;

    ssthreshValue.textContent =
        data.ssthresh;


    drawGraph(data.values);


    /*
     * ssthresh is represented as a
     * horizontal line.
     *
     * For the visualizer:
     * 32 MSS = top
     * 0 MSS = bottom
     */

    const threshold =
        parseInt(data.ssthresh);

    const thresholdPercent =
        100 -
        (threshold / 32) * 100;

    thresholdLine.style.top =
        `${thresholdPercent}%`;


    positionMarker(
        data.marker - 1,
        data.values.length
    );


    markerTitle.textContent =
        data.markerTitle;

    markerText.textContent =
        data.markerText;


    rttValue.textContent =
        data.rtt;

    changeValue.textContent =
        data.change;

    lossValue.textContent =
        data.loss;


    analysisTitle.textContent =
        data.analysisTitle;

    analysisText.textContent =
        data.analysisText;

    keyPoint.innerHTML =
        data.key;


    responseDetection.textContent =
        data.detection;

    responseMechanism.textContent =
        data.mechanism;

    responseCwnd.textContent =
        data.responseCwnd;

    responsePhase.textContent =
        data.responsePhase;


    /*
     * Semantic colours for
     * the current state.
     */

    if (eventName === "timeout") {

        phaseValue.style.color =
            "#c93636";

        lossValue.style.color =
            "#c93636";

    }

    else if (eventName === "duplicate") {

        phaseValue.style.color =
            "#d97916";

        lossValue.style.color =
            "#d97916";

    }

    else if (eventName === "threshold") {

        phaseValue.style.color =
            "#7654c7";

        lossValue.style.color =
            "#16834d";

    }

    else {

        phaseValue.style.color =
            "#1769d1";

        lossValue.style.color =
            "#16834d";

    }

}


/* Event buttons */

eventCards.forEach(card => {

    card.addEventListener(
        "click",
        () => {

            updateEvent(
                card.dataset.event
            );

        }
    );

});


/* Reset */

resetBtn.addEventListener(
    "click",
    () => {

        updateEvent("normal");

    }
);


/* Keyboard shortcuts */

document.addEventListener(
    "keydown",
    event => {

        const key =
            event.key.toLowerCase();

        if (key === "1") {
            updateEvent("normal");
        }

        else if (key === "2") {
            updateEvent("threshold");
        }

        else if (key === "3") {
            updateEvent("duplicate");
        }

        else if (key === "4") {
            updateEvent("timeout");
        }

        else if (key === "r") {
            updateEvent("normal");
        }

    }
);


/* Initial state */

updateEvent("normal");