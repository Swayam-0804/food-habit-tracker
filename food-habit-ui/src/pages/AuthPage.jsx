import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function AuthPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', user_email: '', password: '', daily_calorie_goal: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    setError(''); setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ user_email: form.user_email, password: form.password });
        login(res.user);
      } else {
        if (!form.username || !form.user_email || !form.password || !form.daily_calorie_goal)
          return setError('All fields required');
        await api.register({
          username: form.username,
          user_email: form.user_email,
          password: form.password,
          daily_calorie_goal: parseFloat(form.daily_calorie_goal),
        });
        setMode('login');
        setError('Account created! Please log in.');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-icon">🥗</span>
          <h1>NutriTrack</h1>
          <p>Your intelligent food habit companion</p>
        </div>

        <div className="auth-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>
            Sign In
          </button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError(''); }}>
            Register
          </button>
        </div>

        <div className="auth-form">
          {mode === 'register' && (
            <div className="field">
              <label>Username</label>
              <input placeholder="e.g. swayam_fit" value={form.username} onChange={e => set('username', e.target.value)} />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" placeholder="you@email.com" value={form.user_email} onChange={e => set('user_email', e.target.value)} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} />
          </div>
          {mode === 'register' && (
            <div className="field">
              <label>Daily Calorie Goal (kcal)</label>
              <input type="number" placeholder="e.g. 2200" value={form.daily_calorie_goal} onChange={e => set('daily_calorie_goal', e.target.value)} />
            </div>
          )}

          {error && <div className={`auth-msg ${error.includes('created') ? 'success' : 'error'}`}>{error}</div>}

          <button className="auth-submit" onClick={submit} disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
