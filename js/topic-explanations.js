const topicExplanations = {
  crc: {
    title: "CRC Error Detection",
    what: "Cyclic Redundancy Check (CRC) is an error-detection method that appends a short remainder to a block of data. The remainder is calculated using modulo-2 division by a shared generator polynomial.",
    why: "Bits can be changed by noise while data travels across a link. CRC lets the receiver detect many such changes before accepting the frame; it detects errors, but does not repair them.",
    how: [
      "The sender and receiver agree on a generator polynomial, represented as a bit pattern.",
      "The sender appends r zero bits to the data, where r is the generator's degree, then divides using XOR (modulo-2 division).",
      "The sender replaces those appended zeroes with the division remainder and transmits data plus remainder.",
      "The receiver divides the complete received codeword by the same generator. A zero remainder means no error was detected; a non-zero remainder signals a detected error."
    ],
    example: "With data 1101 and generator 1011, append three zeroes to get 1101000. XOR division gives remainder 001, so the sender transmits 1101001. The receiver checks that codeword with 1011.",
    keyPoints: [
      "The generator polynomial is shared by sender and receiver.",
      "Modulo-2 subtraction is XOR, with no carries or borrows.",
      "The remainder is appended to the original data.",
      "A non-zero check remainder detects an error; zero is not proof that no error occurred.",
      "CRC detects corruption but does not correct it."
    ]
  },
  "smart-switch": {
    title: "Smart Switch (Learning Ethernet Switch)",
    what: "A Layer 2 switch connects devices on a local network and learns which MAC address is reachable through each port.",
    why: "Without a learned destination port, a switch cannot send a frame directly to its intended device. Learning reduces unnecessary traffic while allowing new devices to be reached.",
    how: [
      "When a frame arrives, the switch records the source MAC address and incoming port in its MAC table.",
      "It looks up the destination MAC address in that table.",
      "If the destination is known, it forwards the frame through that port only.",
      "If the destination is unknown, it floods the frame through other ports. If the destination is on the incoming port, it filters the frame."
    ],
    example: "PC1 sends to PC2 before PC2 is in the table: the switch learns PC1's port and floods the frame. After PC2 replies, its port is learned, so later PC1-to-PC2 frames are forwarded only to PC2.",
    keyPoints: [
      "The table maps MAC addresses to switch ports.",
      "A switch learns from the source address of an arriving frame.",
      "Known destinations are forwarded; unknown destinations are flooded.",
      "Frames are not sent back out through their incoming port."
    ]
  },
  arp: {
    title: "ARP (Address Resolution Protocol)",
    what: "ARP discovers the link-layer MAC address associated with an IPv4 address on the local network. IP identifies the destination at the network layer; Ethernet needs a MAC address for local delivery.",
    why: "A computer may know the destination IP but not the destination MAC needed to build an Ethernet frame.",
    how: [
      "The sender first checks its ARP cache for a recent IP-to-MAC mapping.",
      "If no mapping exists, it broadcasts an ARP Request asking which device owns the target IPv4 address.",
      "The matching device replies with its MAC address, usually directly to the requester.",
      "The sender stores the mapping temporarily and uses it to send the frame."
    ],
    example: "If 192.168.1.10 needs to contact 192.168.1.20 on the same LAN, it broadcasts an ARP Request for 192.168.1.20. That device replies with its MAC address.",
    keyPoints: [
      "ARP resolves IPv4 addresses to MAC addresses on a local link.",
      "Requests are broadcast; replies are normally unicast.",
      "Mappings are cached temporarily and can expire.",
      "For an off-subnet destination, a host resolves the router's MAC address instead."
    ]
  },
  "protocol-atlas": {
    title: "Noiseless Data Link Protocols",
    what: "The Protocol Atlas demonstrates two simplified, noiseless protocols over a perfect channel: Unrestricted Simplex and Simplex Stop-and-Wait. Data frames travel in one direction; in Simplex Stop-and-Wait, ACK/control information travels back in the reverse direction. Thus, the term one-way refers to data transmission, not the absence of a return ACK.",
    why: "Starting with an error-free channel makes it easier to understand frame delivery and flow control before adding loss, corruption, and recovery.",
    how: [
      "In Unrestricted Simplex, the sender transmits continuously because the model assumes the receiver is always ready.",
      "In Simplex Stop-and-Wait, the sender sends one frame and waits for an acknowledgement before sending the next.",
      "The receiver accepts each frame; because the channel is noiseless, there are no timeouts or retransmissions."
    ],
    example: "If a receiver needs time to process each frame, Stop-and-Wait pauses after one frame until its acknowledgement returns. Unrestricted Simplex would keep sending under its always-ready assumption.",
    keyPoints: [
      "Data frames travel one way; Simplex Stop-and-Wait returns ACK/control information in the reverse direction.",
      "Unrestricted Simplex has no flow control.",
      "Simplex Stop-and-Wait uses acknowledgements for flow control.",
      "These models assume frames and acknowledgements are never lost or corrupted.",
      "They do not provide ARQ error recovery."
    ]
  },
  arq: {
    title: "Automatic Repeat reQuest (ARQ)",
    what: "ARQ provides reliable frame delivery over an unreliable link using acknowledgements, sequence numbers, timers, and retransmission.",
    why: "Frames or acknowledgements can be lost or corrupted. ARQ lets sender and receiver recover without silently skipping data or accepting duplicates.",
    how: [
      "Stop-and-Wait ARQ sends one frame at a time; it retransmits that frame if its acknowledgement does not arrive before timeout.",
      "Go-Back-N allows several outstanding frames. The receiver accepts only the next expected frame, discards out-of-order frames, and continues sending cumulative acknowledgements. After a loss, the sender retransmits the missing frame and later unacknowledged frames in the window.",
      "Selective Repeat also allows several outstanding frames, but acknowledges frames individually, buffers valid out-of-order frames, and retransmits only missing frames."
    ],
    example: "If frame 2 is lost while frames 0–3 are in flight, Go-Back-N resends frame 2 and later unacknowledged frames. Selective Repeat keeps correctly received later frames and resends only frame 2.",
    keyPoints: [
      "Stop-and-Wait: one outstanding frame; simple but low throughput on long links.",
      "Go-Back-N: sliding window, cumulative ACKs, and retransmission from the missing frame onward.",
      "Selective Repeat: individual ACKs, out-of-order buffering, and selective retransmission.",
      "Sequence numbers help identify new frames and duplicates.",
      "A timeout prompts retransmission when an ACK is missing."
    ]
  },
  "flow-error-control": {
    title: "Flow Control vs. Error Control",
    what: "Flow control matches the sender's rate to the receiver's capacity. Error control detects lost or damaged data and supports recovery. They solve different problems.",
    why: "A receiver can be overwhelmed even on a perfect link, and a link can corrupt data even when the receiver has plenty of capacity. One mechanism cannot replace the other.",
    how: [
      "Flow control: the receiver communicates how much it can accept; the sender limits outstanding data (for example, with a window or Stop-and-Wait).",
      "Error control: CRC detects corrupted data; sequence numbers help identify frames, ordering, duplicates, and gaps. A positive ACK confirms successful receipt and does not request retransmission; a NAK can request retransmission, and a timeout can trigger it when the expected ACK is not received. ARQ provides retransmission and recovery when required.",
      "A protocol may combine both: a sliding window controls how much is in flight, while ARQ handles loss and corruption."
    ],
    example: "A receiver with room for four frames uses a window to prevent overflow (flow control). If frame 2 is corrupted, CRC detects it; ARQ then uses the protocol's ACK/NAK/timeout rules to retransmit as needed (error control).",
    keyPoints: [
      "Flow control asks: how fast or how much may I send?",
      "Error control asks: did the data arrive correctly, and how do we recover?",
      "Flow control protects receiver buffers; error control protects delivery correctness.",
      "Acknowledgements can support both, but their purpose depends on the protocol.",
      "Sliding-window ARQ can combine flow and error control."
    ]
  },
  "mac-sublayer": {
    title: "Media Access Control (MAC) Sublayer",
    what: "The MAC sublayer is part of the Data Link Layer and provides functions such as media access control and link-layer addressing. A MAC address is an identifier used at the Data Link Layer and carried in a frame; it is not the sublayer itself.",
    why: "When several devices share a channel, rules are needed to decide who may transmit and how a frame is addressed on that link.",
    how: [
      "A sender prepares a link-layer frame with source and destination MAC addresses.",
      "On shared or contended media, access rules determine when a device may transmit.",
      "The receiving link-layer device checks the frame's link address and passes accepted data upward.",
      "The specific access method depends on the technology; Ethernet and Wi-Fi use different rules."
    ],
    example: "On Wi-Fi, a laptop listens to the shared radio channel and follows the wireless access procedure before sending a frame to the access point.",
    keyPoints: [
      "MAC is part of the Data Link Layer, alongside the LLC sublayer.",
      "MAC addresses identify devices on a local link.",
      "The MAC method coordinates access to a shared medium.",
      "Ethernet and Wi-Fi have different medium-access behavior."
    ]
  },
  "switching-techniques": {
    title: "Network Switching Techniques",
    what: "Switching describes how a network moves data from a source toward a destination. The main approaches are circuit switching, message switching, and packet switching; these are different ways to transfer data through a switching mechanism. Routing selects a path through an internetwork; a learning Ethernet switch is a Layer 2 device that forwards frames using MAC addresses.",
    why: "Networks need a way to share links and choose how data is carried between endpoints, balancing setup time, resource use, and delivery delay.",
    how: [
      "Circuit switching first establishes a dedicated path and reserves resources for the connection.",
      "Message switching stores a whole message at each intermediate node before forwarding it.",
      "Packet switching divides data into packets that share network links; packets may be forwarded independently or along a logical virtual circuit."
    ],
    example: "A traditional telephone call uses a reserved circuit for its duration. Web traffic is packet-switched, so packets from many users share links.",
    keyPoints: [
      "Circuit switching reserves a path before data transfer.",
      "Message switching stores and forwards a complete message at each hop.",
      "Packet switching divides data into smaller units that share links.",
      "Datagram packets can be routed independently; virtual-circuit packets follow a logical setup path."
    ]
  },
  framing: {
    title: "Framing in the Data Link Layer",
    what: "Framing groups a continuous stream of bits into identifiable units called frames, defining where each frame begins and ends. Each frame carries network-layer data plus link-layer control information.",
    why: "The receiver needs boundaries to identify each frame, check its addresses, and deliver its data. FCS/CRC or another error-checking mechanism detects corruption; framing and error detection are related Data Link Layer functions, but they are not the same thing.",
    how: [
      "The sender adds a header and trailer around the payload.",
      "A framing method marks boundaries, such as a length field or special flag pattern.",
      "If flag-like data could be mistaken for a boundary, byte stuffing or bit stuffing makes the payload unambiguous.",
      "The receiver finds each boundary, removes framing overhead, and passes the payload upward."
    ],
    example: "In a flag-based bit protocol, a special flag marks a frame boundary. Bit stuffing inserts a 0 after five consecutive 1s in the payload so it cannot mimic the flag.",
    keyPoints: [
      "A frame is the Data Link Layer's unit of transfer.",
      "Headers and trailers carry addressing and control information.",
      "Length fields and delimiters are common boundary methods.",
      "Byte stuffing and bit stuffing protect delimiter patterns inside payload data."
    ]
  },
  "hamming-code": {
    title: "Hamming Code",
    what: "Hamming Code adds carefully positioned parity bits to data. Their parity checks form a syndrome that can identify the position of a single-bit error.",
    why: "Ordinary parity can indicate that an error occurred but usually cannot locate it. Hamming parity checks add enough information to correct a single flipped bit.",
    how: [
      "Choose parity-bit positions at powers of two: 1, 2, 4, 8, and so on; put data bits in the other positions.",
      "Each parity bit checks the positions whose binary index includes that parity bit.",
      "The receiver recomputes the checks; the pattern of failed checks forms a syndrome.",
      "A non-zero syndrome identifies the bit to flip for single-error correction. An extended overall parity bit can also help distinguish double-bit errors."
    ],
    example: "If a codeword's checks produce syndrome 101₂, position 5 is indicated as the flipped bit. The receiver can correct that bit; with extended Hamming, a separate overall parity check helps flag a two-bit error.",
    keyPoints: [
      "Parity bits add redundancy; their positions are powers of two.",
      "The syndrome identifies a single-bit error's position.",
      "A basic Hamming code can correct one-bit errors.",
      "Extended Hamming codes can detect, but not correct, two-bit errors (SECDED).",
      "Hamming Code adds correction capability; CRC is generally used for detection."
    ]
  }
};

