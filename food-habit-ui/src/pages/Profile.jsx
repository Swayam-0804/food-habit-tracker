import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Profile() {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.getUser(user.user_id).then(p => {
      setProfile(p);
      setForm({
        username: p.username,
        daily_calorie_goal: p.daily_calorie_goal,
        variety_threshold: p.variety_threshold,
        current_weight: p.current_weight // Added current_weight to the form
      });
    }).finally(() => setLoading(false));
  }, [user.user_id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true); setMsg(''); setError('');
    try {
      const payload = {
        username: form.username,
        daily_calorie_goal: parseFloat(form.daily_calorie_goal),
        variety_threshold: parseInt(form.variety_threshold),
        current_weight: parseFloat(form.current_weight) // Sync weight from profile too
      };
      
      await api.updateUser(user.user_id, payload);
      login({ ...user, ...payload }); // Sync Global Auth state
      setMsg('✅ Profile updated successfully!');
    } catch (e) {
      setError(e.message);
    } finally { setSaving(false); }
  };

  if (loading) return <div className="page-loading">Loading profile…</div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Profile & Settings 👤</h2>
          <p className="page-sub">Manage your account preferences</p>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card profile-info">
          <div className="avatar-big">{user.username?.[0]?.toUpperCase()}</div>
          <div className="profile-name">{profile?.username}</div>
          <div className="profile-email">{profile?.user_email}</div>
          <div className="profile-joined">Member since {new Date(profile?.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</div>
          <div className={`profile-status ${profile?.is_active ? 'active' : 'inactive'}`}>
            {profile?.is_active ? '● Active Account' : '● Inactive'}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Edit Profile</h3>

          <div className="field">
            <label>Username</label>
            <input value={form.username} onChange={e => set('username', e.target.value)} />
          </div>

          <div className="field">
            <label>Current Weight (kg)</label>
            <input type="number" value={form.current_weight} onChange={e => set('current_weight', e.target.value)} />
          </div>

          <div className="field">
            <label>Daily Calorie Goal (kcal)</label>
            <input type="number" value={form.daily_calorie_goal} onChange={e => set('daily_calorie_goal', e.target.value)} />
          </div>

          <div className="field">
            <label>Variety Threshold</label>
            <input type="number" min="1" max="10" value={form.variety_threshold} onChange={e => set('variety_threshold', e.target.value)} />
            <span className="field-hint">Minimum food categories to eat per day</span>
          </div>

          {msg && <div className="msg success">{msg}</div>}
          {error && <div className="msg error">{error}</div>}

          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}