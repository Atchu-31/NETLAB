(() => {
  "use strict";

  const questionBank = {
    crc: {
      title: "CRC Error Detection",
      questions: [
        {
          prompt: "What does CRC stand for?",
          options: [
            "Cyclic Redundancy Check",
            "Computer Routing Code",
            "Channel Recovery Control",
            "Coded Receiver Check"
          ],
          answer: 0,
          explanation: "CRC adds a calculated remainder that helps a receiver detect transmission errors."
        },
        {
          prompt: "Which operation does the sender use with the generator bit pattern?",
          options: [
            "Ordinary division with carries",
            "Modulo-2 division using XOR",
            "Decimal subtraction",
            "Bit shifting without division"
          ],
          answer: 1,
          explanation: "CRC division is modulo-2 arithmetic, where subtraction is performed with XOR and has no carries."
        },
        {
          prompt: "If the generator polynomial has degree r, what does the sender append before dividing?",
          options: [
            "r one-bits",
            "One copy of the generator",
            "r zero-bits",
            "The receiver's MAC address"
          ],
          answer: 2,
          explanation: "The sender appends r zero-bits, where r is the generator degree, before calculating the remainder."
        },
        {
          prompt: "What does a zero remainder at the receiver mean?",
          options: [
            "The frame is guaranteed to be error-free",
            "No error was detected by this CRC check",
            "The receiver corrected the frame",
            "The sender must retransmit"
          ],
          answer: 1,
          explanation: "A zero remainder means the check found no error; some error patterns can still go undetected."
        },
        {
          prompt: "What is CRC primarily designed to do?",
          options: [
            "Detect many transmission errors",
            "Correct every corrupted bit",
            "Encrypt the frame contents",
            "Choose a route through the network"
          ],
          answer: 0,
          explanation: "CRC detects corruption. Error correction or retransmission must be handled by another mechanism."
        },
        {
          prompt: "A generator bit pattern has four bits. How many zero bits does the sender append before modulo-2 division?",
          options: [
            "Four",
            "Three",
            "One",
            "It depends on the data length"
          ],
          answer: 1,
          explanation: "A four-bit generator has degree three, so the sender appends three zeros before division."
        },
        {
          prompt: "After division, what does the sender transmit as the CRC codeword?",
          options: [
            "Only the remainder",
            "The original data followed by the remainder",
            "The generator followed by the original data",
            "The original data followed by the generator"
          ],
          answer: 1,
          explanation: "The remainder replaces the appended zeros, forming a codeword from the original data plus the CRC bits."
        },
        {
          prompt: "What does the receiver divide to check a received CRC frame?",
          options: [
            "The received codeword using the same generator",
            "Only the payload using a new generator",
            "The received codeword using its destination MAC address",
            "The generator divided by the payload"
          ],
          answer: 0,
          explanation: "The receiver divides the complete received codeword by the agreed generator and checks the remainder."
        },
        {
          prompt: "The receiver gets a non-zero remainder. What can it conclude?",
          options: [
            "The payload has been corrected",
            "The frame contains a detected error",
            "The sender used encryption",
            "The frame is definitely valid"
          ],
          answer: 1,
          explanation: "A non-zero remainder indicates the CRC check detected corruption; another mechanism must decide whether to discard or retransmit."
        },
        {
          prompt: "A received codeword gives a zero remainder. Which conclusion is safest?",
          options: [
            "No error pattern could have changed the frame",
            "The receiver has corrected all bit errors",
            "This CRC check detected no error, but some patterns can go undetected",
            "The generator polynomial was not used"
          ],
          answer: 2,
          explanation: "A zero remainder means no error was detected, not a proof of perfect delivery; certain error patterns can be multiples of the generator."
        }
      ]
    },
    "smart-switch": {
      title: "Smart Switch",
      questions: [
        {
          prompt: "Which information does a learning switch record when a frame arrives?",
          options: [
            "Destination IP and outgoing router",
            "Frame length and application port",
            "Source MAC address and incoming switch port",
            "Source IP address and subnet mask"
          ],
          answer: 2,
          explanation: "A switch learns the source MAC-to-port mapping from the frame's arrival port."
        },
        {
          prompt: "What does a switch do when the destination MAC is already in its table?",
          options: [
            "Broadcasts the frame to every port",
            "Forwards the frame to the known destination port",
            "Sends the frame to the default gateway",
            "Drops the frame automatically"
          ],
          answer: 1,
          explanation: "A known unicast destination is forwarded only through the port recorded for that MAC address."
        },
        {
          prompt: "How does a switch handle an unknown unicast destination?",
          options: [
            "Floods it out other ports except the incoming port",
            "Sends it only to the router port",
            "Returns it to the sender's port",
            "Discards it without learning anything"
          ],
          answer: 0,
          explanation: "The switch floods an unknown unicast frame through all other ports in the same VLAN."
        },
        {
          prompt: "Which address does a switch use to learn a device's port?",
          options: [
            "The destination MAC address",
            "The destination IP address",
            "The source IP address",
            "The source MAC address"
          ],
          answer: 3,
          explanation: "The source MAC identifies the device that sent the frame, so the switch associates it with the incoming port."
        },
        {
          prompt: "A frame's destination MAC is learned on the same port where the frame arrived. What should the switch do?",
          options: [
            "Flood it to all ports",
            "Filter it instead of sending it back out that port",
            "Rewrite the destination MAC",
            "Send it to every router"
          ],
          answer: 1,
          explanation: "If the destination is on the incoming port, forwarding it back through that port is unnecessary, so the switch filters it."
        },
        {
          prompt: "A frame arrives on port 2 from a new source MAC, addressed to an unknown unicast MAC. What does a learning switch do?",
          options: [
            "Learns the source on port 2, then floods the frame out the other ports in its VLAN",
            "Learns the destination on port 2 and drops the frame",
            "Sends the frame only to the router",
            "Floods the frame back through port 2 as well"
          ],
          answer: 0,
          explanation: "The switch learns from the source MAC and incoming port; because the destination is unknown, it floods out other ports in that VLAN."
        },
        {
          prompt: "A switch knows that destination MAC X is on port 4. A frame for X arrives on port 1. Which port should carry it?",
          options: [
            "Every port including port 1",
            "Port 4 only",
            "Port 1 only",
            "No port; known destinations are always dropped"
          ],
          answer: 1,
          explanation: "A known unicast is forwarded through the destination's learned port rather than flooded."
        },
        {
          prompt: "A device moves from port 1 to port 3 and sends a frame. How can the switch update its table?",
          options: [
            "Keep the old mapping because MAC entries cannot change",
            "Change the source MAC mapping to the newly observed incoming port",
            "Replace the MAC address with the frame's IP address",
            "Clear every entry in the table"
          ],
          answer: 1,
          explanation: "The switch learns a source MAC on the port where it arrives, allowing the table to reflect a device's new location."
        },
        {
          prompt: "An Ethernet broadcast frame arrives on port 2. Where does a switch normally forward it?",
          options: [
            "Only out port 2",
            "Only to the default gateway",
            "Out the other ports in the same VLAN",
            "To ports in every VLAN"
          ],
          answer: 2,
          explanation: "A Layer 2 broadcast is flooded within its VLAN, excluding the port on which it arrived."
        },
        {
          prompt: "Why can an old dynamic MAC-table entry eventually be removed?",
          options: [
            "Aging helps discard mappings for devices that are no longer active on that port",
            "MAC addresses change on every frame",
            "The switch needs to convert the entry into a DNS record",
            "Entries are removed whenever a known frame is forwarded"
          ],
          answer: 0,
          explanation: "Dynamic entries age out after inactivity so stale port mappings do not persist indefinitely."
        }
      ]
    },
    arp: {
      title: "ARP Detective",
      questions: [
        {
          prompt: "What mapping does ARP discover for local IPv4 delivery?",
          options: [
            "An IPv4 address to a MAC address",
            "A domain name to a TCP port",
            "A MAC address to a public key",
            "A subnet mask to a host name"
          ],
          answer: 0,
          explanation: "ARP resolves a local IPv4 address to the link-layer MAC address needed for an Ethernet frame."
        },
        {
          prompt: "How is an ARP Request normally sent on a local Ethernet network?",
          options: [
            "As a TCP unicast",
            "As an Ethernet broadcast",
            "As a DNS query",
            "As an IP multicast to the router only"
          ],
          answer: 1,
          explanation: "The sender broadcasts the request so devices on the local link can check whether they own the target IPv4 address."
        },
        {
          prompt: "Which device normally sends an ARP Reply?",
          options: [
            "Every device on the subnet",
            "The DNS resolver",
            "The device that owns the requested IPv4 address",
            "The destination network's remote router"
          ],
          answer: 2,
          explanation: "The host that owns the requested IPv4 address supplies its MAC address in the reply."
        },
        {
          prompt: "For an off-subnet destination, which MAC address does a host usually resolve?",
          options: [
            "The remote server's MAC address",
            "The DNS server's MAC address",
            "The broadcast MAC permanently",
            "The local default gateway's MAC address"
          ],
          answer: 3,
          explanation: "A host sends off-subnet traffic to its local router, so it resolves the gateway's MAC address."
        },
        {
          prompt: "Why does a host keep an ARP cache?",
          options: [
            "To remember recent IP-to-MAC mappings temporarily",
            "To store every Internet route permanently",
            "To replace its DNS resolver",
            "To encrypt Ethernet frames"
          ],
          answer: 0,
          explanation: "Caching recent mappings avoids repeating ARP requests, while entries can expire to prevent stale mappings."
        },
        {
          prompt: "A host is sending an IP packet to a device on the same subnet. Which address does it look up with ARP?",
          options: [
            "The local destination device's IPv4 address",
            "The public IP address of a DNS server",
            "The MAC address of every subnet device",
            "The router's domain name"
          ],
          answer: 0,
          explanation: "For a local destination, ARP resolves that destination's IPv4 address to its link-layer MAC address."
        },
        {
          prompt: "A host sends an IP packet to a server on another network. What is the Ethernet destination MAC on the first LAN?",
          options: [
            "The remote server's MAC address",
            "The local default gateway's MAC address",
            "The sender's own MAC address",
            "The broadcast MAC for every packet"
          ],
          answer: 1,
          explanation: "The host sends the frame to its next hop, usually the default gateway; the IP destination remains the remote server."
        },
        {
          prompt: "After receiving a valid ARP Reply, what can the sender do with the mapping?",
          options: [
            "Cache it temporarily and reuse it for later local delivery",
            "Use it as a permanent Internet route",
            "Replace the destination IP in every packet",
            "Avoid sending any Ethernet frames"
          ],
          answer: 0,
          explanation: "A cached IP-to-MAC mapping avoids another broadcast for subsequent traffic until the entry ages out or is refreshed."
        },
        {
          prompt: "Which best describes the usual delivery of an ARP Request and its Reply on Ethernet?",
          options: [
            "Both are broadcast to the entire Internet",
            "The request is broadcast on the local link; the reply is usually unicast to the requester",
            "The request is TCP and the reply is UDP",
            "The request is sent only to the target MAC, which is not yet known"
          ],
          answer: 1,
          explanation: "The requester broadcasts because it does not know the target MAC; the owner can normally reply directly to the requester."
        },
        {
          prompt: "Why does a router not forward an ARP broadcast from one IP network into another?",
          options: [
            "ARP broadcasts are local-link messages; the sender resolves its local gateway instead",
            "Routers cannot use MAC addresses",
            "ARP is carried only inside DNS",
            "A remote host's MAC address is valid across every link"
          ],
          answer: 0,
          explanation: "Routers separate broadcast domains. For off-subnet traffic, a host uses ARP to find its local next-hop router, not the remote host's MAC."
        }
      ]
    },
    "protocol-atlas": {
      title: "Protocol Atlas: Noiseless Protocols",
      questions: [
        {
          prompt: "What assumption makes the protocols in Protocol Atlas noiseless?",
          options: [
            "Every frame is encrypted",
            "The receiver never sends acknowledgements",
            "Frames and acknowledgements are not lost or corrupted",
            "The sender uses a sliding window"
          ],
          answer: 2,
          explanation: "A noiseless model assumes a perfect channel, isolating basic framing and flow-control behavior."
        },
        {
          prompt: "How does Unrestricted Simplex behave?",
          options: [
            "It sends one frame and waits for an ACK",
            "It sends continuously while assuming the receiver is always ready",
            "It retransmits every frame after a timeout",
            "It buffers out-of-order frames"
          ],
          answer: 1,
          explanation: "Unrestricted Simplex has no flow control and relies on an always-ready receiver assumption."
        },
        {
          prompt: "In Simplex Stop-and-Wait, how many data frames may be outstanding before an ACK arrives?",
          options: [
            "One",
            "Two",
            "A full network window",
            "Unlimited"
          ],
          answer: 0,
          explanation: "The sender waits for an acknowledgement after each frame, so only one data frame is outstanding."
        },
        {
          prompt: "In Simplex Stop-and-Wait, what does the sender do after sending a frame?",
          options: [
            "Immediately sends all remaining frames",
            "Waits for the receiver's acknowledgement before sending the next frame",
            "Waits for a routing update",
            "Retransmits the frame repeatedly"
          ],
          answer: 1,
          explanation: "The ACK provides feedback that lets the sender proceed while controlling the sending rate."
        },
        {
          prompt: "Why is retransmission not part of the noiseless protocols shown?",
          options: [
            "They use encryption instead",
            "Frames are delivered only by routers",
            "The receiver corrects all errors",
            "The model assumes frames and ACKs are never lost or corrupted"
          ],
          answer: 3,
          explanation: "With loss and corruption excluded by assumption, these models do not need ARQ error recovery."
        },
        {
          prompt: "A sender uses Unrestricted Simplex while the receiver processes frames slowly. What risk does the model ignore?",
          options: [
            "The receiver's buffer may be overwhelmed",
            "The sender will receive too many routing updates",
            "The MAC addresses will become encrypted",
            "The link will automatically reserve a circuit"
          ],
          answer: 0,
          explanation: "Unrestricted Simplex has no flow control and assumes the receiver is always ready, so a slower receiver could be overrun in practice."
        },
        {
          prompt: "In Stop-and-Wait, the link has a long propagation delay but frames are small. What is a likely effect?",
          options: [
            "The sender may spend much of its time waiting for each ACK",
            "Several frames are sent before any ACK",
            "The receiver can no longer identify frame boundaries",
            "The protocol becomes a circuit-switched network"
          ],
          answer: 0,
          explanation: "Stop-and-Wait permits only one outstanding frame, so a long round trip can leave the sender idle and reduce link utilization."
        },
        {
          prompt: "What does the ACK in Simplex Stop-and-Wait help the sender decide?",
          options: [
            "When it may send the next frame",
            "Which DNS server to query",
            "How to correct a bit error using parity",
            "Which physical route the packet must take"
          ],
          answer: 0,
          explanation: "The ACK confirms receipt in the noiseless model and gates the next send, providing basic flow control."
        },
        {
          prompt: "If a frame is corrupted in the real channel, what limitation of the noiseless model matters?",
          options: [
            "It has no error-recovery behavior for that event",
            "It automatically selects Selective Repeat",
            "It always corrects the frame with its ACK",
            "It converts the frame into a DNS request"
          ],
          answer: 0,
          explanation: "The model excludes corruption, so it does not specify detection or retransmission; a noisy-channel ARQ protocol is needed for recovery."
        },
        {
          prompt: "Why can a Stop-and-Wait sender not send a second frame before the first ACK?",
          options: [
            "Its sending rule allows only one outstanding frame",
            "The receiver has no MAC address",
            "The channel must be reserved for a circuit",
            "The first frame contains no payload"
          ],
          answer: 0,
          explanation: "Waiting for each ACK limits the sender window to one, controlling the sending rate at the cost of possible idle time."
        }
      ]
    },
    arq: {
      title: "ARQ Control Room",
      questions: [
        {
          prompt: "Which ARQ protocol allows only one unacknowledged frame at a time?",
          options: [
            "Stop-and-Wait",
            "Go-Back-N",
            "Selective Repeat",
            "All three allow multiple outstanding frames"
          ],
          answer: 0,
          explanation: "Stop-and-Wait uses a sender window of one and waits for an acknowledgement before sending the next frame."
        },
        {
          prompt: "In Go-Back-N, what does the receiver normally do with a valid frame received after a missing frame?",
          options: [
            "Buffers it until the gap is filled",
            "Delivers it out of order",
            "Acknowledges it individually",
            "Discards it and repeats the cumulative ACK"
          ],
          answer: 3,
          explanation: "Go-Back-N uses a receive window of one, so out-of-order frames are discarded and the sender later retransmits from the gap."
        },
        {
          prompt: "Which behavior is characteristic of Selective Repeat?",
          options: [
            "It never uses sequence numbers",
            "It buffers valid out-of-order frames and retransmits only missing frames",
            "It discards every frame after the first",
            "It uses one outstanding frame only"
          ],
          answer: 1,
          explanation: "Selective Repeat acknowledges frames individually and can retain correctly received frames while a missing one is resent."
        },
        {
          prompt: "What does a cumulative ACK in Go-Back-N communicate?",
          options: [
            "The receiver has accepted all frames up to the acknowledged sequence point in order",
            "Every later frame was individually inspected",
            "The sender's timer has expired",
            "The network has selected a new route"
          ],
          answer: 0,
          explanation: "A cumulative acknowledgement confirms in-order receipt through a sequence point, rather than acknowledging every frame separately."
        },
        {
          prompt: "What should a sender do when a required ACK does not arrive before its timer expires?",
          options: [
            "Delete its sequence number",
            "Assume the receiver accepted all data",
            "Retransmit according to the ARQ protocol",
            "Switch to UDP"
          ],
          answer: 2,
          explanation: "A timeout signals that reliable delivery has not been confirmed, so the protocol retransmits the needed frame or frames."
        },
        {
          prompt: "A Stop-and-Wait sender times out after an ACK was lost, even though the receiver got the frame. Why are sequence numbers useful?",
          options: [
            "They let the receiver recognize a retransmitted duplicate",
            "They replace the frame checksum",
            "They tell a router which DNS server to use",
            "They guarantee that no ACK can be lost"
          ],
          answer: 0,
          explanation: "The sender may retransmit when an ACK is lost; sequence numbers let the receiver distinguish a duplicate from new data."
        },
        {
          prompt: "In Go-Back-N, a timeout occurs for the oldest unacknowledged frame while later frames are outstanding. What is normally resent?",
          options: [
            "Only the last frame in the window",
            "The missing frame and the later outstanding frames",
            "Every frame ever sent in the connection",
            "No frame; cumulative ACKs prevent retransmission"
          ],
          answer: 1,
          explanation: "Go-Back-N retransmits from the oldest unacknowledged frame onward because the receiver discards out-of-order frames."
        },
        {
          prompt: "Why can Selective Repeat use more receiver buffering than Go-Back-N?",
          options: [
            "It stores valid out-of-order frames until missing data arrives",
            "It stores only routing tables",
            "It never receives acknowledgements",
            "It retransmits the complete file after every loss"
          ],
          answer: 0,
          explanation: "Selective Repeat accepts and buffers correctly received out-of-order frames, then delivers them when the gap is filled."
        },
        {
          prompt: "With m-bit sequence numbers, what is the usual maximum Go-Back-N sender window to avoid ambiguity?",
          options: [
            "2^m",
            "2^m - 1",
            "2^(m-1) - 1",
            "One half of a frame"
          ],
          answer: 1,
          explanation: "Go-Back-N's sender window is at most 2^m - 1, leaving one sequence value to distinguish new data from a wrapped sequence."
        },
        {
          prompt: "With m-bit sequence numbers, why is a Selective Repeat window typically limited to at most half the sequence space?",
          options: [
            "To avoid confusing old retransmissions with new frames after sequence numbers wrap",
            "To ensure every frame is broadcast",
            "To make the receiver discard all out-of-order frames",
            "To eliminate the need for acknowledgements"
          ],
          answer: 0,
          explanation: "Keeping the window no larger than 2^(m-1) separates current frames from old frames that could otherwise reuse the same sequence numbers."
        }
      ]
    },
    "flow-error-control": {
      title: "Flow and Error Control",
      questions: [
        {
          prompt: "What problem does flow control primarily prevent?",
          options: [
            "A fast sender overwhelming a slower receiver",
            "A router choosing a longer path",
            "A domain name resolving to an IP address",
            "A frame using a MAC address"
          ],
          answer: 0,
          explanation: "Flow control regulates the sender so a receiver is not overwhelmed by data arriving faster than it can process."
        },
        {
          prompt: "What is the main purpose of error control?",
          options: [
            "To assign IP addresses",
            "To detect or recover from lost, damaged, or duplicated data",
            "To choose the fastest application",
            "To limit how many devices join a LAN"
          ],
          answer: 1,
          explanation: "Error control uses mechanisms such as checks, acknowledgements, sequence numbers and retransmissions to support reliable delivery."
        },
        {
          prompt: "Which statement correctly distinguishes flow control from error control?",
          options: [
            "Flow control handles routing; error control handles DNS",
            "They are two names for encryption",
            "Flow control regulates rate; error control handles transmission loss or corruption",
            "Error control is needed only for wireless links"
          ],
          answer: 2,
          explanation: "Flow control protects receiver capacity; error control detects or recovers from delivery errors."
        },
        {
          prompt: "A receiver detects that a frame is missing and asks for it again. Which function is involved?",
          options: [
            "Name resolution",
            "Medium access control",
            "Flow control only",
            "Error control"
          ],
          answer: 3,
          explanation: "Detecting a missing frame and arranging retransmission are error-control functions."
        },
        {
          prompt: "A receiver's buffer is nearly full. Which mechanism can ask the sender to slow down?",
          options: [
            "CRC",
            "Flow control",
            "ARP",
            "Routing"
          ],
          answer: 1,
          explanation: "Flow-control feedback limits or pauses transmission to match the receiver's capacity."
        },
        {
          prompt: "A frame fails its CRC check. Which function has detected the problem, and what may provide recovery?",
          options: [
            "Flow control detects it; routing repairs it",
            "Error control detects it; an ARQ retransmission may recover it",
            "DNS detects it; ARP resends the frame",
            "MAC addressing detects it; flow control corrects its bits"
          ],
          answer: 1,
          explanation: "CRC is an error-detection mechanism. Error-control protocols such as ARQ can request retransmission; flow control does not repair corrupted data."
        },
        {
          prompt: "A sender is transmitting faster than a receiver can process, but no bits are corrupted. Which issue is present?",
          options: [
            "A flow-control problem",
            "An error-control problem",
            "A DNS resolution problem",
            "A framing delimiter problem"
          ],
          answer: 0,
          explanation: "The receiver is being overwhelmed despite error-free delivery, so the sender's rate needs to be regulated by flow control."
        },
        {
          prompt: "A frame is lost while the receiver has plenty of free buffer space. Which function is needed to notice and recover from the loss?",
          options: [
            "Flow control",
            "Error control",
            "Name resolution",
            "Medium access control only"
          ],
          answer: 1,
          explanation: "A missing frame is a reliability problem handled by error-control mechanisms such as acknowledgements, timers, and retransmission."
        },
        {
          prompt: "Which statement about flow control is correct?",
          options: [
            "It ensures a receiver can keep up; it does not by itself detect corrupted bits",
            "It always corrects every transmission error",
            "It converts IP addresses into MAC addresses",
            "It reserves a dedicated path through the network"
          ],
          answer: 0,
          explanation: "Flow control matches the sender's rate to receiver capacity; separate error-control mechanisms handle corruption or loss."
        },
        {
          prompt: "A receiver sends an ACK for correctly received frames and the sender retransmits after a timeout. Which feature primarily supports reliability?",
          options: [
            "Error control",
            "Flow control only",
            "Circuit switching",
            "ARP caching"
          ],
          answer: 0,
          explanation: "Acknowledgements and timeout-based retransmissions detect missing delivery and support error control, even though ACKs can also inform sender pacing."
        }
      ]
    },
    "mac-sublayer": {
      title: "MAC Sublayer",
      questions: [
        {
          prompt: "What is a central role of the MAC sublayer?",
          options: [
            "Resolving domain names",
            "Choosing end-to-end Internet routes",
            "Controlling access to a link and handling link-layer addressing",
            "Encrypting every transport connection"
          ],
          answer: 2,
          explanation: "The MAC sublayer handles link access and MAC addressing as part of the Data Link Layer."
        },
        {
          prompt: "Which statement about a MAC address is correct?",
          options: [
            "It identifies a link-layer interface for local delivery",
            "It replaces the destination IP address across the Internet",
            "It is a TCP port number",
            "It is the same as a domain name"
          ],
          answer: 0,
          explanation: "MAC addresses are used for link-layer delivery on a local network segment; routers forward using network-layer addresses."
        },
        {
          prompt: "Which Data Link Layer sublayer is above MAC in the IEEE 802 model?",
          options: [
            "IP",
            "LLC (Logical Link Control)",
            "TCP",
            "ARP"
          ],
          answer: 1,
          explanation: "In the IEEE 802 model, LLC is the upper Data Link Layer sublayer and MAC is the lower sublayer."
        },
        {
          prompt: "Which channel-access method is associated with traditional shared, half-duplex Ethernet?",
          options: [
            "CSMA/CA",
            "Token Ring only",
            "Stop-and-Wait",
            "CSMA/CD"
          ],
          answer: 3,
          explanation: "Traditional shared half-duplex Ethernet used CSMA/CD; modern switched full-duplex Ethernet does not use collision detection in that way."
        },
        {
          prompt: "Which channel-access method is commonly associated with Wi-Fi?",
          options: [
            "CSMA/CD",
            "CSMA/CA",
            "CRC/IP",
            "Go-Back-N"
          ],
          answer: 1,
          explanation: "Wi-Fi uses collision avoidance because a wireless station cannot reliably detect a collision while transmitting."
        },
        {
          prompt: "A frame arrives at a switch port with a destination MAC known on another port. What role of MAC information is being used?",
          options: [
            "Link-layer forwarding on the local network",
            "End-to-end route selection across the Internet",
            "Application process selection",
            "Domain-name resolution"
          ],
          answer: 0,
          explanation: "Switches use destination MAC addresses to forward frames within a local Layer 2 network; routers use IP addresses between networks."
        },
        {
          prompt: "Why is CSMA/CD unnecessary on a modern switched full-duplex Ethernet link?",
          options: [
            "Each endpoint has a dedicated collision-free link to the switch",
            "Ethernet no longer uses frames",
            "The switch encrypts all transmissions",
            "The MAC sublayer is replaced by DNS"
          ],
          answer: 0,
          explanation: "A switched full-duplex link can send and receive simultaneously without the shared-medium collisions that CSMA/CD detects."
        },
        {
          prompt: "On a shared medium, what is the basic idea of CSMA/CD?",
          options: [
            "Listen before transmitting, detect a collision, then back off and retry",
            "Send only after receiving a DNS reply",
            "Reserve a circuit for every host permanently",
            "Transmit continuously without checking the channel"
          ],
          answer: 0,
          explanation: "CSMA/CD stations sense the medium, transmit if it is idle, detect collisions, and use a backoff before retrying."
        },
        {
          prompt: "A router forwards an IP packet onto a new Ethernet link. What normally happens to its link-layer destination MAC?",
          options: [
            "It is set to the next-hop interface's MAC on that link",
            "It stays the original sender's MAC across the Internet",
            "It becomes the packet's TCP port",
            "It is removed along with the IP header"
          ],
          answer: 0,
          explanation: "Each link has its own frame header; a router builds a new frame addressed to the next hop while forwarding the IP packet."
        },
        {
          prompt: "What is the relationship between the MAC and LLC sublayers in the IEEE 802 Data Link Layer?",
          options: [
            "LLC is above MAC and provides a common interface to network-layer protocols",
            "MAC is above IP and routes packets between networks",
            "LLC is the physical cable and MAC is the application",
            "They are two names for the TCP layer"
          ],
          answer: 0,
          explanation: "IEEE 802 divides the Data Link Layer into LLC above MAC; MAC handles link access and addressing while LLC offers an upper-layer interface."
        }
      ]
    },
    "switching-techniques": {
      title: "Switching Techniques",
      questions: [
        {
          prompt: "What is characteristic of circuit switching?",
          options: [
            "A dedicated path or circuit is established for the communication",
            "Every message is first stored at its final destination",
            "Each packet must use a different physical cable",
            "No resources are reserved during a call"
          ],
          answer: 0,
          explanation: "Circuit switching establishes a path and reserves resources for the duration of a connection."
        },
        {
          prompt: "What does packet switching do with a large message?",
          options: [
            "Reserves a single circuit for the whole session",
            "Divides it into packets that share network links",
            "Broadcasts the complete message to every host",
            "Converts every packet into a circuit"
          ],
          answer: 1,
          explanation: "Packet switching divides data into packets that are forwarded over shared links."
        },
        {
          prompt: "How does message switching differ from packet switching?",
          options: [
            "It uses no intermediate storage",
            "It reserves a dedicated circuit",
            "It stores and forwards the complete message as a unit",
            "It sends only control messages"
          ],
          answer: 2,
          explanation: "Message switching stores and forwards the whole message at intermediate nodes, which can require substantial storage and cause delay."
        },
        {
          prompt: "In a datagram packet network, what may happen to packets from the same message?",
          options: [
            "They must all reserve the same circuit first",
            "They are combined before entering the network",
            "They can never be delayed",
            "They may follow different routes and arrive out of order"
          ],
          answer: 3,
          explanation: "Datagram packets are routed independently, so paths and arrival order can differ."
        },
        {
          prompt: "Which is a traditional example of circuit switching?",
          options: [
            "A DNS lookup",
            "A telephone call using a reserved connection",
            "An Ethernet broadcast",
            "A TCP checksum"
          ],
          answer: 1,
          explanation: "Traditional telephone networks established a circuit for the duration of a call."
        },
        {
          prompt: "A reserved circuit carries no data during a silent pause in a call. What is a likely consequence?",
          options: [
            "Its reserved capacity may be unused during the pause",
            "Other users automatically share the circuit without limits",
            "The circuit becomes a datagram network",
            "All packets are retransmitted"
          ],
          answer: 0,
          explanation: "Circuit switching reserves resources for the connection, so those resources can remain idle when the sender is silent."
        },
        {
          prompt: "Several users send short bursts over the same packet-switched link. Why can this use capacity efficiently?",
          options: [
            "Packets statistically share the link instead of reserving it for each user",
            "Each user receives a permanent physical circuit",
            "Packets do not need addresses",
            "The link transmits only one user's data for the entire day"
          ],
          answer: 0,
          explanation: "Packet switching multiplexes traffic from many users over shared links, using capacity when packets are available."
        },
        {
          prompt: "In store-and-forward packet switching, when does an intermediate node typically begin forwarding a packet?",
          options: [
            "After receiving the complete packet",
            "Before receiving any bits",
            "Only after the destination sends an ACK",
            "After reserving a dedicated circuit for every packet"
          ],
          answer: 0,
          explanation: "A store-and-forward node receives and stores the whole packet before forwarding it, adding processing and transmission delay."
        },
        {
          prompt: "What is a virtual-circuit packet network designed to provide?",
          options: [
            "A logical route established for a flow, with its packets following that route",
            "A different random route for every packet",
            "A dedicated physical wire from sender to receiver",
            "A network with no intermediate switches"
          ],
          answer: 0,
          explanation: "A virtual circuit establishes logical forwarding state; it is not necessarily a dedicated physical circuit."
        },
        {
          prompt: "Why can message switching require large intermediate storage?",
          options: [
            "Each intermediate node stores the complete message before forwarding it",
            "It stores only the destination MAC address",
            "It reserves a separate wire for each character",
            "It forwards messages without storing any data"
          ],
          answer: 0,
          explanation: "Message switching treats the whole message as the unit of store-and-forward, so a node may need space for a large message."
        }
      ]
    },
    framing: {
      title: "Framing in the Data Link Layer",
      questions: [
        {
          prompt: "What is the purpose of framing?",
          options: [
            "To identify the start and end of Data Link Layer units",
            "To select a path between networks",
            "To encrypt application data",
            "To assign a domain name"
          ],
          answer: 0,
          explanation: "Framing packages network-layer data and provides boundaries so a receiver can recognize each link-layer frame."
        },
        {
          prompt: "How can a length field help a receiver identify a frame boundary?",
          options: [
            "It carries the sender's password",
            "It states how many bytes belong to the frame",
            "It gives the next router's IP address",
            "It replaces the frame payload"
          ],
          answer: 1,
          explanation: "A length field tells the receiver how many bytes to read for that frame."
        },
        {
          prompt: "Why is byte stuffing used with a special delimiter byte?",
          options: [
            "To increase the sender's window",
            "To discover a MAC address",
            "To distinguish delimiter-like data inside the payload from a real boundary",
            "To calculate a route cost"
          ],
          answer: 2,
          explanation: "An escape byte is inserted when payload data contains a delimiter pattern, so it is not mistaken for a frame boundary."
        },
        {
          prompt: "In a common bit-stuffing scheme, what is inserted after five consecutive 1-bits in data?",
          options: [
            "A 1-bit",
            "A full delimiter",
            "A second frame header",
            "A 0-bit"
          ],
          answer: 3,
          explanation: "HDLC-style bit stuffing inserts a 0 after five consecutive 1-bits so the flag pattern is not accidentally reproduced in data."
        },
        {
          prompt: "Which pair commonly appears in a Data Link Layer frame header?",
          options: [
            "Source and destination MAC addresses",
            "DNS name and web page title",
            "TCP password and encryption key",
            "Routing algorithm and path cost"
          ],
          answer: 0,
          explanation: "Ethernet frame headers include source and destination MAC addresses for delivery on the local link."
        },
        {
          prompt: "A payload contains the same flag byte used to mark frame boundaries. What does byte stuffing accomplish?",
          options: [
            "It escapes the delimiter-like payload byte so it is not mistaken for a boundary",
            "It removes the frame's destination address",
            "It divides the payload into IP subnets",
            "It guarantees the frame has no bit errors"
          ],
          answer: 0,
          explanation: "The sender inserts an escape pattern before delimiter-like data, and the receiver removes the stuffing to recover the original payload."
        },
        {
          prompt: "After receiving a byte-stuffed frame, what does the receiver do with escape bytes added by the sender?",
          options: [
            "Removes the stuffing escapes while reconstructing the payload",
            "Treats every escape as a new frame",
            "Uses them as IP addresses",
            "Forwards them to the application unchanged in all cases"
          ],
          answer: 0,
          explanation: "The receiver destuffs the frame, removing escape bytes that were inserted only to protect boundary markers."
        },
        {
          prompt: "A length field says a frame is much longer than the actual data because the field was corrupted. What can happen?",
          options: [
            "The receiver may wait for bytes that are not part of that frame and lose synchronization",
            "The receiver automatically corrects the length using ARP",
            "The length field becomes a CRC remainder",
            "The sender's MAC address changes"
          ],
          answer: 0,
          explanation: "Length-based framing depends on a correct length; a damaged value can make the receiver misread boundaries or require resynchronization."
        },
        {
          prompt: "What is the main difference between framing and CRC?",
          options: [
            "Framing identifies frame boundaries; CRC checks for many forms of corruption",
            "Framing routes packets; CRC assigns IP addresses",
            "They are identical names for encryption",
            "CRC marks the start and end of every frame"
          ],
          answer: 0,
          explanation: "Framing lets the receiver identify each link-layer unit; CRC is an error-detection check that may be included in the frame."
        },
        {
          prompt: "Why is a framing method designed to be transparent to arbitrary payload data?",
          options: [
            "Payload patterns should not be mistaken for control delimiters",
            "It should convert every payload into a MAC address",
            "It should prevent all packet loss",
            "It should reserve a physical circuit"
          ],
          answer: 0,
          explanation: "Stuffing or another boundary method prevents data that resembles a delimiter from being interpreted as a frame boundary."
        }
      ]
    },
    "hamming-code": {
      title: "Hamming Code",
      questions: [
        {
          prompt: "What do Hamming-code parity bits help a receiver do?",
          options: [
            "Detect and locate certain bit errors",
            "Choose a network route",
            "Resolve an IP address to a MAC address",
            "Compress the payload"
          ],
          answer: 0,
          explanation: "The parity checks form a syndrome that can identify the position of a single-bit error."
        },
        {
          prompt: "Where are parity bits placed in a basic Hamming code?",
          options: [
            "Only at the end of the frame",
            "At positions that are multiples of three",
            "At positions that are powers of two",
            "Only in the data-link header"
          ],
          answer: 2,
          explanation: "Parity bits occupy positions 1, 2, 4, 8, and so on; data bits fill the remaining positions."
        },
        {
          prompt: "What does a non-zero syndrome usually identify in single-error-correcting Hamming code?",
          options: [
            "The network address",
            "The position of the bit that should be corrected",
            "The number of routers in the path",
            "The receiver's buffer size"
          ],
          answer: 1,
          explanation: "The syndrome pattern corresponds to the position of a single flipped bit, which can then be corrected."
        },
        {
          prompt: "What additional capability does an extended Hamming SECDED code provide?",
          options: [
            "Correction of any number of bit errors",
            "Encryption of data bits",
            "Routing around a failed link",
            "Detection of double-bit errors, alongside single-bit correction"
          ],
          answer: 3,
          explanation: "An extra overall parity bit enables single-error correction and double-error detection (SECDED), not correction of double errors."
        },
        {
          prompt: "How many parity bits r are sufficient for m data bits in a basic Hamming code?",
          options: [
            "When 2^r is at least m + r + 1",
            "When r equals m for every message",
            "When 2r equals the frame length",
            "When r is always exactly one"
          ],
          answer: 0,
          explanation: "The parity positions must encode all m data-bit positions, the r parity-bit positions, and the no-error case."
        },
        {
          prompt: "In a 7-bit Hamming code numbered from position 1, parity occupies positions 1, 2, and 4. Which positions hold data?",
          options: [
            "1, 2, and 4",
            "2, 4, and 6",
            "3, 5, 6, and 7",
            "1, 3, 5, and 7"
          ],
          answer: 2,
          explanation: "Parity bits occupy powers-of-two positions; the remaining positions 3, 5, 6, and 7 carry data."
        },
        {
          prompt: "A Hamming-code syndrome is binary 101. In single-error correction, what bit position does it identify?",
          options: [
            "Position 3",
            "Position 5",
            "Position 7",
            "Position 10"
          ],
          answer: 1,
          explanation: "The syndrome is interpreted as a binary position number: 101₂ equals 5, so it identifies position 5."
        },
        {
          prompt: "A parity bit at position 4 participates in checks for which numbered positions?",
          options: [
            "Positions whose binary index has the 4's bit set",
            "Only position 4",
            "Every position with an odd index",
            "Positions whose binary index has the 1's bit set"
          ],
          answer: 0,
          explanation: "Each parity bit checks positions whose binary index contains that parity bit's power-of-two place value."
        },
        {
          prompt: "A basic single-error-correcting Hamming code receives a word with a non-zero syndrome. What is the usual single-error interpretation?",
          options: [
            "The syndrome points to a bit position that may be flipped to correct one error",
            "The entire message should be encrypted",
            "The receiver knows every bit is correct",
            "The syndrome gives the sender's IP address"
          ],
          answer: 0,
          explanation: "Under the single-bit-error assumption, the syndrome identifies the erroneous position; the receiver can flip that bit."
        },
        {
          prompt: "Why should a basic Hamming code not be assumed to correct arbitrary multiple-bit errors?",
          options: [
            "Its parity checks are designed to locate a single-bit error; multiple errors can produce misleading syndromes",
            "It has no parity bits",
            "It encrypts the data before checking it",
            "It only works for network addresses"
          ],
          answer: 0,
          explanation: "Basic Hamming codes provide single-error correction, not arbitrary multi-error correction; extended SECDED adds double-error detection."
        }
      ]
    }
  };

  const unit3QuestionBank = {
    "congestion-control": {
      title: "Congestion Control",
      unit: "Unit 3",
      questions: [
        { prompt: "What is network congestion?", options: ["Demand for network resources exceeds the available capacity", "A router has no IP address", "Every link is unused", "Packets contain duplicate MAC addresses"], answer: 0, explanation: "Congestion occurs when offered load or traffic demand is greater than the network or a network node can handle." },
        { prompt: "Which result is a common effect of congestion?", options: ["Automatic encryption of every packet", "A permanent increase in IP address space", "Queue buildup, delay, loss, and retransmission", "Immediate removal of routing tables"], answer: 2, explanation: "Queues grow, delay and loss increase, and lost data may cause retransmission." },
        { prompt: "What does a Leaky Bucket do?", options: ["Stores all packets forever", "Adds unlimited tokens to a bucket", "Sends queued packets at a roughly fixed output rate", "Changes IP addresses before routing"], answer: 2, explanation: "The Leaky Bucket smooths bursty traffic by forwarding packets from a finite queue at a configured rate." },
        { prompt: "What happens when a Leaky Bucket queue is full?", options: ["The queue becomes a routing table", "The sender receives a new IP address", "All queued packets become tokens", "New packets are dropped"], answer: 3, explanation: "A finite Leaky Bucket queue discards arriving packets that cannot be admitted." },
        { prompt: "What allows burst transmission in a Token Bucket?", options: ["Accumulated stored tokens", "A fixed packet queue with no capacity", "The destination MAC address", "A DNS cache entry"], answer: 0, explanation: "A Token Bucket accumulates tokens up to its limit; packets can use stored tokens for short bursts." },
        { prompt: "A packet needs four tokens to be sent. What does the Token Bucket do before allowing transmission?", options: ["Send it whenever the queue is empty", "Check that at least four tokens are available, then consume four tokens", "Consume one token regardless of packet size", "Increase the packet's IP address by four"], answer: 1, explanation: "A Token Bucket checks for enough tokens to cover the packet's size or cost; if available, it deducts that amount before transmission." },
        { prompt: "Which statement distinguishes Leaky Bucket from Token Bucket?", options: ["Both always allow unlimited burst traffic", "Leaky Bucket is only used for IP addressing", "Leaky Bucket smooths to a fixed output; Token Bucket can permit short bursts", "Token Bucket cannot store packets"], answer: 2, explanation: "Leaky Bucket emphasizes a constant drain rate, while Token Bucket allows bursts when accumulated tokens are available." },
        { prompt: "Sudden burst traffic exceeds a Leaky Bucket queue. What is likely?", options: ["Every packet is sent instantly", "The network gains extra physical capacity", "The queue automatically becomes a token bucket", "Some packets wait or are dropped, while output remains regulated"], answer: 3, explanation: "A queue or Leaky Bucket may absorb part of a burst, but overflow leads to packet drops and delayed service." },
        { prompt: "What is traffic shaping?", options: ["Regulating packet transmission rate or timing", "Changing the contents of every application message", "Resolving MAC addresses with ARP", "Dividing the network into VLANs only"], answer: 0, explanation: "Traffic shaping controls when or at what rate packets enter the network to reduce burstiness." },
        { prompt: "What is the main purpose of congestion control?", options: ["Eliminate all packet headers", "Guarantee unlimited bandwidth", "Prevent or reduce overload and preserve usable network performance", "Assign a MAC address to every application"], answer: 2, explanation: "Congestion control regulates offered load or network behavior to avoid overload and reduce loss and delay." }
      ]
    },
    "internetworking-routing": {
      title: "Internetworking and Routing",
      unit: "Unit 3",
      questions: [
        { prompt: "What is internetworking?", options: ["Storing a domain name on a server", "Connecting only computers on one Ethernet segment", "Formatting an application-layer payload", "Connecting multiple networks so devices can communicate across them"], answer: 3, explanation: "Internetworking interconnects networks, such as LANs and WANs, using devices and common network protocols." },
        { prompt: "What is the primary role of a router?", options: ["Forward packets between networks using logical addressing", "Encode all application data as MAC frames", "Connect only one pair of computers", "Issue ARP replies for every host"], answer: 0, explanation: "Routers make forwarding decisions between networks using addresses and routing information." },
        { prompt: "What is a gateway in a host's network configuration?", options: ["The host's own Ethernet cable", "The local router used to reach other networks", "The application server's web port", "A DNS record with no network route"], answer: 1, explanation: "The default gateway is the local next-hop router through which a host sends traffic for other networks." },
        { prompt: "Logical addressing is mainly used to identify what?", options: ["The exact wire used by a frame", "Only VLAN switch ports", "A socket without an IP address", "End devices or networks across an internetwork"], answer: 3, explanation: "Logical addresses such as IP addresses identify hosts or network prefixes beyond a single local link." },
        { prompt: "Which action occurs during packet forwarding?", options: ["A switch encrypts the packet for storage", "A host converts the destination IP into a domain name", "A router examines the destination and uses a forwarding entry to send the packet", "A DNS server removes the IP header"], answer: 2, explanation: "Packet forwarding uses the destination address and routing or forwarding information to select an outgoing interface and next hop." },
        { prompt: "What information is generally found in a routing table?", options: ["Only MAC addresses and VLAN names", "Only DNS zone records", "Destination prefixes, next hops or interfaces, and route information", "Application passwords"], answer: 2, explanation: "Routing tables describe how destination prefixes are reached, including next hop and interface data." },
        { prompt: "How does static routing differ from dynamic routing?", options: ["Static routing uses no route entries", "Dynamic routing has no protocol", "Static routing works only for local MAC delivery", "Static routes are administrator-configured; dynamic routes are learned or updated automatically"], answer: 3, explanation: "Static routes are manually managed, while dynamic routing protocols exchange information and adapt to topology changes." },
        { prompt: "What is the purpose of a routing protocol?", options: ["Share reachability and path information and adapt routes", "Translate every IP address into an Ethernet header", "Prevent all routers from forwarding packets", "Compress application data"], answer: 0, explanation: "Routing protocols discover, exchange, and maintain route information so routers can forward packets correctly." },
        { prompt: "A directly connected route is normally available when?", options: ["The destination has not been configured", "The router has an active interface and address in that network", "A DNS reply includes a gateway", "The route has no prefix length"], answer: 1, explanation: "Directly connected prefixes are associated with router interfaces configured for those networks." },
        { prompt: "Why can a router use a longest-prefix match?", options: ["To select the most specific route covering the destination", "To choose the route with the longest MAC address", "To ignore the destination address", "To forward every destination using the default route"], answer: 0, explanation: "Longest-prefix matching selects the routing entry with the longest matching prefix, making it more specific than a shorter route." }
      ]
    },
    "ipv4-ipv6": {
      title: "IPv4 and IPv6 Addressing",
      unit: "Unit 3",
      questions: [
        { prompt: "How many bits are in an IPv4 address?", options: ["64 bits", "128 bits", "32 bits", "256 bits"], answer: 2, explanation: "An IPv4 address contains 32 bits, commonly shown in dotted-decimal notation." },
        { prompt: "How many bits are in an IPv6 address?", options: ["32 bits", "48 bits", "64 bits", "128 bits"], answer: 3, explanation: "IPv6 addresses contain 128 bits, greatly increasing the available address space." },
        { prompt: "Which notation is used for standard IPv6 addresses?", options: ["Eight hexadecimal hextets separated by colons", "Four decimal octets separated by dots", "Six hexadecimal octets separated by commas", "A MAC address followed by a port"], answer: 0, explanation: "IPv6 text notation uses eight 16-bit hexadecimal fields or compressed forms that follow standard rules." },
        { prompt: "What does the prefix length in an IP address represent?", options: ["The number of physical routers", "The number of leading bits identifying the network portion", "The application port number", "The MAC address length"], answer: 1, explanation: "A prefix length, such as /24 or /64, specifies how many leading address bits identify the network." },
        { prompt: "In 192.168.10.45/24, which portion is the network prefix?", options: ["192", "10.45", "192.168.10", "45"], answer: 2, explanation: "A /24 prefix keeps the first 24 bits, corresponding to the first three dotted-decimal octets." },
        { prompt: "Which is a useful advantage of IPv6 over IPv4?", options: ["Only 32 address bits", "No hexadecimal notation", "Inability to support subnetting", "A much larger address space"], answer: 3, explanation: "IPv6's 128-bit address space is vastly larger than IPv4's 32-bit space." },
        { prompt: "What is 127.0.0.1 in IPv4?", options: ["A loopback address", "A multicast address", "A public routable address", "A broadcast address for every host"], answer: 0, explanation: "127.0.0.1 is in the IPv4 loopback range and normally identifies the local host." },
        { prompt: "What is the IPv6 loopback address?", options: ["127.0.0.1", "::1", "0.0.0.0", "FF02::1"], answer: 1, explanation: "::1 is the IPv6 loopback address for the local host." },
        { prompt: "How can an IPv6 host obtain configuration automatically?", options: ["By replacing the address with a MAC address", "Only by setting an arbitrary 128-bit value", "Stateful DHCPv6 or Stateless Address Autoconfiguration", "By using only a 32-bit IPv4 subnet"], answer: 2, explanation: "IPv6 supports DHCPv6 and SLAAC-style automatic configuration, depending on network settings." },
        { prompt: "Why was IPv6 introduced alongside continuing IPv4 deployment?", options: ["To remove all network-layer addressing", "To make every address 32 bits", "To eliminate routers", "To provide more addresses and a modernized addressing architecture"], answer: 3, explanation: "IPv6 expanded address capacity and introduced an updated IP architecture as IPv4 address space became constrained." }
      ]
    },
    "dijkstra-shortest-path": {
      title: "Dijkstra's Shortest Path",
      unit: "Unit 3",
      questions: [
        { prompt: "What is Dijkstra's algorithm used to find?", options: ["Every DNS record", "A minimum-cost path in a graph with non-negative edge weights", "A MAC address for an application", "A TCP congestion window"], answer: 1, explanation: "Dijkstra's algorithm calculates shortest paths from a source node when edge weights are non-negative." },
        { prompt: "What does a weighted graph associate with an edge?", options: ["A domain name", "A TCP port only", "A numerical cost or weight", "An encryption key"], answer: 2, explanation: "An edge weight represents a cost such as distance, latency, or link metric." },
        { prompt: "What is a source node?", options: ["The node at every destination", "A node with no outgoing edges", "The graph's largest edge weight", "The node from which path calculations begin"], answer: 3, explanation: "The source is the starting node; its initial shortest distance is zero." },
        { prompt: "What is a tentative distance?", options: ["The best currently known cost to reach a node", "The final cost of every graph edge", "An IP address assigned to the node", "The number of visited nodes"], answer: 0, explanation: "A tentative distance is the shortest cost found for a node so far and may be reduced by later relaxation." },
        { prompt: "How does the algorithm initially set node distances?", options: ["Every node starts at zero", "Source is zero and other reachable nodes begin at infinity", "Every node starts at infinity including the source", "Every node gets the first edge weight"], answer: 1, explanation: "The source has distance zero; other nodes start at infinity to indicate that no path is known." },
        { prompt: "What is relaxation?", options: ["Increasing every edge weight", "Removing all predecessor entries", "Replacing a distance with a shorter value found through a newly processed node", "Marking every node visited"], answer: 2, explanation: "Relaxation tests whether a route through the current node gives a better tentative distance." },
        { prompt: "Which unvisited node does Dijkstra select next?", options: ["The node with the largest edge label", "The destination node regardless of distance", "The first node inserted in the graph", "The unvisited node with the smallest tentative distance"], answer: 3, explanation: "Dijkstra greedily selects the unvisited node with the minimum current tentative distance." },
        { prompt: "What does predecessor information allow the algorithm to do?", options: ["Reconstruct the shortest path from destination back to source", "Compute the MAC header size", "Determine whether the graph is directed", "Encrypt the route"], answer: 0, explanation: "Each predecessor points to the node from which the shortest known route arrived, allowing path reconstruction." },
        { prompt: "Why must Dijkstra use non-negative edge weights?", options: ["Negative weights cannot be stored in routers", "It has to assign IPv4 addresses", "The greedy finalized-distance property can fail if negative edges allow later improvements", "It must always find a spanning tree"], answer: 2, explanation: "Dijkstra finalizes nodes based on the smallest known cost; negative weights can invalidate that greedy property." },
        { prompt: "How is Dijkstra used in routing?", options: ["It assigns application port numbers", "It computes minimum-cost paths for forwarding decisions", "It translates domain names", "It performs end-to-end flow control"], answer: 1, explanation: "Link-state routing applications use shortest-path computations to build forwarding routes." }
      ]
    },
    "tunneling": {
      title: "Tunneling",
      unit: "Unit 3",
      questions: [
        { prompt: "What is network tunneling?", options: ["Encapsulating packets inside another protocol packet for delivery across a network", "Replacing every router with a switch", "Removing all network headers", "Connecting only computers on one link"], answer: 0, explanation: "Tunneling carries one protocol or packet as payload inside another protocol." },
        { prompt: "What is encapsulation in tunneling?", options: ["Deleting the original IP address", "Adding an outer header and forwarding the original packet as payload", "Changing the frame after reception", "Compressing only application text"], answer: 1, explanation: "Encapsulation preserves the inner packet while adding an outer header for routing across the tunnel." },
        { prompt: "What are tunnel endpoints?", options: ["The first and last application users", "The DNS resolver and MAC table", "The devices or gateways that encapsulate and decapsulate tunnel traffic", "Every switch between two networks"], answer: 2, explanation: "Tunnel endpoints create and remove the outer tunnel packet headers." },
        { prompt: "How is the inner packet used at the receiving endpoint?", options: ["It is discarded and replaced with a new IP route", "It becomes the outer header", "It is converted into an Ethernet broadcast", "It is extracted and then handled using its original protocol headers"], answer: 3, explanation: "The receiving endpoint decapsulates the outer packet and processes or forwards the original inner packet." },
        { prompt: "What is the relationship between inner and outer headers?", options: ["The outer header routes the encapsulated packet; the inner header belongs to the original payload", "The inner and outer headers are always identical", "The outer header disappears from the network", "The inner header replaces the outer routing header"], answer: 0, explanation: "An outer header enables transit across the intermediate network, while the inner header is preserved for the original communication." },
        { prompt: "How do VPNs commonly protect traffic carried through a tunnel?", options: ["Tunneling alone automatically encrypts every packet", "They may combine tunneling with encryption and authentication, depending on the protocol and configuration", "They replace encryption with a longer IP address", "They guarantee zero delay and prevent every attack"], answer: 1, explanation: "VPNs commonly combine tunneling with encryption and authentication, depending on the protocol and configuration. Tunneling alone encapsulates traffic but does not guarantee encryption." },
        { prompt: "What is one purpose of tunneling incompatible network protocols?", options: ["Remove the need for protocol versions", "Translate application data into DNS names", "Convert every IPv6 address to a MAC address", "Carry a packet through a network that does not natively support it"], answer: 3, explanation: "Tunneling can transport protocol packets across infrastructure that may not directly support the inner protocol." },
        { prompt: "Why can tunneling add overhead?", options: ["Outer headers and encapsulation add bytes and processing", "It removes bytes from every packet", "It disables routing", "It eliminates checksums from the inner packet"], answer: 0, explanation: "The extra outer header and encapsulation/decapsulation processing increase packet size and latency." },
        { prompt: "When can tunneling increase latency?", options: ["Only when no packet crosses the tunnel", "When extra encapsulation, encryption, or intermediate processing is added", "When the tunnel endpoints share no connection", "When the inner protocol is IPv4"], answer: 1, explanation: "Encryption and processing at tunnel endpoints, plus transit, can add delay." },
        { prompt: "What is a limitation of tunneling across a public network?", options: ["Tunneling always removes all network errors", "Security and performance depend on the tunnel protocol and endpoint implementation", "It cannot carry IP packets", "It prevents every routing change"], answer: 1, explanation: "A tunnel's protection, overhead, availability, and throughput depend on its design and implementation." }
      ]
    }
  };

  Object.assign(questionBank, unit3QuestionBank);

  const queryTopicKeys = {
    video: {
      "flow-and-error-control": "flow-error-control",
      "mac-sublayer": "mac-sublayer",
      "switching-techniques": "switching-techniques",
      "hamming-code": "hamming-code",
      "internetworking-routing": "internetworking-routing",
      "tunneling": "tunneling"
    },
    comic: {
      "framing-ddl": "framing",
      "ipv4-ipv6": "ipv4-ipv6"
    }
  };

  function isValidTopic(topic) {
    return topic &&
      typeof topic.title === "string" &&
      Array.isArray(topic.questions) &&
      topic.questions.length === 10 &&
      topic.questions.every((question) =>
        typeof question.prompt === "string" &&
        Array.isArray(question.options) &&
        question.options.length === 4 &&
        Number.isInteger(question.answer) &&
        question.answer >= 0 &&
        question.answer < 4 &&
        typeof question.explanation === "string"
      );
  }

  function mountTestingPad(container, topic) {
    if (!container || !isValidTopic(topic)) {
      console.error("Testing Pad requires a topic with ten four-option questions.");
      return;
    }

    let questionIndex = 0;
    let score = 0;
    let selectedAnswer = null;
    let completed = false;

    const pad = document.createElement("section");
    pad.className = "testing-pad";
    pad.setAttribute("aria-labelledby", "testing-pad-title");

    const header = document.createElement("header");
    header.className = "testing-pad__header";

    const headingGroup = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "testing-pad__eyebrow";
    eyebrow.textContent = `${String(topic.unit || "Unit 2").toUpperCase()} · TOPIC TEST`;

    const title = document.createElement("h2");
    title.className = "testing-pad__title";
    title.id = "testing-pad-title";
    title.textContent = `${topic.title} Knowledge Check`;
    headingGroup.append(eyebrow, title);

    const resetButton = document.createElement("button");
    resetButton.className = "testing-pad__reset";
    resetButton.type = "button";
    resetButton.textContent = "Reset quiz";

    header.append(headingGroup, resetButton);

    const progress = document.createElement("div");
    progress.className = "testing-pad__progress";

    const progressText = document.createElement("p");
    progressText.className = "testing-pad__progress-text";
    progressText.setAttribute("aria-live", "polite");

    const progressBar = document.createElement("div");
    progressBar.className = "testing-pad__progressbar";
    progressBar.setAttribute("role", "progressbar");
    progressBar.setAttribute("aria-label", "Quiz progress");
    progressBar.setAttribute("aria-valuemin", "0");
    progressBar.setAttribute("aria-valuemax", "10");

    const progressFill = document.createElement("span");
    progressBar.append(progressFill);

    const scoreText = document.createElement("p");
    scoreText.className = "testing-pad__score";
    scoreText.setAttribute("aria-live", "polite");
    progress.append(progressText, progressBar, scoreText);

    const questionPanel = document.createElement("div");
    questionPanel.className = "testing-pad__question-panel";

    const questionTitle = document.createElement("h3");
    questionTitle.className = "testing-pad__question";
    questionTitle.id = "testing-pad-question";

    const options = document.createElement("div");
    options.className = "testing-pad__options";
    options.setAttribute("role", "group");
    options.setAttribute("aria-labelledby", questionTitle.id);

    const feedback = document.createElement("p");
    feedback.className = "testing-pad__feedback";
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    feedback.hidden = true;

    questionPanel.append(questionTitle, options, feedback);

    const nextButton = document.createElement("button");
    nextButton.className = "testing-pad__next";
    nextButton.type = "button";
    nextButton.disabled = true;

    const result = document.createElement("div");
    result.className = "testing-pad__result";
    result.hidden = true;

    const resultTitle = document.createElement("h3");
    resultTitle.className = "testing-pad__result-title";

    const resultScore = document.createElement("p");
    resultScore.className = "testing-pad__result-score";

    const resultMessage = document.createElement("p");
    resultMessage.className = "testing-pad__result-message";

    const retryButton = document.createElement("button");
    retryButton.className = "testing-pad__next";
    retryButton.type = "button";
    retryButton.textContent = "Try again";
    result.append(resultTitle, resultScore, resultMessage, retryButton);

    pad.append(header, progress, questionPanel, nextButton, result);
    container.replaceChildren(pad);
    container.hidden = false;

    function updateProgress(answered) {
      progressText.textContent = completed
        ? `Complete · ${topic.questions.length} of ${topic.questions.length} answered`
        : `Question ${questionIndex + 1} of ${topic.questions.length} · ${answered} answered`;
      progressBar.setAttribute("aria-valuenow", String(answered));
      progressFill.style.width = `${(answered / topic.questions.length) * 100}%`;
      scoreText.textContent = `Score: ${score} / ${topic.questions.length}`;
    }

    function renderQuestion() {
      const question = topic.questions[questionIndex];
      selectedAnswer = null;
      completed = false;
      questionPanel.hidden = false;
      result.hidden = true;
      questionTitle.textContent = `${questionIndex + 1}. ${question.prompt}`;
      feedback.hidden = true;
      feedback.textContent = "";
      options.replaceChildren();
      nextButton.hidden = false;
      nextButton.disabled = true;
      nextButton.textContent = questionIndex === topic.questions.length - 1
        ? "See results"
        : "Next question";

      question.options.forEach((optionText, optionIndex) => {
        const option = document.createElement("button");
        option.className = "testing-pad__option";
        option.type = "button";
        option.setAttribute("aria-pressed", "false");
        option.textContent = `${String.fromCharCode(65 + optionIndex)}. ${optionText}`;
        option.addEventListener("click", () => selectAnswer(optionIndex));
        options.append(option);
      });

      updateProgress(questionIndex);
    }

    function selectAnswer(optionIndex) {
      if (selectedAnswer !== null || completed) return;
      selectedAnswer = optionIndex;

      const question = topic.questions[questionIndex];
      const correct = optionIndex === question.answer;
      if (correct) score += 1;

      [...options.children].forEach((option, index) => {
        option.disabled = true;
        if (index === question.answer) option.classList.add("is-correct");
        if (index === optionIndex) {
          option.setAttribute("aria-pressed", "true");
          if (!correct) option.classList.add("is-incorrect");
        }
      });

      feedback.className = `testing-pad__feedback ${correct ? "is-correct" : "is-incorrect"}`;
      feedback.textContent = `${correct ? "Correct." : "Not quite."} ${question.explanation}`;
      feedback.hidden = false;
      nextButton.disabled = false;
      updateProgress(questionIndex + 1);
    }

    function showResults() {
      completed = true;
      questionPanel.hidden = true;
      nextButton.hidden = true;
      result.hidden = false;
      resultTitle.textContent = "Quiz complete";
      resultScore.textContent = `Your score: ${score} / ${topic.questions.length}`;
      resultMessage.textContent = score === topic.questions.length
        ? "Excellent work. You answered every question correctly."
        : "Review the explanations, then try again to improve your score.";
      updateProgress(topic.questions.length);
      resultTitle.focus();
    }

    function resetQuiz() {
      questionIndex = 0;
      score = 0;
      renderQuestion();
    }

    resetButton.addEventListener("click", resetQuiz);
    retryButton.addEventListener("click", resetQuiz);
    nextButton.addEventListener("click", () => {
      if (selectedAnswer === null) return;
      if (questionIndex === topic.questions.length - 1) {
        showResults();
        return;
      }
      questionIndex += 1;
      renderQuestion();
    });

    resultTitle.tabIndex = -1;
    renderQuestion();
  }

  window.NETLABTestingPad = Object.freeze({
    mount: mountTestingPad
  });

  const container = document.querySelector("[data-testing-pad]");
  if (!container) return;

  let topicKey = container.dataset.testingPad;
  if (!topicKey) {
    const params = new URLSearchParams(window.location.search);
    const videoKey = params.get("video");
    const comicKey = params.get("comic");
    topicKey = queryTopicKeys.video[videoKey] || queryTopicKeys.comic[comicKey] || "";
  }

  if (topicKey) {
    const topic = questionBank[topicKey];
    if (!topic) {
      console.error(`Testing Pad topic "${topicKey}" is not registered.`);
    } else {
      mountTestingPad(container, topic);
    }
  }
})();
