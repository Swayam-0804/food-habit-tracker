import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function WeeklySummary() {
  const { user } = useAuth();
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genForm, setGenForm] = useState({ week_number: '', year: new Date().getFullYear() });
  const [genMsg, setGenMsg] = useState('');
  const [genError, setGenError] = useState('');
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    try {
      const s = await api.getWeeklySummary(user.user_id);
      setSummaries(s);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const generate = async () => {
    if (!genForm.week_number || !genForm.year) return setGenError('Enter week and year');
    setGenerating(true); setGenMsg(''); setGenError('');
    try {
      await api.generateWeeklySummary({ user_id: user.user_id, week_number: parseInt(genForm.week_number), year: parseInt(genForm.year) });
      setGenMsg('✅ Weekly summary generated!');
      load();
    } catch (e) { setGenError(e.message); }
    finally { setGenerating(false); }
  };

  const statusColor = { 'Excellent Habits': '#22c55e', 'Good - Reduce Processed Food': '#f59e0b', 'Warning: High Ultra-Processed Intake': '#ef4444' };

  const currentWeek = Math.ceil((new Date() - new Date(new Date().getFullYear(), 0, 1)) / (7 * 24 * 60 * 60 * 1000));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Weekly Report 📊</h2>
          <p className="page-sub">Your food habit trends week by week</p>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Generate Weekly Summary</h3>
        <p style={{ opacity: 0.6, fontSize: '0.85rem', marginBottom: '1rem' }}>
          Current week: Week {currentWeek}, {new Date().getFullYear()}
        </p>
        <div className="add-grid">
          <div className="field">
            <label>Week Number</label>
            <input type="number" min="1" max="52" placeholder={`e.g. ${currentWeek}`}
              value={genForm.week_number} onChange={e => setGenForm(f => ({ ...f, week_number: e.target.value }))} />
          </div>
          <div className="field">
            <label>Year</label>
            <input type="number" placeholder="2026" value={genForm.year}
              onChange={e => setGenForm(f => ({ ...f, year: e.target.value }))} />
          </div>
        </div>
        {genMsg && <div className="msg success">{genMsg}</div>}
        {genError && <div className="msg error">{genError}</div>}
        <button className="btn-primary" onClick={generate} disabled={generating}>
          {generating ? 'Generating…' : '⚡ Generate Summary'}
        </button>
      </div>

      {loading ? <div className="page-loading">Loading summaries…</div> : (
        <>
          <h3 className="section-title">Past Summaries</h3>
          {summaries.length === 0 ? (
            <div className="empty-state">No summaries yet. Generate one above!</div>
          ) : (
            <div className="weekly-grid">
              {summaries.map((s, i) => (
                <div key={i} className="weekly-card">
                  <div className="weekly-header">
                    <span className="week-label">Week {s.week_number}</span>
                    <span className="year-label">{s.Year_}</span>
                  </div>

                  <div className="weekly-stats">
                    <div className="w-stat">
                      <div className="w-stat-val">{s.variety_score?.toFixed(1) ?? '—'}</div>
                      <div className="w-stat-label">Variety Score</div>
                    </div>
                    <div className="w-stat">
                      <div className="w-stat-val">{s.avg_processing_score?.toFixed(1) ?? '—'}</div>
                      <div className="w-stat-label">Avg Processing</div>
                    </div>
                  </div>

                  <div className="processing-bar-wrap">
                    <div className="processing-bar">
                      <div
                        className="processing-fill"
                        style={{
                          width: `${Math.min(100, (s.avg_processing_score / 5) * 100)}%`,
                          background: s.avg_processing_score <= 2 ? '#22c55e' : s.avg_processing_score <= 3.5 ? '#f59e0b' : '#ef4444'
                        }}
                      />
                    </div>
                    <span className="processing-label">{s.avg_processing_score?.toFixed(1)}/5</span>
                  </div>

                  <div className="health-status" style={{ color: statusColor[s.health_status] }}>
                    {s.health_status === 'Excellent Habits' ? '✅' : s.health_status.includes('Good') ? '⚠️' : '🚨'} {s.health_status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
