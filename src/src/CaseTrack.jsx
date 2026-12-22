import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Zap,
  Briefcase,
  Network,
  Sliders,
  Activity,
  FileText,
  X,
  CheckCircle2,
  Search,
  Terminal,
  Printer,
  ChevronRight
} from 'lucide-react';

const THEME = {
  bg: '#FBF5F9',
  card: '#FFFFFF',
  ink: '#2A1629',
  muted: '#6E536D',
  border: 'rgba(42, 22, 41, 0.12)',
  rose: '#D81B60',
  plum: '#5B21B6',
  orchid: '#9333EA',
  berry: '#BE185D',
  teal: '#0F766E'
};

const INITIAL_INCIDENTS = [
  {
    id: 'INC-2041',
    title: 'Brute Force SSH Attempt',
    type: 'Brute Force',
    severity: 'Critical',
    status: 'Open',
    sourceIp: '185.220.101.4',
    target: 'auth-gateway-01',
    confidence: 96,
    timestamp: '14:22:09 UTC',
    suricataSid: 'SID 2001219',
    suricataRule: 'ET SCAN Potential SSH Scan',
    storyline: ['Port Scan', '42 Failed Logins', 'Auth Gateway Spike'],
    packetHex: '45 00 00 3c 1c 46 40 00 40 06 b1 e6 c0 a8 01 0a b9 dc 65 04',
    packetAscii: 'E..<F@.@.....e. SSH-2.0-OpenSSH_8.9',
    summary: 'Repeated failed SSH authentication attempts detected from a known Tor exit node targeting the primary authentication gateway.',
    escalated: false
  },
  {
    id: 'INC-2040',
    title: 'Suspicious Outbound Beacon',
    type: 'Malware',
    severity: 'High',
    status: 'Investigating',
    sourceIp: '10.0.4.27',
    target: 'c2-relay.example.net',
    confidence: 88,
    timestamp: '13:58:41 UTC',
    suricataSid: 'SID 2027865',
    suricataRule: 'ET TROJAN Possible C2 Beacon',
    storyline: ['Macro Executed', 'DNS Query', 'Periodic Outbound'],
    packetHex: '45 00 00 54 9f 12 00 00 3f 11 4a 88 0a 00 04 1b cb 00 71 2c',
    packetAscii: 'E..T....?.J...q, GET /beacon?id=7f3a',
    summary: 'Workstation 10.0.4.27 initiated periodic encrypted outbound callbacks every 60 seconds following an email attachment execution.',
    escalated: true
  },
  {
    id: 'INC-2039',
    title: 'Internal Port Sweep',
    type: 'Reconnaissance',
    severity: 'Medium',
    status: 'Open',
    sourceIp: '10.0.2.15',
    target: 'subnet-10.0.4.0/24',
    confidence: 62,
    timestamp: '13:12:05 UTC',
    suricataSid: 'SID 2100498',
    suricataRule: 'ET POLICY Internal Port Scan',
    storyline: ['SYN Sweep', '14 Open Ports Flagged'],
    packetHex: '45 00 00 28 31 a4 00 00 40 06 7c d1 0a 00 02 0f 0a 00 04 01',
    packetAscii: 'E..(1...@.|..... TCP SYN [22, 80, 443, 3389]',
    summary: 'Internal host initiated sequential SYN probes across multiple administrative ports. May be an authorized vulnerability scan or lateral movement.',
    escalated: false
  },
  {
    id: 'INC-2038',
    title: 'Low-Confidence DNS Anomaly',
    type: 'Policy',
    severity: 'Low',
    status: 'Resolved',
    sourceIp: '10.0.1.9',
    target: 'telemetry.vendor.io',
    confidence: 38,
    timestamp: '11:45:19 UTC',
    suricataSid: 'SID 2018959',
    suricataRule: 'ET POLICY Unusual DNS TXT Query',
    storyline: ['TXT Query', 'Verified Vendor'],
    packetHex: '45 00 00 42 7a 02 40 00 40 11 19 c0 0a 00 01 09 08 08 08 08',
    packetAscii: 'E..Bz.@.@....... TXT telemetry.vendor.io',
    summary: 'Burst of DNS TXT lookups attributed to routine endpoint agent telemetry update.',
    escalated: false
  }
];

