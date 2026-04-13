import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function History() {
  const { user } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetch = async () => {
    setLoading(true); setError(''); setData(null);
    try {
      const res = await api.getHistory(user.user_id, date);
      setData(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const pct = data && user.daily_calorie_goal
    ? Math.min(100, Math.round((data.summary.total_calories / user.daily_calorie_goal) * 100))
    : 0;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Meal History 📅</h2>
          <p className="page-sub">Review your nutrition on any date</p>
        </div>
      </div>

      <div className="card history-search">
        <div className="date-row">
          <div className="field" style={{ flex: 1 }}>
            <label>Select Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} max={new Date().toISOString().slice(0, 10)} />
          </div>
          <button className="btn-primary" onClick={fetch} disabled={loading}>
            {loading ? 'Loading…' : 'View History'}
          </button>
        </div>
      </div>

      {error && <div className="msg error">{error}</div>}

      {data && (
        <div className="history-results">
          <div className="card history-card">
            <h3>{new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>

            {data.message ? (
              <div className="empty-state">📭 {data.message}</div>
            ) : (
              <>
                <div className="history-stats">
                  <div className="h-stat">
                    <div className="h-stat-val">{Math.round(data.summary.total_calories)}</div>
                    <div className="h-stat-label">Calories Consumed</div>
                  </div>
                  <div className="h-stat">
                    <div className="h-stat-val">{ data.summary ? data.summary.total_entries : 0 }</div>
                    <div className="h-stat-label">Unique Foods Eaten</div>
                  </div>
                  <div className="h-stat">
                    <div className="h-stat-val">{user.daily_calorie_goal}</div>
                    <div className="h-stat-label">Calorie Goal</div>
                  </div>
                </div>
                {/* Add this below the history-stats div */}
<div className="section" style={{ marginTop: '2rem' }}>
  <h3 className="section-title">📝 Logged Items</h3>
  <div className="foods-table">
    <div className="table-header" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr 0.5fr' }}>
      <span>Time</span>
      <span>Food Item</span>
      <span>Meal Type</span>
      <span>Quantity</span>
      <span>kcal</span>
    </div>
    
    {data.meals && data.meals.length > 0 ? (
      data.meals.map((meal) => (
        <div key={meal.Mlog_id} className="table-row" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr 0.5fr' }}>
          <span className="text-muted">{meal.log_time}</span>
          <span className="food-name">{meal.food_name}</span>
          <span>
             <span className="type-badge global">{meal.Meal_type}</span>
          </span>
          <span>{meal.quantity} (100g units)</span>
          <span className="cal-val">🔥 {Math.round(meal.entry_calories)}</span>
        </div>
      ))
    ) : (
      <div className="empty-state">No individual items found for this date.</div>
    )}
  </div>
</div>

                <div className="progress-wrap">
                  <div className="progress-label">
                    <span>Calorie Progress</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: pct > 100 ? '#ef4444' : pct > 80 ? '#f59e0b' : 'var(--accent)'
                      }}
                    />
                  </div>
                  <div className="progress-sub">
                    {pct >= 100
                      ? `Over goal by ${Math.round(data.summary.total_calories - user.daily_calorie_goal)} kcal`
                      : `${Math.round(user.daily_calorie_goal - data.summary.total_calories)} kcal remaining`}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
