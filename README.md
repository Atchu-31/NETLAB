# NETLAB

## Computer Networks Assignment

### Team Members

- ATCHAYA DEVI PV
- PERARASU M

**NETLAB** is an interactive, browser-based Computer Networks learning lab. It combines simulations, games, comics, and video lessons across the Data Link, Network, Transport, and Application layers.

[Live Demo](https://atchu-31.github.io/NETLAB/) · [GitHub Repository](https://github.com/Atchu-31/NETLAB)

## Learning Units

| Unit | Topics | Interactive experiences |
|---|---|---|
| [Unit 2 — Data Link Layer](pages/unit-2.html) | CRC, switching, ARP, noiseless protocols, noisy protocols, flow/error control, MAC, switching techniques, framing, Hamming code | CRC lab, smart-switch lab, ARP detective, protocol simulations, comics, and videos |
| [Unit 3 — Network Layer](pages/unit-3.html) | Congestion control, routing, IPv4/IPv6, shortest paths, tunneling | Leaky/token bucket lab, Route Rescue Dijkstra game, IPv4/IPv6 comic, and videos |
| [Unit 4 — Transport Layer](pages/unit-4.html) | Berkeley sockets, TCP connection workflows, sliding windows, UDP, TCP congestion control | TCP workflow and sliding-window simulations, UDP comic, and congestion-control decision center |
| [Unit 5 — Application Layer](pages/unit-5.html) | DNS, email, HTTP/WWW, IDS, RSA | HTTP request builder, IDS case demonstrations, and lesson media |

## Highlights

- **CRC Error Detection Lab** — calculate CRC remainders, inspect XOR division, flip received bits, and observe receiver results.
- **Smart Switch Lab** — explore MAC-address learning and frame forwarding, flooding, and filtering.
- **ARP Detective** — investigate how IP addresses are mapped to MAC addresses.
- **Protocol simulations** — compare ARQ variants, TCP sliding windows, congestion control, and traffic shaping.
- **Route Rescue** — learn Dijkstra’s shortest-path algorithm through staged lessons and a randomized challenge.
- **HTTP & WWW Request Builder** — compose HTTP requests and inspect generated requests and simulated responses.
- **IDS demonstrations** — follow animated intrusion-detection cases.
- **Lesson formats** — include embedded videos and illustrated comic readers.

## Repository Structure

```text
index.html       Homepage and unit navigation
pages/           Unit pages and individual learning experiences
css/             Shared and page-specific stylesheets
js/              Shared and interactive lab scripts
assets/
  comics/        Comic lesson images and assets
  videos/        Video lesson media
```

## Running Locally

NETLAB is a static HTML/CSS/JavaScript project with no package installation or build step.

```bash
git clone https://github.com/Atchu-31/NETLAB.git
cd NETLAB
```

Open `index.html` directly in a browser, or serve the directory with a local HTTP server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Technologies

- HTML, CSS, and JavaScript
- Canvas-based network visualizations
- Google Fonts: Manrope and DM Mono

No backend or external JavaScript framework is required. The interactive labs run entirely in the browser.

## Contributing

Contributions can include new simulations, lesson pages, fixes to existing interactive activities, additional multimedia assets, or accessibility improvements.

1. Create a branch.
2. Update or add the relevant file under `pages/`, `css/`, `js/`, or `assets/`.
3. Test the experience in a browser at desktop and mobile sizes.
4. Open a pull request describing the learning goal and changes.
