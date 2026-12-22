const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/casetrack';
mongoose
.connect(MONGO_URI)
.then(() => console.log('Connected to MongoDB (CaseTrack)'))
.catch((err) => console.error('MongoDB connection error:', err));

const incidentSchema = new mongoose.Schema(
{
id: { type: String, required: true, unique: true },
title: String,
type: String,
severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
status: { type: String, enum: ['Open', 'Investigating', 'Resolved'], default: 'Open' },
sourceIp: String,
target: String,
confidence: Number,
timestamp: String,
suricataSid: String,
suricataRule: String,
storyline: [String],
packetHex: String,
packetAscii: String,
summary: String,
escalated: { type: Boolean, default: false }
},
{ timestamps: true }
);

const Incident = mongoose.model('Incident', incidentSchema);

app.get('/health', (req, res) => {
res.json({ status: 'ok', service: 'CaseTrack API' });
});

app.get('/api/incidents', async (req, res) => {
try {
const items = await Incident.find().sort({ createdAt: -1 });
res.json(items);
} catch (err) {
res.status(500).json({ error: err.message });
}
});

app.post('/api/incidents', async (req, res) => {
try {
const inc = new Incident(req.body);
await inc.save();
res.status(201).json(inc);
} catch (err) {
res.status(400).json({ error: err.message });
}
});

app.patch('/api/incidents/:id', async (req, res) => {
try {
const updated = await Incident.findOneAndUpdate(
{ id: req.params.id },
req.body,
{ new: true }
);
if (!updated) return res.status(404).json({ error: 'Incident not found' });
res.json(updated);
} catch (err) {
res.status(400).json({ error: err.message });
}
});

app.delete('/api/incidents/:id', async (req, res) => {
try {
await Incident.findOneAndDelete({ id: req.params.id });
res.json({ deleted: true });
} catch (err) {
res.status(500).json({ error: err.message });
}
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CaseTrack API running on http://localhost:${PORT}`));