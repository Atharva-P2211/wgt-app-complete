import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from "recharts";

// ── Design tokens ──────────────────────────────────────────────────────────
const C = {
  primary:      "#0D47A1",
  primaryLight: "#1565C0",
  safe:         "#43A047",
  warning:      "#F9A825",
  critical:     "#E53935",
  info:         "#1976D2",
  bg:           "#F4F6F8",
  card:         "#FFFFFF",
  text:         "#1A1A2E",
  textSec:      "#6B7280",
  border:       "#E5E7EB",
};

// ── Mock Data ──────────────────────────────────────────────────────────────
const stations = [
  { id: 1, name: "Jaipur Station",  lat: 26.91, lng: 75.79, level: 12.3, recharge: 45, status: "critical", rainfall: 30, pumping: 70, updated: "07:30 PM" },
  { id: 2, name: "Bikaner Station", lat: 28.02, lng: 73.31, level: 8.5,  recharge: 60, status: "warning",  rainfall: 15, pumping: 40, updated: "07:00 PM" },
  { id: 3, name: "Udaipur Station", lat: 24.59, lng: 73.71, level: 4.2,  recharge: 80, status: "safe",     rainfall: 50, pumping: 20, updated: "06:45 PM" },
  { id: 4, name: "Ajmer Station",   lat: 26.45, lng: 74.64, level: 13.5, recharge: 35, status: "critical", rainfall: 20, pumping: 85, updated: "06:30 PM" },
  { id: 5, name: "Jodhpur Station", lat: 26.29, lng: 73.02, level: 9.8,  recharge: 52, status: "warning",  rainfall: 18, pumping: 55, updated: "06:15 PM" },
  { id: 6, name: "Kota Station",    lat: 25.18, lng: 75.84, level: 5.1,  recharge: 75, status: "safe",     rainfall: 65, pumping: 25, updated: "06:00 PM" },
];

const alertsData = [
  { id: 101, severity: "critical", title: "Critical: Jaipur water level 12.3m",  desc: "Water level has dropped dangerously. Immediate action required.", time: "2h ago", station: "Jaipur Station",  read: false },
  { id: 102, severity: "warning",  title: "Warning: Bikaner water level 8.5m",   desc: "Water level decreasing steadily. Monitor carefully.",             time: "2h ago", station: "Bikaner Station", read: false },
  { id: 103, severity: "info",     title: "Info: Udaipur stable at 4.2m",        desc: "No issues detected. Water levels remain stable.",                 time: "3h ago", station: "Udaipur Station", read: false },
  { id: 104, severity: "critical", title: "Critical: Ajmer water level 13.5m",   desc: "Emergency threshold exceeded. Immediate action needed.",          time: "3h ago", station: "Ajmer Station",   read: false },
  { id: 105, severity: "warning",  title: "Warning: Jodhpur declining trend",    desc: "Consistent decline over past 72 hours detected.",                 time: "4h ago", station: "Jodhpur Station", read: true  },
];

const trendData = [
  { month: "Jan", level: 10.1 }, { month: "Feb", level: 10.5 },
  { month: "Mar", level: 11.0 }, { month: "Apr", level: 11.4 },
  { month: "May", level: 11.8 }, { month: "Jun", level: 12.0 },
  { month: "Jul", level: 11.7 }, { month: "Aug", level: 12.1 },
  { month: "Sep", level: 12.3 },
];

const quickScenarios = [
  { label: "Drought Season",     desc: "Low rainfall with high pumping demand",  rainfall: 20,  pumping: 80, color: ["#FF6B35","#FF8C42"], icon: "☀️" },
  { label: "Heavy Monsoon",      desc: "High rainfall with normal pumping",       rainfall: 100, pumping: 40, color: ["#4FC3F7","#0288D1"], icon: "🌧️" },
  { label: "Normal Conditions",  desc: "Balanced rainfall and pumping",           rainfall: 100, pumping: 50, color: ["#66BB6A","#43A047"], icon: "🌤️" },
  { label: "Water Conservation", desc: "Normal rainfall with reduced pumping",    rainfall: 100, pumping: 25, color: ["#AB47BC","#7B1FA2"], icon: "💧" },
];

// ── Helpers ────────────────────────────────────────────────────────────────
const statusColor = { critical: C.critical, warning: C.warning, safe: C.safe, info: C.info };
const statusBg    = { critical: "#FEF2F2",  warning: "#FFFBEB",  safe: "#F0FDF4", info: "#EFF6FF" };

