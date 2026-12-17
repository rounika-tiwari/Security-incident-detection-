# Security Incident Detection and Analysis

A MERN-based SOC learning project that collects event records, applies straightforward detection rules, and helps an analyst review and track alerts.

## Features
- Authentication failure and network activity monitoring
- Rule-based indicators for repeated login failures, possible port scans, and unusual outbound connections
- Incident severity and investigation status
- Event register, summary charts, and CSV export
- Clearly labelled sample events for a safe local demonstration

Demo records are simulated. An alert is a lead to investigate, not proof of an attack. Use only systems and networks you own or are authorised to test.

## Run locally
1. Install Node.js LTS and MongoDB (local or Atlas).
2. Copy `server/.env.example` to `server/.env` and set `MONGO_URI`.
3. From the root run `npm install`, then `npm run install:all`.
4. Run `npm run dev` and open http://localhost:5173.

API: http://localhost:5000/api/health

## Detection rules
- More than five failed logins for the same account and source in five minutes.
- At least eight distinct destination ports contacted by one source in five minutes.
- Outbound events explicitly marked unusual by the event source.

Rules are intentionally small and readable. Tune them with labelled test data before using them operationally.

## Next steps
Add authenticated analyst accounts, ingest authorised Windows/Linux logs, and validate rules against a labelled dataset. This project does not currently inspect live packets or automatically isolate hosts.