export default function App() {
  const [layer, setLayer] = useState('landing'); // 'landing' | 'how-it-works' | 'workspace'
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'tuner' | 'thehive' | 'packets' | 'reports'
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [threshold, setThreshold] = useState(40);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);
  const [replayStep, setReplayStep] = useState(0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const openIncident = (inc) => {
    setSelectedIncident(inc);
    setReplayStep(inc.storyline.length - 1);
  };

  const visibleIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      const matchesThreshold = inc.confidence >= threshold;
      const matchesSearch =
        inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inc.sourceIp.includes(searchQuery);
      return matchesThreshold && matchesSearch;
    });
  }, [incidents, threshold, searchQuery]);

  const escalatedCases = useMemo(() => incidents.filter((i) => i.escalated), [incidents]);
  const suppressedCount = incidents.length - incidents.filter((i) => i.confidence >= threshold).length;

  const openCount = visibleIncidents.filter((i) => i.status !== 'Resolved').length;
  const fatigueMood =
    openCount <= 2
      ? { label: 'Calm', color: THEME.teal, bg: 'rgba(15, 118, 110, 0.12)', width: '28%' }
      : openCount <= 4
      ? { label: 'Elevated', color: THEME.orchid, bg: 'rgba(147, 51, 234, 0.12)', width: '62%' }
      : { label: 'Fatigued', color: THEME.rose, bg: 'rgba(216, 27, 96, 0.12)', width: '92%' };

  const simulateAttack = (type) => {
    const idNum = 2042 + incidents.length;
    const templates = {
      'Brute Force': {
        title: 'Simulated SSH Credential Stuffing',
        severity: 'Critical',
        sourceIp: '198.51.100.77',
        target: 'bastion-02',
        confidence: 95,
        suricataSid: 'SID 2001219',
        suricataRule: 'ET SCAN Potential SSH Scan',
        storyline: ['SYN Probe', '68 Failed Auth', 'IP Throttled'],
        summary: 'Live simulation: high-rate SSH authentication failures against bastion-02.'
      },
      'Port Scan': {
        title: 'Simulated Stealth SYN Sweep',
        severity: 'Medium',
        sourceIp: '203.0.113.44',
        target: 'dmz-cluster',
        confidence: 71,
        suricataSid: 'SID 2100498',
        suricataRule: 'ET POLICY External Port Scan',
        storyline: ['FIN/SYN Sweep', 'Ports 22–8080 Probed'],
        summary: 'Live simulation: distributed port scan targeting DMZ ingress nodes.'
      },
      Malware: {
        title: 'Simulated PowerShell Dropper',
        severity: 'Critical',
        sourceIp: '10.0.8.19',
        target: 'payload.sim.local',
        confidence: 92,
        suricataSid: 'SID 2027865',
        suricataRule: 'ET TROJAN Suspicious PS Download',
        storyline: ['Encoded PS', 'Outbound Fetch', 'Host Flagged'],
        summary: 'Live simulation: encoded PowerShell stager attempting remote payload download.'
      }
    };
    const t = templates[type];
    const newInc = {
      id: `INC-${idNum}`,
      type,
      status: 'Open',
      timestamp: 'Just now',
      packetHex: '45 00 00 3c ab cd 40 00 40 06 11 22 c6 33 64 4d 0a 00 08 13',
      packetAscii: `E..<..@.@.."..dM SIMULATED ${type.toUpperCase()}`,
      escalated: false,
      ...t
    };
    setIncidents((prev) => [newInc, ...prev]);
    showToast(`Simulated ${type} detected → ${newInc.id}`);
  };

  const updateIncidentStatus = (id, status) => {
    setIncidents((prev) => prev.map((inc) => (inc.id === id ? { ...inc, status } : inc)));
    if (selectedIncident?.id === id) {
      setSelectedIncident((prev) => ({ ...prev, status }));
    }
    showToast(`${id} marked as ${status}`);
  };

  const toggleEscalate = (id) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, escalated: !inc.escalated } : inc))
    );
    if (selectedIncident?.id === id) {
      setSelectedIncident((prev) => ({ ...prev, escalated: !prev.escalated }));
    }
    showToast(`Updated TheHive escalation for ${id}`);
  };

  const severityBadge = (severity) => {
    const map = {
      Critical: { bg: 'rgba(216, 27, 96, 0.12)', color: THEME.rose },
      High: { bg: 'rgba(190, 24, 93, 0.12)', color: THEME.berry },
      Medium: { bg: 'rgba(147, 51, 234, 0.12)', color: THEME.orchid },
      Low: { bg: 'rgba(15, 118, 110, 0.12)', color: THEME.teal }
    };
    return map[severity] || map.Low;
  };

  return (
    <div
      className="min-h-screen relative overflow-x-hidden font-sans"
      style={{
        backgroundColor: THEME.bg,
        color: THEME.ink,
        backgroundImage:
          'radial-gradient(rgba(91, 33, 182, 0.08) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    >
      <style>{`
        .soft-card {
          background: rgba(255, 255, 255, 0.90);
          border: 1px solid rgba(42, 22, 41, 0.10);
          box-shadow: 0 12px 32px -12px rgba(91, 33, 182, 0.10);
          backdrop-filter: blur(12px);
        }
        .gradient-text {
          background: linear-gradient(135deg, #2A1629 0%, #5B21B6 55%, #D81B60 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(1.5deg); }
        }
        @keyframes pulseRing {
          0% { transform: scale(0.95); opacity: 0.7; }
          70% { transform: scale(1.25); opacity: 0; }
          100% { transform: scale(1.25); opacity: 0; }
        }
        .float-slow { animation: floatSlow 6s ease-in-out infinite; }
        .pulse-ring { animation: pulseRing 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes orbitCounterSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        .orbit-ring { animation: orbitSpin 38s linear infinite; }
        .orbit-item { animation: orbitCounterSpin 38s linear infinite; }
        @media print {
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Ambient Floating Orbs */}
      <div
        className="pointer-events-none fixed -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-50"
        style={{ backgroundColor: '#FBCFE8' }}
      />
      <div
        className="pointer-events-none fixed -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-50"
        style={{ backgroundColor: '#E9D5FF' }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full text-xs font-semibold text-white shadow-xl flex items-center gap-2"
          style={{ backgroundColor: THEME.ink }}
        >
          <CheckCircle2 className="w-4 h-4 text-pink-300" />
          <span>{toast}</span>
        </div>
      )}

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* LAYER 1: LANDING PAGE */}
        {layer === 'landing' && (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center max-w-5xl mx-auto relative">
            <div className="pointer-events-none hidden lg:flex items-center justify-center absolute inset-0">
              <div
                className="relative w-[620px] h-[620px] lg:w-[700px] lg:h-[700px] rounded-full border border-dashed opacity-70 orbit-ring"
                style={{ borderColor: 'rgba(91, 33, 182, 0.16)' }}
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                  <div className="orbit-item flex items-center gap-2.5 px-4 py-2.5 rounded-2xl soft-card text-left whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: THEME.rose }} />
                    <div>
                      <p className="text-[10px] font-mono font-bold" style={{ color: THEME.plum }}>SID 2001219</p>
                      <p className="text-[11px] font-semibold">SSH Brute Force Blocked</p>
                    </div>
                  </div>
                </div>
                <div className="absolute top-1/2 -right-24 -translate-y-1/2">
                  <div className="orbit-item flex items-center gap-2.5 px-4 py-2.5 rounded-2xl soft-card text-left whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: THEME.teal }} />
                    <div>
                      <p className="text-[10px] font-mono font-bold" style={{ color: THEME.teal }}>FATIGUE FILTER</p>
                      <p className="text-[11px] font-semibold">Noise Reduced by 64%</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2">
                  <div className="orbit-item flex items-center gap-2.5 px-4 py-2.5 rounded-2xl soft-card text-left whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: THEME.plum }} />
                    <div>
                      <p className="text-[10px] font-mono font-bold" style={{ color: THEME.plum }}>THEHIVE CASE</p>
                      <p className="text-[11px] font-semibold">IOC Escalated &amp; Tracked</p>
                    </div>
                  </div>
                </div>
                <div className="absolute top-1/2 -left-24 -translate-y-1/2">
                  <div className="orbit-item flex items-center gap-2.5 px-4 py-2.5 rounded-2xl soft-card text-left whitespace-nowrap">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: THEME.orchid }} />
                    <div>
                      <p className="text-[10px] font-mono font-bold" style={{ color: THEME.orchid }}>WIRESHARK</p>
                      <p className="text-[11px] font-semibold">Packet Frame Captured</p>
                    </div>
                  </div>
                </div>
                <div
                  className="absolute top-[14%] right-[14%] w-10 h-10 rounded-full border-[5px] opacity-60"
                  style={{ borderColor: '#E9D5FF' }}
                />
                <div
                  className="absolute bottom-[14%] left-[14%] w-8 h-8 rounded-xl rotate-12 opacity-60"
                  style={{ backgroundColor: '#FBCFE8' }}
                />
              </div>
            </div>

            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full soft-card mb-8">
              <span className="relative flex h-2.5 w-2.5">
                <span className="pulse-ring absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: THEME.rose }} />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ backgroundColor: THEME.rose }} />
              </span>
              <span className="text-xs font-semibold tracking-wide" style={{ color: THEME.plum }}>
                Security Incident Detection &amp; Analysis
              </span>
            </div>

            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl mb-8 float-slow"
              style={{ background: 'linear-gradient(135deg, #5B21B6 0%, #D81B60 100%)' }}
            >
              <ShieldAlert className="w-10 h-10 text-white" />
            </div>

            <h1 className="text-6xl sm:text-8xl font-bold tracking-tight leading-none gradient-text">
              CaseTrack
            </h1>

            <p className="mt-6 text-lg sm:text-xl max-w-xl leading-relaxed font-medium" style={{ color: THEME.muted }}>
              Trace incidents. Cut the noise. Calm the SOC.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={() => setLayer('how-it-works')}
                className="px-7 py-3.5 rounded-full text-sm font-semibold text-white shadow-md hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: THEME.plum }}
              >
                <span>Explore How It Works</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayer('workspace')}
                className="px-7 py-3.5 rounded-full text-sm font-semibold soft-card hover:bg-[#F3E8FF] transition-all flex items-center gap-2 cursor-pointer"
                style={{ color: THEME.rose }}
              >
                <Zap className="w-4 h-4" />
                <span>Launch Live Workspace</span>
              </button>
            </div>
          </div>
        )}

        {/* LAYER 2: HOW IT WORKS */}
        {layer === 'how-it-works' && (
          <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 sm:py-16 flex flex-col justify-center space-y-10">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span
                className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest"
                style={{ backgroundColor: '#F3E8FF', color: THEME.plum }}
              >
                How CaseTrack Works
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Calm, structured incident response.</h2>
              <p className="text-sm sm:text-base" style={{ color: THEME.muted }}>
                Four focused tools working together to turn chaotic network logs into clear, actionable cases.
              </p>
            </div>

            <div className="soft-card rounded-full px-6 py-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm font-semibold">
              {['Detect', 'Triage', 'Contain', 'Report'].map((step, i) => (
                <div key={step} className="flex items-center gap-3">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                    style={{ backgroundColor: i === 0 ? THEME.rose : i === 1 ? THEME.orchid : i === 2 ? THEME.plum : THEME.teal }}
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                  {i < 3 && <ArrowRight className="w-4 h-4 hidden sm:inline opacity-40" />}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { title: 'Suricata IDS', desc: 'Signature-based threat detection with live Emerging Threats (ET) rules, SIDs, and alert tagging.', icon: ShieldCheck, accent: THEME.orchid, ring: 'rgba(147, 51, 234, 0.14)' },
                { title: 'TheHive Cases', desc: '1-click case escalation bundling IOC observables, severity levels, and analyst assignments.', icon: Briefcase, accent: THEME.plum, ring: 'rgba(91, 33, 182, 0.14)' },
                { title: 'Wireshark / tcpdump', desc: 'Built-in packet capture frame viewer with interactive Hex and ASCII payload dissection.', icon: Network, accent: THEME.rose, ring: 'rgba(216, 27, 96, 0.14)' },
                { title: 'False-Positive Fatigue Meter', desc: 'Dynamic ML anomaly threshold slider that suppresses low-confidence noise in real time.', icon: Sliders, accent: THEME.teal, ring: 'rgba(15, 118, 110, 0.14)' }
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className="soft-card rounded-3xl p-7 relative overflow-hidden space-y-3">
                    <div className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full border-[10px]" style={{ borderColor: card.ring }} />
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: card.ring, color: card.accent }}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight">{card.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: THEME.muted }}>{card.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <button onClick={() => setLayer('landing')} className="px-6 py-3 rounded-full text-xs font-semibold soft-card hover:bg-[#F3E8FF] transition-colors cursor-pointer" style={{ color: THEME.muted }}>
                ← Back to Intro
              </button>
              <button onClick={() => setLayer('workspace')} className="px-7 py-3 rounded-full text-xs font-semibold text-white shadow-md hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer" style={{ backgroundColor: THEME.plum }}>
                <span>Enter Live Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* LAYER 3: LIVE WORKSPACE */}
        {layer === 'workspace' && (
          <>
            <header className="no-print sticky top-0 z-30 border-b backdrop-blur-md" style={{ backgroundColor: 'rgba(251, 245, 249, 0.85)', borderColor: THEME.border }}>
              <div className="max-w-6xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button onClick={() => setLayer('landing')} className="flex items-center gap-3 text-left cursor-pointer group">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm" style={{ backgroundColor: THEME.plum }}>
                      <ShieldAlert className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold tracking-tight leading-none">CaseTrack</h1>
                      <p className="text-[11px] mt-1 font-medium" style={{ color: THEME.muted }}>SIEM · Suricata · TheHive · Wireshark</p>
                    </div>
                  </button>
                  <button onClick={() => setLayer('how-it-works')} className="hidden lg:inline-flex px-3 py-1 rounded-full text-[11px] font-semibold soft-card hover:bg-[#F3E8FF] cursor-pointer" style={{ color: THEME.plum }}>
                    How It Works
                  </button>
                </div>

                <nav className="flex items-center gap-1.5 overflow-x-auto py-1">
                  {[
                    { id: 'overview', label: 'Overview', icon: Activity },
                    { id: 'tuner', label: 'Rule Tuner', icon: Sliders },
                    { id: 'thehive', label: 'TheHive', icon: Briefcase },
                    { id: 'packets', label: 'Packets', icon: Network },
                    { id: 'reports', label: 'Reports', icon: FileText }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className="px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        style={{ backgroundColor: active ? THEME.plum : 'transparent', color: active ? '#FFFFFF' : THEME.muted }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </header>

            <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8">
              <div className="no-print soft-card rounded-3xl p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs font-semibold" style={{ color: THEME.plum }}>
                  <span className="relative flex h-3 w-3">
                    <span className="pulse-ring absolute inline-flex h-full w-full rounded-full" style={{ backgroundColor: THEME.rose }} />
                    <span className="relative inline-flex rounded-full h-3 w-3" style={{ backgroundColor: THEME.rose }} />
                  </span>
                  <span>Live Attack Simulator</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {['Brute Force', 'Port Scan', 'Malware'].map((type) => (
                    <button key={type} onClick={() => simulateAttack(type)} className="px-3.5 py-1.5 rounded-full text-xs font-semibold border hover:bg-[#F3E8FF] cursor-pointer" style={{ borderColor: THEME.border, color: THEME.ink }}>
                      + Simulate {type}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                    {[
                      { label: 'Active Incidents', value: openCount, accent: THEME.rose },
                      { label: 'Escalated Cases', value: escalatedCases.length, accent: THEME.plum },
                      { label: 'Noise Suppressed', value: suppressedCount, accent: THEME.orchid },
                      { label: 'ML Threshold', value: `${threshold}%`, accent: THEME.teal }
                    ].map((kpi) => (
                      <div key={kpi.label} className="soft-card rounded-3xl p-6 relative overflow-hidden">
                        <div className="pointer-events-none absolute -top-6 -right-6 w-20 h-20 rounded-full border-[8px] opacity-15" style={{ borderColor: kpi.accent }} />
                        <p className="text-xs font-semibold" style={{ color: THEME.muted }}>{kpi.label}</p>
                        <p className="text-3xl font-bold mt-2 tracking-tight" style={{ color: kpi.accent }}>{kpi.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="soft-card rounded-3xl p-5 sm:px-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: fatigueMood.bg, color: fatigueMood.color }}>
                        SOC Load: {fatigueMood.label}
                      </span>
                      <span className="text-xs font-medium" style={{ color: THEME.muted }}>
                        {openCount} open alert{openCount !== 1 ? 's' : ''} reaching analysts
                      </span>
                    </div>
                    <div className="flex-1 max-w-xs h-2.5 rounded-full bg-[#FBF5F9] overflow-hidden border" style={{ borderColor: THEME.border }}>
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: fatigueMood.width, backgroundColor: fatigueMood.color }} />
                    </div>
                  </div>

                  <div className="soft-card rounded-3xl p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-bold">Active Incident Feed</h2>
                        <p className="text-xs" style={{ color: THEME.muted }}>Click any incident to inspect Suricata rules, packets, and containment actions.</p>
                      </div>
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                        <input
                          type="text"
                          placeholder="Search ID, title, or IP..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9 pr-4 py-2 rounded-full text-xs border outline-none bg-white/80"
                          style={{ borderColor: THEME.border }}
                        />
                      </div>
                    </div>

                    <div className="divide-y" style={{ borderColor: THEME.border }}>
                      {visibleIncidents.map((inc) => {
                        const badge = severityBadge(inc.severity);
                        return (
                          <button
                            key={inc.id}
                            onClick={() => openIncident(inc)}
                            className="w-full py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-[#FBF5F9] px-3 rounded-2xl transition-colors cursor-pointer"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-mono font-bold" style={{ color: THEME.plum }}>{inc.id}</span>
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style={{ backgroundColor: badge.bg, color: badge.color }}>{inc.severity}</span>
                                <span className="text-[11px] font-mono" style={{ color: THEME.muted }}>{inc.suricataSid}</span>
                              </div>
                              <p className="font-semibold text-sm">{inc.title}</p>
                              <div className="flex flex-wrap items-center gap-2 text-[11px]" style={{ color: THEME.muted }}>
                                {inc.storyline.map((s, idx) => (
                                  <React.Fragment key={s}>
                                    <span>{s}</span>
                                    {idx < inc.storyline.length - 1 && <ChevronRight className="w-3 h-3 opacity-50" />}
                                  </React.Fragment>
                                ))}
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-medium" style={{ color: THEME.muted }}>{inc.status}</span>
                              <ChevronRight className="w-4 h-4 opacity-40" />
                            </div>
                          </button>
                        );
                      })}
                      {visibleIncidents.length === 0 && (
                        <p className="py-10 text-center text-sm" style={{ color: THEME.muted }}>
                          No incidents match your current filter or threshold.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'tuner' && (
                <div className="soft-card rounded-3xl p-8 space-y-6">
                  <div>
                    <h2 className="text-xl font-bold">False-Positive Fatigue Meter</h2>
                    <p className="text-sm mt-1" style={{ color: THEME.muted }}>Adjust the ML anomaly confidence threshold to suppress noisy, low-value alerts in real time.</p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span>Confidence Threshold</span>
                      <span style={{ color: THEME.plum }}>{threshold}%</span>
                    </div>
                    <input type="range" min="10" max="95" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-[#5B21B6] cursor-pointer" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="p-5 rounded-2xl bg-[#FBF5F9]">
                      <p className="text-xs font-semibold" style={{ color: THEME.muted }}>Alerts Shown</p>
                      <p className="text-2xl font-bold mt-1" style={{ color: THEME.plum }}>{visibleIncidents.length}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#FBF5F9]">
                      <p className="text-xs font-semibold" style={{ color: THEME.muted }}>Noise Suppressed</p>
                      <p className="text-2xl font-bold mt-1" style={{ color: THEME.teal }}>{suppressedCount}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'thehive' && (
                <div className="soft-card rounded-3xl p-8 space-y-5">
                  <div>
                    <h2 className="text-xl font-bold">TheHive Case Management</h2>
                    <p className="text-sm mt-1" style={{ color: THEME.muted }}>Active escalated cases bundling IOC observables and analyst status.</p>
                  </div>
                  <div className="space-y-3">
                    {escalatedCases.map((inc) => (
                      <div key={inc.id} className="p-5 rounded-2xl bg-[#FBF5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-mono font-bold" style={{ color: THEME.plum }}>{inc.id} · {inc.severity}</p>
                          <p className="font-semibold text-sm mt-0.5">{inc.title}</p>
                          <p className="text-xs mt-1 font-mono" style={{ color: THEME.muted }}>IOC: {inc.sourceIp} → {inc.target}</p>
                        </div>
                        <button onClick={() => toggleEscalate(inc.id)} className="px-4 py-2 rounded-full text-xs font-semibold soft-card cursor-pointer" style={{ color: THEME.rose }}>
                          Remove Case
                        </button>
                      </div>
                    ))}
                    {escalatedCases.length === 0 && (
                      <p className="text-sm py-8 text-center" style={{ color: THEME.muted }}>
                        No escalated cases yet. Open an incident from Overview to escalate it to TheHive.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'packets' && (
                <div className="soft-card rounded-3xl p-8 space-y-5">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5" style={{ color: THEME.rose }} />
                    <h2 className="text-xl font-bold">Wireshark / tcpdump Packet Dissector</h2>
                  </div>
                  <div className="space-y-4">
                    {incidents.map((inc) => (
                      <div key={inc.id} className="p-5 rounded-2xl bg-[#FBF5F9] space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold" style={{ color: THEME.plum }}>{inc.id} · {inc.sourceIp} → {inc.target}</span>
                          <span style={{ color: THEME.muted }}>{inc.suricataSid}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white font-mono text-xs overflow-x-auto" style={{ color: THEME.ink }}>
                          <div className="opacity-70">{inc.packetHex}</div>
                          <div className="mt-1 font-semibold" style={{ color: THEME.rose }}>{inc.packetAscii}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'reports' && (
                <div className="soft-card rounded-3xl p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold">Post-Incident Audit Report</h2>
                      <p className="text-sm mt-1" style={{ color: THEME.muted }}>Print-ready executive summary of detection, containment, and recommendations.</p>
                    </div>
                    <button onClick={() => window.print()} className="no-print px-5 py-2.5 rounded-full text-xs font-semibold text-white flex items-center gap-2 cursor-pointer" style={{ backgroundColor: THEME.plum }}>
                      <Printer className="w-4 h-4" />
                      <span>Print Report</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-2xl bg-[#FBF5F9]">
                      <p className="text-xs font-semibold" style={{ color: THEME.muted }}>Total Tracked</p>
                      <p className="text-2xl font-bold mt-1">{incidents.length}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#FBF5F9]">
                      <p className="text-xs font-semibold" style={{ color: THEME.muted }}>Resolved</p>
                      <p className="text-2xl font-bold mt-1" style={{ color: THEME.teal }}>{incidents.filter((i) => i.status === 'Resolved').length}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-[#FBF5F9]">
                      <p className="text-xs font-semibold" style={{ color: THEME.muted }}>TheHive Escalations</p>
                      <p className="text-2xl font-bold mt-1" style={{ color: THEME.plum }}>{escalatedCases.length}</p>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </>
        )}
      </div>

      {/* SLIDE-OVER INCIDENT DRAWER */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-[#2A1629]/25 backdrop-blur-xs" onClick={() => setSelectedIncident(null)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-7 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-mono font-bold" style={{ color: THEME.plum }}>{selectedIncident.id}</span>
                  <h3 className="text-xl font-bold mt-1">{selectedIncident.title}</h3>
                </div>
                <button onClick={() => setSelectedIncident(null)} className="p-2 rounded-full hover:bg-[#FBF5F9] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 rounded-2xl bg-[#FBF5F9] space-y-1 text-xs">
                <p className="font-semibold" style={{ color: THEME.orchid }}>{selectedIncident.suricataRule}</p>
                <p className="font-mono" style={{ color: THEME.muted }}>{selectedIncident.suricataSid} · Confidence {selectedIncident.confidence}%</p>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: THEME.muted }}>{selectedIncident.summary}</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: THEME.plum }}>Incident Replay Scrubber</p>
                  <span className="text-[11px] font-mono font-semibold" style={{ color: THEME.rose }}>
                    Step {Math.min(replayStep, selectedIncident.storyline.length - 1) + 1} / {selectedIncident.storyline.length}
                  </span>
                </div>
                <input type="range" min={0} max={Math.max(0, selectedIncident.storyline.length - 1)} value={Math.min(replayStep, selectedIncident.storyline.length - 1)} onChange={(e) => setReplayStep(Number(e.target.value))} className="w-full accent-[#D81B60] cursor-pointer" />
                <div className="space-y-2 pt-1">
                  {selectedIncident.storyline.map((step, i) => (
                    <button key={step} onClick={() => setReplayStep(i)} className="w-full flex items-center gap-3 p-2 rounded-xl text-left cursor-pointer" style={{ backgroundColor: i <= replayStep ? 'rgba(216, 27, 96, 0.06)' : 'transparent', opacity: i <= replayStep ? 1 : 0.45 }}>
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ backgroundColor: i === 0 ? THEME.orchid : i === 1 ? THEME.berry : THEME.rose }}>{i + 1}</span>
                      <span className="text-xs font-semibold">{step}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: THEME.plum }}>Packet Payload Preview</p>
                <div className="p-4 rounded-2xl bg-[#FBF5F9] font-mono text-xs overflow-x-auto">
                  <div className="opacity-70">{selectedIncident.packetHex}</div>
                  <div className="mt-1 font-semibold" style={{ color: THEME.rose }}>{selectedIncident.packetAscii}</div>
                </div>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t space-y-2.5" style={{ borderColor: THEME.border }}>
              <button onClick={() => toggleEscalate(selectedIncident.id)} className="w-full py-3 rounded-full text-xs font-semibold text-white cursor-pointer" style={{ backgroundColor: THEME.plum }}>
                {selectedIncident.escalated ? 'Remove from TheHive' : 'Escalate to TheHive'}
              </button>
              <button onClick={() => updateIncidentStatus(selectedIncident.id, 'Resolved')} className="w-full py-3 rounded-full text-xs font-semibold border cursor-pointer" style={{ borderColor: THEME.teal, color: THEME.teal }}>
                Mark as Resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}