function renderTopicExplanation(element, topicKey) {
  const topic = topicExplanations[topicKey];
  if (!element || !topic) {
    console.error(`Topic explanation is unavailable for "${topicKey}".`);
    return;
  }

  const details = document.createElement("details");
  details.className = "topic-explanation__details";

  const summary = document.createElement("summary");
  summary.textContent = "📘 Understand the Topic";
  details.append(summary);

  const content = document.createElement("div");
  content.className = "topic-explanation__content";

  const title = document.createElement("h2");
  title.className = "topic-explanation__title";
  title.textContent = topic.title;
  content.append(title);

  function addTextSection(heading, text) {
    const section = document.createElement("section");
    section.className = "topic-explanation__section";
    const sectionHeading = document.createElement("h3");
    sectionHeading.textContent = heading;
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    section.append(sectionHeading, paragraph);
    content.append(section);
  }

  addTextSection("What is it?", topic.what);
  addTextSection("Why is it needed?", topic.why);

  const howSection = document.createElement("section");
  howSection.className = "topic-explanation__section";
  const howHeading = document.createElement("h3");
  howHeading.textContent = "How does it work?";
  const steps = document.createElement("ol");
  topic.how.forEach((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    steps.append(item);
  });
  howSection.append(howHeading, steps);
  content.append(howSection);

  addTextSection("Example", topic.example);

  const keySection = document.createElement("section");
  keySection.className = "topic-explanation__section topic-explanation__key-points";
  const keyHeading = document.createElement("h3");
  keyHeading.textContent = "Key Points";
  const keyPoints = document.createElement("ul");
  topic.keyPoints.forEach((point) => {
    const item = document.createElement("li");
    item.textContent = point;
    keyPoints.append(item);
  });
  keySection.append(keyHeading, keyPoints);
  content.append(keySection);

  details.append(content);
  element.replaceChildren(details);
  element.hidden = false;
}

window.renderNETLABTopicExplanation = renderTopicExplanation;

document.querySelectorAll("[data-topic-explanation]").forEach((element) => {
  renderTopicExplanation(element, element.dataset.topicExplanation);
});
