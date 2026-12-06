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
  },
  "congestion-control": {
    title: "Congestion Control Approaches",
    what: "Leaky Bucket and Token Bucket are traffic-shaping algorithms. Leaky Bucket releases queued packets at a configured steady rate; Token Bucket uses accumulated tokens to decide when packets may be sent.",
    why: "Traffic can arrive in bursts and overwhelm a link or build long queues. Shaping controls the outgoing rate while deciding whether bursts are smoothed, delayed, or allowed.",
    how: [
      "Leaky Bucket places arriving packets in a finite queue and drains it at a fixed rate, subject to the link capacity. Packets arriving when the queue is full are dropped.",
      "Token Bucket generates tokens over time and stores them up to a set capacity; extra tokens generated while full are discarded.",
      "A packet can leave the Token Bucket only when a token is available, and each transmitted packet consumes one token. Stored tokens allow a short burst; with no token, packets wait in the queue, or are dropped if that queue fills."
    ],
    example: "In the lab's burst scenario, both mechanisms receive the same traffic. Leaky Bucket keeps its configured output rate, while Token Bucket can use stored tokens to send more packets during the burst, up to the link capacity.",
    keyPoints: [
      "Leaky Bucket smooths output to a fixed rate; a full queue causes packet loss.",
      "Token Bucket limits the long-term rate but permits bursts when tokens have accumulated.",
      "Token storage is capped; tokens generated beyond the capacity are lost.",
      "No available token delays a packet in this lab; a full packet queue can still cause drops.",
      "These are traffic-shaping mechanisms, not a complete description of every congestion-control method."
    ]
  },
  "internetworking-routing": {
    title: "Internetworking Routing",
    what: "Internetworking connects separate networks so hosts can exchange IP packets across different links and technologies. Routers connect networks and use destination IP addresses to move packets toward other networks.",
    why: "A local link cannot usually reach every destination network. Internetworking lets packets cross multiple networks while routers choose an appropriate next hop.",
    how: [
      "A host checks whether the destination is local; for a remote network, it sends the packet to a router, often its default gateway.",
      "Routing protocols or configured routes determine paths and populate a router's routing table, using destination prefixes and route metrics.",
      "At each router, forwarding looks up the packet's destination address, selects a next hop and outgoing interface, then sends the packet onward.",
      "This repeats across routers until the packet reaches the destination network; routing chooses paths, while forwarding moves each packet at a router."
    ],
    example: "A laptop on a campus network sends a packet to a server on another network. Its gateway forwards the packet to the next router, and each router consults its table until the packet reaches the server's network.",
    keyPoints: [
      "An internetwork is made of connected networks; routers link those networks.",
      "Routing selects or learns paths and installs routes; forwarding applies a route to each packet.",
      "Routers make forwarding decisions using the destination IP address and routing table.",
      "A packet may cross several routers and different link technologies before delivery."
    ]
  },
  "ipv4-ipv6": {
    title: "IPv4 and IPv6 Addressing",
    what: "IPv4 and IPv6 are Internet Protocol versions that use logical addresses to identify interfaces and deliver packets across networks. IPv4 addresses are 32 bits; IPv6 addresses are 128 bits.",
    why: "Routers need network-layer addresses to identify destination networks and forward packets between them. IPv6 provides a much larger address space as IPv4 addresses became scarce.",
    how: [
      "An IPv4 address is written as four decimal octets, such as 192.0.2.10. An IPv6 address is written as eight hexadecimal groups separated by colons, such as 2001:db8:1::10; consecutive zero groups can be compressed with ::.",
      "A prefix length, such as /24 or /64, identifies the network portion used for subnetting and route lookup; addresses are assigned to network interfaces.",
      "Routers examine the destination address and forward the packet toward a matching network prefix. IPv4 supports broadcast, while IPv6 uses multicast rather than broadcast.",
      "IPv4 and IPv6 coexist: networks may use dual stack, translation, or tunnels. IPv6 adoption is gradual and does not instantly replace every IPv4 network."
    ],
    example: "A host might use 192.0.2.10/24 in an IPv4 subnet or 2001:db8:1::10/64 in an IPv6 subnet. The prefix tells routers which network the destination belongs to.",
    keyPoints: [
      "IPv4 uses 32-bit addresses, usually shown in dotted-decimal notation.",
      "IPv6 uses 128-bit addresses, shown in colon-separated hexadecimal notation.",
      "Prefixes identify network portions and support subnetting and route selection.",
      "IPv6 has a vastly larger address space and no broadcast; it uses multicast.",
      "IPv4 and IPv6 coexist during a gradual transition."
    ]
  },
  "dijkstra-shortest-path": {
    title: "Route Rescue: Dijkstra's Shortest Path Algorithm",
    what: "Dijkstra's algorithm finds a minimum-total-cost path from a source node to other reachable nodes in a weighted graph, provided link costs are non-negative. In Route Rescue, nodes represent routers and edges represent links with costs.",
    why: "A route with fewer links is not always cheaper or faster. Comparing accumulated link costs helps identify the best path according to the network's chosen metric.",
    how: [
      "Set the source distance to 0 and every other node's tentative distance to infinity.",
      "Choose the unvisited node with the smallest tentative distance and examine each unvisited neighbour.",
      "Relax each link: add its cost to the current node's distance, and update the neighbour's distance and predecessor if the new total is smaller.",
      "Mark the current node visited and repeat. Reconstruct the route by following predecessor links back from the destination."
    ],
    example: "In Route Rescue's learning graph, SRC→A→C→DST costs 4+3+1=8, while SRC→B→C→DST costs 7+2+1=10. The simulation's distance table shows the updates that lead to the lower-cost route.",
    keyPoints: [
      "Nodes are routers or vertices; edges are links with numerical costs.",
      "The algorithm repeatedly finalizes the reachable unvisited node with the lowest tentative distance.",
      "Relaxation updates a neighbour when a cheaper route is found; predecessors record the route.",
      "Dijkstra requires non-negative edge weights.",
      "Route Rescue visualizes the graph, distance-table updates, and resulting shortest path."
    ]
  },
  tunneling: {
    title: "Tunneling",
    what: "Tunneling carries one packet inside another packet by encapsulation. The outer packet travels across an intermediate network between tunnel endpoints; the receiving endpoint removes the outer header to recover the original packet.",
    why: "A tunnel can connect distant private networks or carry traffic that the intermediate network does not route natively, creating a logical link across that network.",
    how: [
      "At the tunnel entrance, the endpoint keeps the original packet and adds an outer header addressed to the tunnel exit.",
      "Routers in the intermediate network forward the outer packet normally, using its destination address.",
      "At the exit, the tunnel endpoint decapsulates the packet by removing the outer header.",
      "The recovered original packet is then forwarded toward its destination. Encryption is provided only if the tunnel protocol also applies it."
    ],
    example: "A branch office can send a private-network packet through an IPsec VPN tunnel over the public Internet. Internet routers forward the outer packets to the VPN endpoint, which decrypts if configured and decapsulates them for the branch network.",
    keyPoints: [
      "Encapsulation adds an outer packet header; decapsulation removes it at the tunnel endpoint.",
      "Intermediate routers route the outer packet, not the original inner packet.",
      "Tunneling creates a logical path through another network; it is not the same as ordinary routing.",
      "A tunnel does not automatically provide encryption; that depends on the protocol and configuration.",
      "VPNs commonly use tunneling to connect remote users or networks."
    ]
  },
  "berkeley-sockets": {
    title: "Berkeley Sockets",
    what: "The Berkeley sockets API is a programming interface that lets applications communicate over a network. A socket is an endpoint identified by an address and port; the API can be used with transport protocols such as TCP or UDP.",
    why: "Applications need a standard way to ask the operating system to send and receive network data without implementing transport protocols themselves.",
    how: [
      "A process calls socket() to create a communication endpoint for a chosen address family and transport type.",
      "A server typically binds the socket to a local address and port, then calls listen() to wait for TCP connections.",
      "A client calls connect(); after the TCP connection is established, the server calls accept() to obtain a socket for that client.",
      "Both sides exchange data with send()/recv() or related calls, then close the socket when finished. UDP applications use datagram send/receive calls without a TCP connection handshake."
    ],
    example: "A web server creates a TCP socket, binds it to port 80 or 443, listens, accepts a browser connection, and exchanges HTTP data through the accepted socket.",
    keyPoints: [
      "Berkeley sockets are an API, not a transport protocol.",
      "An IP address identifies a host/interface; a port identifies an application endpoint on that host.",
      "TCP servers commonly use socket(), bind(), listen(), and accept(); clients use socket() and connect().",
      "TCP sockets provide a byte stream; UDP sockets send separate datagrams.",
      "The operating system manages protocol details beneath the application interface."
    ]
  },
  "tcp-connection-establishment-release": {
    title: "TCP Connection Establishment & Release",
    what: "TCP establishes a connection with a three-way handshake that synchronizes sequence numbers, then provides a reliable full-duplex byte stream. Each direction is closed independently during graceful release.",
    why: "The handshake confirms that both endpoints can communicate and agree on initial sequence numbers. Release lets each side finish sending data before its direction is closed.",
    how: [
      "The client sends SYN with its initial sequence number; the server replies with SYN-ACK, acknowledging that number and supplying its own.",
      "The client sends the final ACK. Both endpoints enter the established state and can transfer sequenced, acknowledged data.",
      "For graceful release, one endpoint sends FIN when it has no more data to send. The peer ACKs it, but can continue sending in the still-open direction.",
      "The peer later sends its own FIN and receives an ACK. FIN and ACK may sometimes be combined; RST instead resets a connection abruptly, and missing responses may lead to retransmission."
    ],
    example: "A browser opens a TCP connection to a web server using SYN, SYN-ACK, ACK. After the response is transferred, the browser and server exchange FIN/ACKs to close their sending directions.",
    keyPoints: [
      "Connection establishment normally uses SYN → SYN-ACK → ACK.",
      "ACK numbers acknowledge sequence-space positions; a SYN and FIN each consume one sequence number.",
      "TCP is full-duplex, so each sending direction can close separately.",
      "Graceful release uses FIN/ACK; RST is an abrupt reset, not a graceful close.",
      "A lost SYN or response can cause a timeout and retransmission."
    ]
  },
  "tcp-sliding-window": {
    title: "TCP Sliding Window",
    what: "TCP's sliding window allows a sender to have multiple bytes in flight while limiting how much unacknowledged data it sends. As acknowledgements advance, the sendable range moves forward.",
    why: "Waiting for an acknowledgement after every small piece of data wastes link capacity. A window allows transmission to continue while earlier data is in transit, while respecting receiver capacity and congestion limits.",
    how: [
      "The sender tracks the oldest unacknowledged sequence number (the base), the next sequence number to send, and the current window limit.",
      "It may send data within the window without waiting for each individual ACK. In real TCP, sequence numbers count bytes and ACKs are usually cumulative, identifying the next byte expected.",
      "As ACKs arrive, acknowledged data leaves the outstanding range and the window slides forward, allowing new data to be sent.",
      "The effective TCP send window is constrained by both the receiver's advertised window (rwnd) and the congestion window (cwnd). Loss recovery uses duplicate ACKs and/or retransmission timers."
    ],
    example: "With a four-segment teaching window, the sender can send segments 1–4. When ACK 1 arrives, the base advances and segment 5 becomes eligible to send while segments 2–4 may still be outstanding.",
    keyPoints: [
      "A sliding window supports pipelining and limits unacknowledged data.",
      "ACKs advance the sender's base and open room for new data.",
      "TCP sequence numbers and cumulative ACKs refer to byte positions, even though this simulation labels segments.",
      "The usable send window is limited by min(cwnd, rwnd).",
      "The page's per-segment model is a simplified illustration of TCP byte-stream behavior."
    ]
  },
  udp: {
    title: "UDP",
    what: "User Datagram Protocol (UDP) is a connectionless transport protocol that sends independent datagrams between application processes using port numbers.",
    why: "Some applications prefer low overhead and timely delivery over built-in retransmission or in-order delivery, and can manage those needs themselves if required.",
    how: [
      "An application gives data and destination address/port to UDP.",
      "UDP adds a small header containing source and destination ports, length, and checksum, then passes the datagram to IP.",
      "IP routes each datagram independently; the receiver uses the destination port to deliver it to the correct application.",
      "UDP does not establish a connection or guarantee delivery, ordering, or duplicate protection. The checksum helps detect corruption, but recovery is left to the application or another layer."
    ],
    example: "A DNS client sends a query datagram to a DNS server's UDP port. The response is a separate datagram; if the application needs reliability, it can retry or use another transport as appropriate.",
    keyPoints: [
      "UDP is connectionless and preserves datagram boundaries.",
      "Ports provide process-to-process delivery; IP provides host/network delivery.",
      "UDP has no built-in ACKs, retransmissions, ordering, or flow control.",
      "The checksum provides error detection, not automatic correction or retransmission.",
      "UDP's small header has 8 bytes."
    ]
  },
  "tcp-congestion-control": {
    title: "TCP Congestion Control",
    what: "TCP congestion control adjusts the sender's congestion window (cwnd) to limit data in flight and respond to signs that the network may be overloaded. It is separate from receiver flow control, which uses the advertised window (rwnd).",
    why: "Sending faster than the network can carry traffic can fill router queues and cause packet loss and delay. TCP probes for available capacity and reduces its sending rate when congestion is indicated.",
    how: [
      "In Slow Start, TCP grows cwnd quickly as ACKs arrive, then switches to the more gradual Congestion Avoidance phase around the slow-start threshold (ssthresh).",
      "With normal ACKs, cwnd continues to grow; the teaching graph illustrates rapid growth before ssthresh and slower growth after it.",
      "Three duplicate ACKs can indicate a missing segment while later data is arriving. TCP can fast-retransmit it and reduce its sending window; exact recovery behavior depends on the TCP variant.",
      "A retransmission timeout is treated as a stronger congestion signal: TCP reduces cwnd substantially and restarts cautiously. The page uses simplified illustrative curves and values."
    ],
    example: "In the analyzer, choosing “ssthresh Reached” shows cwnd changing from rapid growth to gradual growth. Choosing “Timeout” shows cwnd dropping to 1 MSS and Slow Start beginning again in this model.",
    keyPoints: [
      "cwnd limits in-flight data to manage network congestion; rwnd protects receiver capacity.",
      "Slow Start grows quickly; Congestion Avoidance grows more gradually.",
      "ssthresh marks the model's transition between those phases.",
      "Three duplicate ACKs and a timeout are different loss signals with different responses.",
      "The analyzer is illustrative; real TCP behavior varies by algorithm and implementation."
    ]
  },
  dns: {
    title: "DNS",
    what: "The Domain Name System (DNS) is a distributed, hierarchical naming system. It lets applications look up resource records, commonly mapping a domain name to an IP address such as an IPv4 A record or IPv6 AAAA record.",
    why: "People can use memorable domain names instead of remembering IP addresses. DNS also lets a name continue to work when the service's address changes, provided its records are updated.",
    how: [
      "A browser or operating system first checks its DNS cache. If it has no usable answer, it asks a configured recursive resolver.",
      "If the resolver also has no cached answer, it follows DNS referrals through the hierarchy: root servers point it to the relevant top-level domain servers, which point it to the domain's authoritative servers.",
      "The authoritative server returns the requested record, possibly through a CNAME alias. The resolver returns the result to the client and caches it for its time to live (TTL).",
      "The client uses the returned IP address to contact the server. DNS lookup and connecting to that server are separate steps."
    ],
    example: "When a student opens www.example.com, the resolver can return its A or AAAA record. The browser then connects to that IP address; a cached DNS answer may avoid repeating the lookup until its TTL expires.",
    keyPoints: [
      "DNS is a distributed hierarchy, not one central directory.",
      "A records hold IPv4 addresses; AAAA records hold IPv6 addresses; CNAME records provide aliases.",
      "Recursive resolvers perform lookups for clients and can cache answers.",
      "TTL controls how long a DNS answer may be cached.",
      "DNS resolves names to records; it does not itself carry the web page."
    ]
  },
  email: {
    title: "E-mail",
    what: "E-mail is an asynchronous messaging service in which mail clients and mail servers store and transfer messages. SMTP is used to submit and relay outgoing mail; IMAP or POP3 is commonly used to retrieve mail.",
    why: "Senders and recipients do not need to be online at the same time. Mail servers can accept, route, and store a message until the recipient accesses it.",
    how: [
      "The sender writes a message in a mail user agent (MUA), which submits it to an outgoing mail server using SMTP.",
      "Mail servers use the recipient domain's DNS MX records to find where to deliver the message, then relay it to the destination mail server with SMTP.",
      "The destination server stores the message in the recipient's mailbox.",
      "The recipient's mail client accesses the mailbox using IMAP, which keeps mail synchronized with the server, or POP3, which retrieves messages. MIME formats support attachments and other non-plain-text content."
    ],
    example: "When a student emails a lecturer, the sender's mail service submits the message using SMTP, routes it to the lecturer's domain's mail server, and stores it. The lecturer later reads it with an IMAP-based mail app.",
    keyPoints: [
      "SMTP handles message submission and server-to-server relay.",
      "DNS MX records identify mail servers for a recipient domain.",
      "IMAP synchronizes mailbox messages; POP3 retrieves messages, often for local storage.",
      "Mail servers store and forward messages, so delivery is asynchronous.",
      "E-mail protocols alone do not guarantee end-to-end encryption."
    ]
  },
  "http-www": {
    title: "HTTP and WWW",
    what: "HTTP is an application-layer request/response protocol used to transfer web resources. The World Wide Web (WWW) is the linked collection of pages and resources accessed with browsers; HTTP is one protocol used to access it.",
    why: "Browsers and web servers need shared rules for requesting resources and reporting results, including whether a request succeeded, redirected, or failed.",
    how: [
      "The browser identifies a host and resource from a URL; DNS can resolve the host name to an IP address before the connection is made.",
      "The browser sends an HTTP request with a method, target path, version, and headers, and sometimes a body. GET commonly retrieves a resource; POST commonly submits data.",
      "The server returns an HTTP response containing a status code, headers, and often a body. Status codes are grouped as 2xx success, 3xx redirection, 4xx client-side errors, and 5xx server-side errors.",
      "The browser processes the response and may request additional page resources. HTTPS is HTTP protected by TLS; ordinary HTTP does not itself encrypt the exchange."
    ],
    example: "A browser requests GET /index.html from www.example.com. The server might return 200 OK with the page, 301 Moved Permanently with a redirect, or 404 Not Found if that path is unavailable.",
    keyPoints: [
      "HTTP defines messages and request/response behavior; it is not the World Wide Web itself.",
      "Methods express the requested operation; GET retrieves and POST commonly submits data.",
      "A response has a status code, headers, and optionally a body.",
      "2xx, 3xx, 4xx, and 5xx indicate success, redirection, client error, and server error classes.",
      "HTTPS adds TLS protection; HTTP alone does not provide encryption."
    ]
  },
  ids: {
    title: "Intrusion Detection System (IDS)",
    what: "An Intrusion Detection System monitors network traffic, host activity, or other events, analyzes them for suspicious behavior, and raises alerts for investigation. Unlike an intrusion prevention system, an IDS does not normally block the activity itself.",
    why: "Logs and traffic contain too much activity for an analyst to inspect manually. Detection rules and analysis help highlight possible scans, unusual rates, known attack patterns, or other events that deserve attention.",
    how: [
      "A Network IDS (NIDS) observes traffic on network links; a Host IDS (HIDS) examines activity on an individual system.",
      "Signature-based detection compares events with known patterns. Anomaly-based detection looks for behavior that differs from an expected baseline; rule- or threshold-based checks can flag defined patterns such as repeated failures.",
      "When a rule or analysis indicates suspicious activity, the IDS records or raises an alert with relevant context for an analyst to review.",
      "An analyst investigates the alert and its context. A false positive is legitimate activity flagged as suspicious; a false negative is malicious activity the IDS fails to detect."
    ],
    example: "In the project's port-scan case, one source contacts several service ports in quick succession. The sample detection rule raises an alert for review; it does not block the source or prove that an attack occurred.",
    keyPoints: [
      "IDS means monitor, analyze, and alert; prevention or blocking is not its default role.",
      "NIDS monitors network traffic; HIDS monitors activity on a host.",
      "Signature detection matches known patterns; anomaly detection compares activity with a baseline.",
      "False positives and false negatives are possible, and alerts need context and investigation.",
      "The project's cases are educational simulations, not real traffic analysis."
    ]
  },
  rsa: {
    title: "RSA Public-Key Cryptography",
    what: "RSA is a public-key cryptographic algorithm that uses a mathematically related public and private key. Correctly implemented RSA can support encryption for confidentiality and digital signatures for authenticity and integrity.",
    why: "Public-key cryptography lets people communicate securely without first sharing a secret key over the same channel, and lets a recipient verify that a message was signed by the holder of a private key.",
    how: [
      "Key generation chooses large primes p and q and forms n = p × q. It chooses a public exponent e and a private exponent d such that e × d ≡ 1 (mod φ(n)), where φ(n) = (p − 1)(q − 1). The public key contains n and e; the private key keeps d and other sensitive values secret.",
      "For RSA encryption, a sender encrypts a suitably padded message or, more commonly in practice, a short symmetric key using the recipient's public key. The recipient uses the matching private key to decrypt it.",
      "For a digital signature, the signer uses the private key with a secure signature scheme to sign a message digest. Anyone with the signer's public key can verify the signature; signing is not simply encrypting the whole message with the private key.",
      "Secure RSA requires appropriate padding and key sizes. It is computationally expensive for bulk data, so real systems commonly use it for key-related operations or signatures alongside faster symmetric encryption."
    ],
    example: "To send a confidential session key to Bob, Alice can encrypt it for Bob using Bob's public key. Bob decrypts it with his private key; Alice can separately sign a message with her private key so Bob can verify it using Alice's public key.",
    keyPoints: [
      "The public key may be shared; the private key must remain secret.",
      "Encryption uses the recipient's public key and decryption uses the matching private key.",
      "A digital signature is created with the signer's private key and verified with the signer's public key.",
      "Encryption and signatures provide different security properties; RSA signatures are not just private-key encryption.",
      "RSA security depends on the difficulty of factoring a sufficiently large modulus; padding and secure key sizes matter, so raw textbook RSA should not be used directly."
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
