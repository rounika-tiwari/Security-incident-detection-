CaseTrack — Security Incident Detection & Analysis

Trace incidents. Cut the noise. Calm the SOC.

CaseTrack is a modern, full-stack MERN + Python SIEM & SOC workbench designed to reduce alert fatigue and streamline incident response. It brings together Suricata IDS alerting, TheHive case management, Wireshark / tcpdump packet dissection, and dynamic ML anomaly threshold filtering inside a calm, three-layer editorial interface.

✨ Key Features

3-Layer Experience

Layer 1 — Landing Page: Full-screen hero introducing CaseTrack with orbiting live alert preview badges.

Layer 2 — How It Works: Visual breakdown of the 4 core capabilities and the Detect → Triage → Contain → Report workflow.

Layer 3 — Live SOC Workspace: Interactive console with 5 tabs (Overview, Rule Tuner, TheHive, Packets, Reports).

Live Attack Simulator: Inject simulated Brute Force, Port Scan, or Malware incidents in one click.

False-Positive Fatigue Meter & SOC Load Gauge: Dynamically adjust the ML confidence threshold to suppress noisy alerts and monitor analyst load (Calm → Elevated → Fatigued).

Interactive Incident Replay Scrubber: Step through an incident's attack storyline inside the slide-over drawer.

TheHive Escalation: One-click escalation bundling IOC observables (sourceIp → target) and status tracking.

Packet Payload Preview: Built-in Hex and ASCII frame dissector styled after Wireshark / tcpdump.

Print-Ready Audit Reports: Generate clean executive post-incident summaries via window.print().

🛠️ Tech Stack

Layer

Technology

Frontend

React 18, Vite, Tailwind CSS, Lucide Icons

Backend API

Node.js, Express, MongoDB (Mongoose)

ML Scoring Service
Python, Flask, NumPy

📁 Project Structure

Security-incident-detection-/
├── .gitignore
├── index.html
├── vite.config.js
├── package.json
├── requirements.txt
├── server.js
├── anomaly_service.py
├── README.md
└── src/
    ├── main.jsx
    ├── index.css
    └── CaseTrack.jsx

## Deployment

The `main` branch is built and deployed to GitHub Pages by GitHub Actions.
The default site URL is https://rounika-tiwari.github.io/Security-incident-detection-/.