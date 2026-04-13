import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Dashboard({ setPage }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getStats(user.user_id), api.getAlerts(user.user_id)])
      .then(([s, a]) => { setStats(s); setAlerts(a); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading dashboard…</div>;

  const pct = stats ? Math.min(100, Math.round((stats.calories_consumed / stats.daily_calorie_goal) * 100)) : 0;
  const left = stats?.calories_left ?? 0;
  const consumed = stats?.calories_consumed ?? 0;
  const goal = stats?.daily_calorie_goal ?? 0;
  const catHit = stats?.categories_hit ?? 0;
  const variety = stats?.variety_threshold ?? 5;

  const severityColor = { High: '#ef4444', Medium: '#f59e0b', Low: '#22c55e' };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Good day, {user.username} 👋</h2>
          <p className="page-sub">Here's your nutrition snapshot for today</p>
        </div>
        <button className="btn-primary" onClick={() => setPage('log')}>+ Log Meal</button>
      </div>

      {/* Calorie Ring */}
      <div className="dash-top">
        <div className="calorie-card">
          <div className="ring-wrap">
            <svg viewBox="0 0 120 120" className="ring-svg">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--ring-bg)" strokeWidth="10" />
              <circle
                cx="60" cy="60" r="50" fill="none"
                stroke={pct >= 100 ? '#ef4444' : 'var(--accent)'}
                strokeWidth="10"
                strokeDasharray={`${pct * 3.14} 314`}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dasharray 0.8s ease' }}
              />
            </svg>
            <div className="ring-label">
              <div className="ring-pct">{pct}%</div>
              <div className="ring-sub">of goal</div>
            </div>
          </div>
          <div className="calorie-details">
            <div className="cal-row">
              <span>Consumed</span>
              <strong>{Math.round(consumed)} kcal</strong>
            </div>
            <div className="cal-row">
              <span>Goal</span>
              <strong>{goal} kcal</strong>
            </div>
            <div className="cal-row" style={{ color: left < 0 ? '#ef4444' : 'var(--accent)' }}>
              <span>{left < 0 ? 'Over by' : 'Remaining'}</span>
              <strong>{Math.abs(Math.round(left))} kcal</strong>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-icon">🥗</div>
            <div className="stat-val">{catHit}</div>
            <div className="stat-label">Categories Today</div>
            <div className="stat-sub">Goal: {variety} categories</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-val">{Math.round(consumed)}</div>
            <div className="stat-label">Calories Consumed</div>
            <div className="stat-sub">kcal today</div>
          </div>
          <div className="stat-card" style={{ borderColor: pct >= 100 ? '#ef4444' : undefined }}>
            <div className="stat-icon">{pct >= 100 ? '⚠️' : '✅'}</div>
            <div className="stat-val">{pct >= 100 ? 'Exceeded' : 'On Track'}</div>
            <div className="stat-label">Calorie Status</div>
            <div className="stat-sub">{pct}% of daily goal</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🌿</div>
            <div className="stat-val">{catHit >= variety ? '✓' : `${catHit}/${variety}`}</div>
            <div className="stat-label">Variety Score</div>
            <div className="stat-sub">{catHit >= variety ? 'Great variety!' : 'Keep going!'}</div>
            {/* Add this inside the <div className="stat-grid"> in Dashboard.jsx */}
<div className="stat-card">
  <div className="stat-icon">🍎</div>
  <div className="stat-val">{stats?.items_eaten || 0}</div>
  <div className="stat-label">Unique Items</div>
  <div className="stat-sub">Different foods eaten today</div>
</div>
          </div>
        </div>
      </div>
      {/* Add this below your existing stat-grid */}
<div className="section">
  <h3 className="section-title">🥩 Macronutrient Breakdown</h3>
  <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
    
    <div className="stat-card">
      <div className="stat-label">Protein</div>
      <div className="stat-val" style={{ color: '#fb7185' }}>{Math.round(stats?.total_protein || 0)}g</div>
      <div className="stat-sub">Muscle Recovery</div>
    </div>

    <div className="stat-card">
      <div className="stat-label">Carbs</div>
      <div className="stat-val" style={{ color: '#60a5fa' }}>{Math.round(stats?.total_carbs || 0)}g</div>
      <div className="stat-sub">Energy Source</div>
    </div>

    <div className="stat-card">
      <div className="stat-label">Fats</div>
      <div className="stat-val" style={{ color: '#facc15' }}>{Math.round(stats?.total_fats || 0)}g</div>
      <div className="stat-sub">Healthy Hormones</div>
    </div>

    <div className="stat-card">
      <div className="stat-label">Fiber</div>
      <div className="stat-val" style={{ color: '#4ade80' }}>{Math.round(stats?.total_fiber || 0)}g</div>
      <div className="stat-sub">Digestion Health</div>
    </div>
    <div className="stat-card">
      <div className="stat-label">Sugar</div>
      <div className="stat-val" style={{ color: '#4acdde' }}>{Math.round(stats?.total_fiber || 0)}g</div>
      <div className="stat-sub">Digestion Health</div>
    </div>

  </div>
</div>

      {/* Alerts */}
      <div className="section">
        <h3 className="section-title">⚠️ Recent Habit Alerts</h3>
        {alerts.length === 0 ? (
          <div className="empty-state">🎉 No alerts! You're eating clean today.</div>
        ) : (
          <div className="alerts-list">
            {alerts.map((a, i) => (
              <div key={i} className="alert-item">
                <div className="alert-dot" style={{ background: severityColor[a.severity] || '#888' }} />
                <div className="alert-body">
                  <span className="alert-type">{a.alert_type}</span>
                  <span className="alert-time">{new Date(a.Detected_at).toLocaleString()}</span>
                </div>
                <span className="alert-badge" style={{ background: severityColor[a.severity] || '#888' }}>
                  {a.severity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
