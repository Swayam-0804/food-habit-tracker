import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

const GOAL_TYPES = ['Weight Loss', 'Bulking', 'Maintenance', 'Muscle Gain', 'Fat Loss', 'Clean Eating'];

// Dynamic Multipliers based on nutritional science for strength training
const MACRO_LOGIC = {
  'Weight Loss':  { p: 2.2, f: 0.6, c: 2.0, fib: 30, color: '#fb7185' },
  'Bulking':      { p: 2.0, f: 1.0, c: 5.0, fib: 35, color: '#60a5fa' },
  'Maintenance':  { p: 1.8, f: 0.8, c: 3.5, fib: 25, color: '#4ade80' },
  'Muscle Gain':  { p: 2.2, f: 0.8, c: 4.0, fib: 30, color: '#22d3ee' },
  'Fat Loss':     { p: 2.4, f: 0.5, c: 1.5, fib: 25, color: '#f87171' },
  'Clean Eating': { p: 1.8, f: 0.7, c: 3.0, fib: 40, color: '#fbbf24' }
};

export default function Goals() {
  const { user, login } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ goal_type: '', target_value: '' });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Weight State
  const [weight, setWeight] = useState(user?.current_weight || 70);
  const [weightMsg, setWeightMsg] = useState('');

  const load = async () => {
    try {
      const g = await api.getGoals(user.user_id);
      setGoals(g);
    } catch (err) {
      console.error("Failed to load goals", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.user_id) load();
  }, [user?.user_id]);

  const handleUpdateWeight = async () => {
    try {
      const updatedData = { 
        username: user.username,
        daily_calorie_goal: user.daily_calorie_goal,
        variety_threshold: user.variety_threshold,
        current_weight: parseFloat(weight) 
      };
      
      await api.updateUser(user.user_id, updatedData);
      
      // CRITICAL: Fetch updated user from DB and sync global state
      const refreshedUser = await api.getUser(user.user_id);
      login(refreshedUser); 
      
      setWeightMsg('✅ Weight updated & Targets recalculated!');
      setTimeout(() => setWeightMsg(''), 3000);
    } catch (e) { 
      alert("Error: " + (e.message || "Check Flask terminal")); 
    }
      
  };

  const addGoal = async () => {
    if (!form.goal_type || !form.target_value) return setError('All fields required');
    try {
      await api.addGoal({ 
        user_id: user.user_id, 
        goal_type: form.goal_type, 
        target_value: parseFloat(form.target_value) 
      });
      
      // Refresh user to sync Dashboard calorie ring
      const updatedUser = await api.getUser(user.user_id);
      login(updatedUser);

      setMsg('✅ Goal added!');
      setShowAdd(false);
      setForm({ goal_type: '', target_value: '' });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const saveEdit = async (goalId) => {
    try {
      await api.updateGoal(goalId, { 
        goal_type: editForm.goal_type, 
        target_value: parseFloat(editForm.target_value) 
      });

      // SYNC: Fetch the updated profile to update Dashboard targets
      const refreshedUser = await api.getUser(user.user_id);
      login(refreshedUser);

      setEditId(null);
      load();
    } catch (e) {
      alert("Edit failed: " + e.message);
    }
  };

  const deactivate = async (goalId) => {
    if (!confirm('Deactivate this goal?')) return;
    try {
      await api.deactivateGoal(goalId);
      const updatedUser = await api.getUser(user.user_id);
      login(updatedUser);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const active = goals.filter(g => g.is_Active);
  const inactive = goals.filter(g => !g.is_Active);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Health Goals 🎯</h2>
          <p className="page-sub">{active.length} active goals based on your {weight}kg weight</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(s => !s)}>
          {showAdd ? '✕ Cancel' : '+ New Goal'}
        </button>
      </div>

      {/* Weight Management Card */}
      <div className="card shadow-sm" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--accent)' }}>
        <h3 className="card-title">Update Your Weight</h3>
        <div className="date-row">
           <div className="field" style={{ flex: 1 }}>
              <label>Current Weight (kg)</label>
              <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 75" />
           </div>
           <button className="btn-primary" onClick={handleUpdateWeight}>Update & Save</button>
        </div>
        {weightMsg && <div className="msg success" style={{marginTop: '10px'}}>{weightMsg}</div>}
      </div>

      {showAdd && (
        <div className="card border-accent">
          <h3 className="card-title">Add New Goal</h3>
          <div className="add-grid">
            <div className="field">
              <label>Goal Type</label>
              <select value={form.goal_type} onChange={e => setForm(f => ({ ...f, goal_type: e.target.value }))}>
                <option value="">Select goal type</option>
                {GOAL_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Target Calories (kcal)</label>
              <input type="number" placeholder="e.g. 1800" value={form.target_value} onChange={e => setForm(f => ({ ...f, target_value: e.target.value }))} />
            </div>
          </div>
          {error && <div className="msg error">{error}</div>}
          {msg && <div className="msg success">{msg}</div>}
          <button className="btn-primary" onClick={addGoal}>Save Goal</button>
        </div>
      )}

      {loading ? <div className="page-loading">Loading goals…</div> : (
        <>
          <h3 className="section-title">Active Goals & Recommended Macros</h3>
          {active.length === 0 ? (
            <div className="empty-state">No active goals. Add one to get started!</div>
          ) : (
            <div className="goals-list">
              {active.map(g => {
                const m = MACRO_LOGIC[g.goal_type] || MACRO_LOGIC['Maintenance'];
                const isEditing = editId === g.goal_id;

                return (
                  <div key={g.goal_id} className="goal-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                      <div className="goal-icon" style={{ background: m.color, padding: '10px', borderRadius: '50%', color: 'white' }}>🎯</div>
                      <div className="goal-body" style={{ flex: 1 }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', gap: '10px' }}>
                             <select 
                               className="input-small"
                               value={editForm.goal_type} 
                               onChange={e => setEditForm({...editForm, goal_type: e.target.value})}
                             >
                               {GOAL_TYPES.map(t => <option key={t}>{t}</option>)}
                             </select>
                             <input 
                               type="number" 
                               className="input-small"
                               value={editForm.target_value} 
                               onChange={e => setEditForm({...editForm, target_value: e.target.value})}
                               style={{ width: '100px' }}
                             />
                          </div>
                        ) : (
                          <>
                            <div className="goal-type">{g.goal_type}</div>
                            <div className="goal-target">Target: {g.target_value} kcal/day</div>
                          </>
                        )}
                      </div>
                      <div className="goal-actions">
                        {isEditing ? (
                          <>
                            <button className="btn-primary small" onClick={() => saveEdit(g.goal_id)}>✅ Save</button>
                            <button className="btn-ghost small" onClick={() => setEditId(null)}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button className="btn-ghost small" onClick={() => { 
                              setEditId(g.goal_id); 
                              setEditForm({ goal_type: g.goal_type, target_value: g.target_value }); 
                            }}>✏️ Edit</button>
                            <button className="btn-danger small" onClick={() => deactivate(g.goal_id)}>Deactivate</button>
                          </>
                        )}
                      </div>
                    </div>
                    
                    {/* DYNAMIC MACRO DISPLAY */}
                    <div className="macro-breakdown" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '12px' }}>
                      <div className="text-center">
                        <p style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '4px' }}>PROTEIN</p>
                        <p style={{ fontWeight: '800', color: m.color }}>{Math.round(weight * m.p)}g</p>
                      </div>
                      <div className="text-center">
                        <p style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '4px' }}>CARBS</p>
                        <p style={{ fontWeight: '800', color: m.color }}>{Math.round(weight * m.c)}g</p>
                      </div>
                      <div className="text-center">
                        <p style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '4px' }}>FATS</p>
                        <p style={{ fontWeight: '800', color: m.color }}>{Math.round(weight * m.f)}g</p>
                      </div>
                      <div className="text-center">
                        <p style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '4px' }}>FIBER</p>
                        <p style={{ fontWeight: '800', color: m.color }}>{m.fib}g</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {inactive.length > 0 && (
            <>
              <h3 className="section-title" style={{ marginTop: '2.5rem', opacity: 0.6 }}>Past Goals</h3>
              <div className="goals-list">
                {inactive.map(g => (
                  <div key={g.goal_id} className="goal-card inactive">
                    <div className="goal-icon" style={{ opacity: 0.4 }}>🎯</div>
                    <div className="goal-body">
                      <div className="goal-type" style={{ opacity: 0.5 }}>{g.goal_type}</div>
                      <div className="goal-target" style={{ opacity: 0.4 }}>Target: {g.target_value} kcal/day</div>
                    </div>
                    <span className="type-badge global">Inactive</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}