const badgeStyle = (s) => ({
  background: statusColor[s], color: "#fff",
  borderRadius: 20, padding: "3px 10px",
  fontSize: 11, fontWeight: 700,
  display: "inline-block", whiteSpace: "nowrap",
});

function StatusDot({ status }) {
  return (
    <span style={{
      display: "inline-block", width: 9, height: 9, borderRadius: "50%",
      background: statusColor[status], marginRight: 5, flexShrink: 0,
    }} />
  );
}

// ── Gauge Chart ────────────────────────────────────────────────────────────
function GaugeChart({ value, color }) {
  const pct   = Math.min(value / 100, 1);
  const angle = pct * 180 - 90;
  const r = 52, cx = 70, cy = 70;
  const rad = (d) => (d * Math.PI) / 180;
  const arc = (start, end) => {
    const s = { x: cx + r * Math.cos(rad(start - 90)), y: cy + r * Math.sin(rad(start - 90)) };
    const e = { x: cx + r * Math.cos(rad(end   - 90)), y: cy + r * Math.sin(rad(end   - 90)) };
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${end - start > 180 ? 1 : 0} 1 ${e.x} ${e.y}`;
  };
  return (
    <svg width={140} height={90} viewBox="0 0 140 90">
      <path d={arc(0, 180)}       fill="none" stroke="#E5E7EB" strokeWidth={10} strokeLinecap="round" />
      <path d={arc(0, pct * 180)} fill="none" stroke={color}  strokeWidth={10} strokeLinecap="round" />
      <line
        x1={cx} y1={cy}
        x2={cx + 38 * Math.cos(rad(angle))}
        y2={cy + 38 * Math.sin(rad(angle))}
        stroke="#374151" strokeWidth={2.5} strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={4} fill="#374151" />
      <text x={cx} y={cy + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill={color}>{value}%</text>
    </svg>
  );
}

// ── Toggle ─────────────────────────────────────────────────────────────────
function Toggle({ value, onChange }) {
  return (
    <div onClick={() => onChange(!value)} style={{
      width: 44, height: 24, borderRadius: 12,
      background: value ? C.primary : "#D1D5DB",
      position: "relative", cursor: "pointer",
      transition: "background 0.2s", flexShrink: 0,
    }}>
      <div style={{
        position: "absolute", top: 2, left: value ? 22 : 2,
        width: 20, height: 20, borderRadius: "50%",
        background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
        transition: "left 0.2s",
      }} />
    </div>
  );
}

// ── Bottom Nav ─────────────────────────────────────────────────────────────
function BottomNav({ active, setActive, alertCount }) {
  const items = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "alerts",    icon: "🔔", label: "Alerts",   badge: alertCount },
    { id: "forecast",  icon: "🎯", label: "Forecast" },
    { id: "reports",   icon: "📋", label: "Reports" },
    { id: "profile",   icon: "👤", label: "Profile" },
  ];
  return (
    <div style={{
      display: "flex", background: "#fff",
      borderTop: "1px solid #E5E7EB",
      boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
      flexShrink: 0,
    }}>
      {items.map(item => (
        <button key={item.id} onClick={() => setActive(item.id)} style={{
          flex: 1, padding: "10px 4px 12px",
          border: "none", background: "none", cursor: "pointer",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
          position: "relative",
        }}>
          <span style={{ fontSize: 20, lineHeight: 1, position: "relative" }}>
            {item.icon}
            {item.badge > 0 && (
              <span style={{
                position: "absolute", top: -4, right: -6,
                background: C.critical, color: "#fff",
                borderRadius: 20, fontSize: 9, fontWeight: 800,
                padding: "1px 5px", minWidth: 16, textAlign: "center",
                border: "2px solid #fff",
              }}>{item.badge}</span>
            )}
          </span>
          <span style={{
            fontSize: 10, fontWeight: 600,
            color: active === item.id ? C.primary : "#9CA3AF",
          }}>{item.label}</span>
          {active === item.id && (
            <div style={{
              position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
              width: 32, height: 2.5, background: C.primary, borderRadius: 2,
            }} />
          )}
        </button>
      ))}
    </div>
  );
}

// ── Onboarding ─────────────────────────────────────────────────────────────
const onboardSlides = [
  { icon: "💧", iconBg: "rgba(255,255,255,0.2)", title: "Monitor Groundwater",  desc: "Real-time monitoring of groundwater levels across India with DWLR stations" },
  { icon: "📍", iconBg: "#43A047",               title: "Interactive Maps",     desc: "Visualize data with interactive heatmaps and station markers" },
  { icon: "📊", iconBg: "#F9A825",               title: "Data Analytics",       desc: "Analyze trends and predictions with advanced charting tools" },
  { icon: "🔔", iconBg: "#E53935",               title: "Smart Alerts",         desc: "Get notified about critical water level changes in real-time" },
];

function Onboarding({ onDone }) {
  const [current,   setCurrent]   = useState(0);
  const [animating, setAnimating] = useState(false);

  const goTo = (next) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => { setCurrent(next); setAnimating(false); }, 200);
  };

  const handleNext = () => {
    if (current < onboardSlides.length - 1) goTo(current + 1);
    else onDone();
  };

  const slide = onboardSlides[current];

  return (
    <div style={{
      width: "100%", height: "100vh",
      background: "linear-gradient(160deg, #1E88E5 0%, #1565C0 60%, #0D47A1 100%)",
      display: "flex", flexDirection: "column",
      fontFamily: "'Inter', -apple-system, sans-serif",
      position: "relative", overflow: "hidden",
    }}>
      {/* Background circles */}
      <div style={{ position: "absolute", top: -80, right: -80, width: 300, height: 300, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
      <div style={{ position: "absolute", bottom: 100, left: -60, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />

      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, paddingTop: 48, zIndex: 1 }}>
        <div style={{
          width: 38, height: 38, borderRadius: "50%",
          background: "rgba(255,255,255,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20, backdropFilter: "blur(8px)",
        }}>💧</div>
        <span style={{ fontSize: 24, fontWeight: 900, color: "#fff", letterSpacing: -0.5 }}>WGT</span>
      </div>

      {/* Slide */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "0 40px", zIndex: 1,
        opacity: animating ? 0 : 1,
        transform: animating ? "translateY(12px)" : "translateY(0)",
        transition: "opacity 0.2s ease, transform 0.2s ease",
      }}>
        <div style={{
          width: 110, height: 110, borderRadius: 28,
          background: slide.iconBg,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 52, marginBottom: 36,
          boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
        }}>{slide.icon}</div>
        <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", marginBottom: 14, textAlign: "center", letterSpacing: -0.3 }}>
          {slide.title}
        </div>
        <div style={{ fontSize: 15, color: "rgba(255,255,255,0.75)", textAlign: "center", lineHeight: 1.6, maxWidth: 320 }}>
          {slide.desc}
        </div>
      </div>

      {/* Dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 32, zIndex: 1 }}>
        {onboardSlides.map((_, i) => (
          <div key={i} onClick={() => goTo(i)} style={{
            height: 6, borderRadius: 3, cursor: "pointer",
            background: i === current ? "#fff" : "rgba(255,255,255,0.35)",
            width: i === current ? 28 : 8,
            transition: "all 0.3s ease",
          }} />
        ))}
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 32px 48px", zIndex: 1 }}>
        <button onClick={onDone} style={{
          background: "none", border: "none",
          color: "rgba(255,255,255,0.75)",
          fontSize: 16, fontWeight: 600, cursor: "pointer", padding: "10px 4px",
        }}>Skip</button>
        <button onClick={handleNext} style={{
          display: "flex", alignItems: "center", gap: 8,
          background: "#fff", color: "#0D47A1",
          border: "none", borderRadius: 28,
          padding: "14px 28px", fontSize: 16, fontWeight: 700,
          cursor: "pointer", boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        }}>
          {current === onboardSlides.length - 1 ? "Get Started" : "Next"}
          <span style={{ fontSize: 18 }}>›</span>
        </button>
      </div>
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────
function Dashboard({ onSelectStation }) {
  const [search, setSearch] = useState("");
  const critical = stations.filter(s => s.status === "critical").length;
  const warning  = stations.filter(s => s.status === "warning").length;
  const safe     = stations.filter(s => s.status === "safe").length;
  const filtered = stations.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ padding: "20px 20px 16px", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: "50%",
            background: `linear-gradient(135deg, ${C.primary}, #1976D2)`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
          }}>💧</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.text, letterSpacing: -0.5 }}>WGT</div>
            <div style={{ fontSize: 13, color: C.textSec }}>Groundwater Monitor</div>
          </div>
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          background: "#F9FAFB", border: "1px solid #E5E7EB",
          borderRadius: 12, padding: "10px 14px",
        }}>
          <span style={{ color: C.textSec, fontSize: 16 }}>🔍</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search stations..."
            style={{ border: "none", background: "none", fontSize: 14, color: C.text, outline: "none", flex: 1 }}
          />
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ padding: "16px 20px 0", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {[
          { label: "Critical", count: critical, status: "critical" },
          { label: "Warning",  count: warning,  status: "warning"  },
          { label: "Safe",     count: safe,     status: "safe"     },
        ].map(s => (
          <div key={s.label} style={{
            background: "#fff", borderRadius: 14, padding: "14px",
            boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <StatusDot status={s.status} />
              <span style={{ fontSize: 12, color: C.textSec, fontWeight: 600 }}>{s.label}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: C.text }}>{s.count}</div>
          </div>
        ))}
      </div>

      {/* Station list */}
      <div style={{ padding: "20px 20px 100px" }}>
        <div style={{ fontSize: 17, fontWeight: 800, color: C.text, marginBottom: 14 }}>All Stations</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(station => (
            <div key={station.id} onClick={() => onSelectStation(station)} style={{
              background: "#fff", borderRadius: 16, padding: "16px",
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              cursor: "pointer",
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{station.name}</span>
                  <span style={badgeStyle(station.status)}>{station.status.charAt(0).toUpperCase() + station.status.slice(1)}</span>
                </div>
                <div style={{ fontSize: 13, color: C.textSec }}>Level: {station.level}m • Recharge: {station.recharge}%</div>
                <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 4 }}>Updated {station.updated}</div>
              </div>
              <div style={{
                width: 48, height: 48, borderRadius: "50%",
                background: statusBg[station.status],
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, flexShrink: 0, marginLeft: 12,
              }}>
                <span style={{ color: statusColor[station.status] }}>💧</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Station Detail ─────────────────────────────────────────────────────────
function StationDetail({ station, onBack }) {
  const [timeframe, setTimeframe] = useState("monthly");

  return (
    <div style={{ overflowY: "auto", flex: 1 }}>
      <div style={{
        background: `linear-gradient(135deg, ${C.primary} 0%, #1565C0 100%)`,
        padding: "20px 20px 28px", color: "#fff",
      }}>
        <button onClick={onBack} style={{
          background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 20,
          padding: "6px 14px", color: "#fff", fontSize: 13, fontWeight: 600,
          cursor: "pointer", marginBottom: 16,
        }}>← Back</button>
        <div style={{ fontSize: 22, fontWeight: 800 }}>{station.name}</div>
        <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>Lat: {station.lat} · Lng: {station.lng}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
          <div style={{ fontSize: 42, fontWeight: 900 }}>{station.level}m</div>
          <span style={badgeStyle(station.status)}>{station.status.toUpperCase()}</span>
        </div>
        <div style={{ fontSize: 13, opacity: 0.75, marginTop: 4 }}>depth below ground surface</div>
      </div>

      <div style={{ padding: "20px 20px 100px" }}>
        {/* Quick stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
          {[
            { label: "Rainfall", value: station.rainfall + " mm", icon: "🌧️" },
            { label: "Pumping",  value: station.pumping  + " L/s", icon: "⚙️" },
            { label: "Recharge", value: station.recharge + "%",    icon: "♻️" },
          ].map(s => (
            <div key={s.label} style={{
              background: "#fff", borderRadius: 12, padding: "12px",
              boxShadow: "0 1px 6px rgba(0,0,0,0.06)", textAlign: "center",
            }}>
              <div style={{ fontSize: 20 }}>{s.icon}</div>
              <div style={{ fontSize: 12, color: C.textSec, marginTop: 4 }}>{s.label}</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginTop: 2 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "16px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>Water Level Trend</div>
            <div style={{ display: "flex", gap: 4 }}>
              {["hourly","daily","monthly"].map(t => (
                <button key={t} onClick={() => setTimeframe(t)} style={{
                  padding: "4px 10px", borderRadius: 20, border: "none", cursor: "pointer",
                  fontSize: 11, fontWeight: 600,
                  background: timeframe === t ? C.primary : "#F3F4F6",
                  color:      timeframe === t ? "#fff"    : C.textSec,
                }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={C.primary} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={C.primary} stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: C.textSec }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: C.textSec }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: "1px solid #E5E7EB" }} />
              <Area type="monotone" dataKey="level" stroke={C.primary} fill="url(#areaGrad)" strokeWidth={2.5} dot={false} name="Level (m)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Gauge */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "16px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.text, marginBottom: 10 }}>Recharge Index</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <GaugeChart value={station.recharge} color={statusColor[station.status]} />
            <div>
              <div style={{ fontSize: 13, color: C.textSec, marginBottom: 6 }}>Current recharge rate indicates</div>
              <span style={badgeStyle(station.status)}>
                {station.status === "safe" ? "Healthy Recharge" : station.status === "warning" ? "Moderate Risk" : "Critical — Low Recharge"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Alerts ─────────────────────────────────────────────────────────────────
function Alerts() {
  const [filter,   setFilter]   = useState("all");
  const [alerts,   setAlerts]   = useState(alertsData);
  const [expanded, setExpanded] = useState(null);

  const filtered = filter === "all" ? alerts : alerts.filter(a => a.severity === filter);
  const counts   = {
    critical: alerts.filter(a => a.severity === "critical").length,
    warning:  alerts.filter(a => a.severity === "warning").length,
    info:     alerts.filter(a => a.severity === "info").length,
  };
  const iconMap = { critical: "⚠️", warning: "⚡", info: "ℹ️" };

  return (
    <div style={{ overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ padding: "20px 20px 16px", background: "#fff", borderBottom: "1px solid #F3F4F6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 14,
            background: `linear-gradient(135deg, ${C.primary}, #1976D2)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, position: "relative",
          }}>
            🔔
            <span style={{
              position: "absolute", top: -4, right: -4,
              background: C.critical, color: "#fff",
              borderRadius: 20, fontSize: 9, fontWeight: 800,
              padding: "2px 5px", border: "2px solid #fff",
            }}>{alerts.filter(a => !a.read).length}</span>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>Notifications</div>
            <div style={{ fontSize: 13, color: C.textSec }}>{alerts.filter(a => !a.read).length} new alerts</div>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ padding: "12px 20px", background: "#fff", display: "flex", gap: 8, flexWrap: "wrap" }}>
        {[["all", alerts.length], ["critical", counts.critical], ["warning", counts.warning], ["info", counts.info]].map(([f, c]) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 14px", borderRadius: 20, border: "1px solid", cursor: "pointer",
            fontSize: 13, fontWeight: 600,
            background:  filter === f ? C.text : "#fff",
            color:       filter === f ? "#fff" : C.textSec,
            borderColor: filter === f ? C.text : "#E5E7EB",
          }}>
            {f.charAt(0).toUpperCase() + f.slice(1)} <span style={{ opacity: 0.7 }}>{c}</span>
          </button>
        ))}
      </div>

      {/* Alert cards */}
      <div style={{ padding: "12px 20px 100px", display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(alert => (
          <div key={alert.id} style={{
            background: statusBg[alert.severity], borderRadius: 16,
            border: `1px solid ${statusColor[alert.severity]}30`, overflow: "hidden",
          }}>
            <div style={{ display: "flex", gap: 12, padding: "14px", cursor: "pointer" }}
              onClick={() => setExpanded(expanded === alert.id ? null : alert.id)}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: statusColor[alert.severity],
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, flexShrink: 0,
              }}>{iconMap[alert.severity]}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 3 }}>{alert.title}</div>
                <div style={{ fontSize: 12, color: C.textSec }}>Station: {alert.station}</div>
                <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>{alert.time}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                <span style={{ ...badgeStyle(alert.severity), fontSize: 10 }}>{alert.severity}</span>
                {!alert.read && <div style={{ width: 9, height: 9, borderRadius: "50%", background: C.primary }} />}
              </div>
            </div>
            {expanded === alert.id && (
              <div style={{ padding: "0 14px 14px", borderTop: `1px solid ${statusColor[alert.severity]}20` }}>
                <div style={{ fontSize: 13, color: C.textSec, marginBottom: 12, paddingTop: 10 }}>{alert.desc}</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => setAlerts(a => a.map(x => x.id === alert.id ? { ...x, read: true } : x))}
                    style={{ flex: 1, padding: "8px", borderRadius: 10, border: `1px solid ${C.primary}`, background: "#fff", color: C.primary, fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                  >Mark Read</button>
                  <button
                    onClick={() => setAlerts(a => a.filter(x => x.id !== alert.id))}
                    style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: C.critical, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                  >Dismiss</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: C.textSec }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
            <div style={{ fontWeight: 700 }}>No alerts in this category</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Forecast ───────────────────────────────────────────────────────────────
function Forecast() {
  const [sel,      setSel]      = useState(stations[0]);
  const [rainfall, setRainfall] = useState(stations[0].rainfall);
  const [pumping,  setPumping]  = useState(stations[0].pumping);
  const [applied,  setApplied]  = useState(null);

  const predictedLevel  = Math.max(1, sel.level - (rainfall / 100) * 3 + (pumping / 100) * 4).toFixed(1);
  const predictedStatus = predictedLevel > 10 ? "critical" : predictedLevel > 7 ? "warning" : "safe";

  const applyScenario = (sc) => {
    setRainfall(Math.min(sc.rainfall, 100));
    setPumping(sc.pumping);
    setApplied(sc.label);
  };

  return (
    <div style={{ overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ padding: "20px 20px 16px", background: "#fff", borderBottom: "1px solid #F3F4F6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg, #7C3AED, #9333EA)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🎯</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>Forecast & Planning</div>
            <div style={{ fontSize: 13, color: C.textSec }}>Model future water level scenarios</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 20px 100px" }}>
        {/* Station selector */}
        <select
          value={sel.id}
          onChange={e => {
            const s = stations.find(st => st.id === parseInt(e.target.value));
            setSel(s); setRainfall(s.rainfall); setPumping(s.pumping); setApplied(null);
          }}
          style={{
            width: "100%", padding: "12px 14px", borderRadius: 12,
            border: "1px solid #E5E7EB", fontSize: 14, color: C.text,
            background: "#fff", marginBottom: 16, outline: "none",
          }}
        >
          {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        {/* Current status */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "18px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: 16, border: "1px solid #F3F4F6" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 12, color: C.textSec, marginBottom: 4, fontWeight: 600 }}>Current Status</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: C.primary, lineHeight: 1 }}>{sel.level}m</div>
              <div style={{ fontSize: 13, color: C.textSec, marginTop: 2 }}>depth</div>
            </div>
            <span style={badgeStyle(sel.status)}>{sel.status.toUpperCase()}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 16 }}>
            {[
              { icon: "🌧️", label: "Rainfall", val: sel.rainfall + " mm" },
              { icon: "⚙️", label: "Pumping",  val: sel.pumping  + " L/s" },
              { icon: "📅", label: "Updated",  val: "Today" },
            ].map(s => (
              <div key={s.label} style={{ background: "#F9FAFB", borderRadius: 10, padding: "10px", textAlign: "center" }}>
                <div style={{ fontSize: 18 }}>{s.icon}</div>
                <div style={{ fontSize: 10, color: C.textSec, marginTop: 2 }}>{s.label}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>{s.val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "18px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 16 }}>Adjust Parameters</div>
          {[
            { label: "Rainfall", value: rainfall, setValue: setRainfall, max: 100, unit: "%", color: "#0288D1", icon: "🌧️" },
            { label: "Pumping",  value: pumping,  setValue: setPumping,  max: 100, unit: "%", color: C.critical, icon: "⚙️" },
          ].map(s => (
            <div key={s.label} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{s.icon} {s.label}</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: s.color }}>{s.value}{s.unit}</span>
              </div>
              <input
                type="range" min={0} max={s.max} value={s.value}
                onChange={e => s.setValue(Number(e.target.value))}
                style={{ width: "100%", accentColor: s.color }}
              />
            </div>
          ))}
          {/* Prediction */}
          <div style={{ background: statusBg[predictedStatus], borderRadius: 12, padding: "14px", border: `1px solid ${statusColor[predictedStatus]}40`, marginTop: 8 }}>
            <div style={{ fontSize: 12, color: C.textSec, marginBottom: 4 }}>Predicted Water Level</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: statusColor[predictedStatus] }}>{predictedLevel}m</div>
              <span style={badgeStyle(predictedStatus)}>{predictedStatus.toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Quick scenarios */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: C.text }}>Quick Scenarios</div>
            <span style={{ fontSize: 12, color: C.primary, fontWeight: 600 }}>Tap to apply</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {quickScenarios.map(sc => (
              <div key={sc.label} onClick={() => applyScenario(sc)} style={{
                background: `linear-gradient(135deg, ${sc.color[0]}, ${sc.color[1]})`,
                borderRadius: 16, padding: "16px", cursor: "pointer",
                border:     applied === sc.label ? "3px solid #fff" : "3px solid transparent",
                boxShadow:  applied === sc.label ? `0 0 0 2px ${sc.color[0]}` : "none",
              }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{sc.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{sc.label}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", marginBottom: 10 }}>{sc.desc}</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ fontSize: 11, color: "#fff", opacity: 0.9 }}>🌧️ {sc.rainfall}%</span>
                  <span style={{ fontSize: 11, color: "#fff", opacity: 0.9 }}>⚙️ {sc.pumping}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Reports ────────────────────────────────────────────────────────────────
function Reports() {
  const [generating, setGenerating] = useState(false);
  const [generated,  setGenerated]  = useState(false);

  const critical    = stations.filter(s => s.status === "critical").length;
  const warning     = stations.filter(s => s.status === "warning").length;
  const safe        = stations.filter(s => s.status === "safe").length;
  const avgLevel    = (stations.reduce((s, w) => s + w.level,    0) / stations.length).toFixed(1);
  const avgRecharge = Math.round(stations.reduce((s, w) => s + w.recharge, 0) / stations.length);

  const barData = stations.map(s => ({
    name:     s.name.replace(" Station", ""),
    level:    s.level,
    recharge: s.recharge,
  }));

  const handleExport = () => {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setGenerated(true); }, 1800);
  };

  return (
    <div style={{ overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ padding: "20px 20px 16px", background: "#fff", borderBottom: "1px solid #F3F4F6" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: `linear-gradient(135deg, ${C.primary}, #1976D2)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>📋</div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>Reports & Policy</div>
              <div style={{ fontSize: 13, color: C.textSec }}>Analysis & recommendations</div>
            </div>
          </div>
          <button onClick={handleExport} disabled={generating} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "10px 14px",
            background: generating ? "#9CA3AF" : C.primary, color: "#fff",
            border: "none", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer",
          }}>
            {generating ? "⏳ Generating..." : generated ? "✅ Exported" : "⬇ Export PDF"}
          </button>
        </div>
      </div>

      <div style={{ padding: "16px 20px 100px" }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 14 }}>Regional Overview</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
          {[
            { label: "Total Stations",   value: stations.length,  icon: "📊", color: C.primary  },
            { label: "Avg. Water Level", value: avgLevel + "m",   icon: "📉", color: C.critical },
            { label: "Avg. Recharge",    value: avgRecharge + "%",icon: "📈", color: C.safe     },
            { label: "Critical Zones",   value: critical,         icon: "⚠️", color: C.critical },
          ].map(s => (
            <div key={s.label} style={{ background: "#fff", borderRadius: 14, padding: "16px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ fontSize: 12, color: C.textSec, fontWeight: 600 }}>{s.label}</div>
                <span style={{ fontSize: 18 }}>{s.icon}</span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: s.color, marginTop: 8 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Status bars */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "18px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 16 }}>Status Distribution</div>
          {[["Critical", critical, C.critical], ["Warning", warning, C.warning], ["Safe", safe, C.safe]].map(([label, count, color]) => (
            <div key={label} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{label}</span>
                <span style={{ fontSize: 13, color: C.textSec }}>{count}/{stations.length}</span>
              </div>
              <div style={{ height: 8, background: "#F3F4F6", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(count / stations.length) * 100}%`, background: color, borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "18px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 16 }}>Regional Comparison</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: C.textSec }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: C.textSec }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="level"    fill={C.primary} radius={[4,4,0,0]} name="Level (m)"    />
              <Bar dataKey="recharge" fill={C.safe}    radius={[4,4,0,0]} name="Recharge (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ── Profile ────────────────────────────────────────────────────────────────
function Profile() {
  const [darkMode,       setDarkMode]       = useState(false);
  const [criticalAlerts, setCriticalAlerts] = useState(true);
  const [warningAlerts,  setWarningAlerts]  = useState(true);
  const [emailNotifs,    setEmailNotifs]    = useState(false);
  const [editing,        setEditing]        = useState(false);
  const [username,       setUsername]       = useState("admin");
  const [email,          setEmail]          = useState("admin@wgt.gov.in");

  return (
    <div style={{ overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ padding: "20px 20px 16px", background: "#fff", borderBottom: "1px solid #F3F4F6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: `linear-gradient(135deg, ${C.primary}, ${C.safe})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>👤</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>Profile</div>
            <div style={{ fontSize: 13, color: C.textSec }}>Manage your account</div>
          </div>
        </div>
        <button onClick={() => setEditing(!editing)} style={{
          display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
          background: editing ? C.safe : "#F3F4F6", color: editing ? "#fff" : C.text,
          border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer",
        }}>{editing ? "✅ Save" : "✏️ Edit"}</button>
      </div>

      <div style={{ padding: "20px 20px 100px" }}>
        {/* Avatar */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%",
            background: `linear-gradient(135deg, ${C.primary}, ${C.safe})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 32, fontWeight: 800, color: "#fff",
            boxShadow: `0 4px 20px ${C.primary}40`,
          }}>A</div>
        </div>

        {/* Personal info */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "18px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 16 }}>Personal Information</div>
          {[
            { label: "Username", value: username, onChange: setUsername, icon: "👤" },
            { label: "Email",    value: email,    onChange: setEmail,    icon: "✉️" },
          ].map((f, i) => (
            <div key={f.label} style={{
              marginBottom: i === 0 ? 14 : 0, paddingBottom: i === 0 ? 14 : 0,
              borderBottom: i === 0 ? "1px solid #F3F4F6" : "none",
            }}>
              <div style={{ fontSize: 11, color: C.textSec, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>{f.label}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span>{f.icon}</span>
                {editing
                  ? <input value={f.value} onChange={e => f.onChange(e.target.value)} style={{ flex: 1, border: `1px solid ${C.primary}`, borderRadius: 8, padding: "6px 10px", fontSize: 14, color: C.text, outline: "none" }} />
                  : <span style={{ fontSize: 14, color: C.text }}>{f.value}</span>
                }
              </div>
            </div>
          ))}
        </div>

        {/* Appearance */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "18px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 16 }}>Appearance</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>☀️</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>Dark Mode</div>
                <div style={{ fontSize: 12, color: C.textSec }}>{darkMode ? "Enabled" : "Disabled"}</div>
              </div>
            </div>
            <Toggle value={darkMode} onChange={setDarkMode} />
          </div>
        </div>

        {/* Notification prefs */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "18px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 16 }}>Notification Preferences</div>
          {[
            { icon: "🔔", label: "Critical Alerts", desc: "Water crisis notifications",  value: criticalAlerts, onChange: setCriticalAlerts },
            { icon: "⚡", label: "Warning Alerts",  desc: "Trend & threshold warnings",   value: warningAlerts,  onChange: setWarningAlerts  },
            { icon: "📧", label: "Email Reports",   desc: "Daily summary emails",         value: emailNotifs,    onChange: setEmailNotifs    },
          ].map((s, i, arr) => (
            <div key={s.label} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              paddingBottom: i < arr.length - 1 ? 16 : 0,
              marginBottom:  i < arr.length - 1 ? 16 : 0,
              borderBottom:  i < arr.length - 1 ? "1px solid #F3F4F6" : "none",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: s.value ? `${C.primary}15` : "#F3F4F6",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
                }}>{s.icon}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{s.label}</div>
                  <div style={{ fontSize: 12, color: C.textSec }}>{s.desc}</div>
                </div>
              </div>
              <Toggle value={s.value} onChange={s.onChange} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Root App ───────────────────────────────────────────────────────────────
export default function App() {
  const [showOnboarding,  setShowOnboarding]  = useState(true);
  const [activeTab,       setActiveTab]       = useState("dashboard");
  const [selectedStation, setSelectedStation] = useState(null);
  const unreadAlerts = alertsData.filter(a => !a.read).length;

  // Show onboarding first
  if (showOnboarding) {
    return <Onboarding onDone={() => setShowOnboarding(false)} />;
  }

  return (
    <div style={{
      width: "100%", maxWidth: 430, margin: "0 auto",
      height: "100vh", background: C.bg,
      display: "flex", flexDirection: "column", overflow: "hidden",
    }}>
      {activeTab === "dashboard" && !selectedStation && <Dashboard onSelectStation={setSelectedStation} />}
      {activeTab === "dashboard" &&  selectedStation && <StationDetail station={selectedStation} onBack={() => setSelectedStation(null)} />}
      {activeTab === "alerts"    && <Alerts />}
      {activeTab === "forecast"  && <Forecast />}
      {activeTab === "reports"   && <Reports />}
      {activeTab === "profile"   && <Profile />}

      <BottomNav
        active={activeTab}
        setActive={(tab) => { setActiveTab(tab); setSelectedStation(null); }}
        alertCount={unreadAlerts}
      />
    </div>
  );
}
