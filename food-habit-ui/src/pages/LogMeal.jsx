import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Late Night Snack'];

export default function LogMeal() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ food_id: '', categ_id: '', quantity: '', Meal_type: 'Breakfast' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([api.getFoods(user.user_id), api.getCategories()])
      .then(([f, c]) => { setFoods(f); setCategories(c); });
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const selectFood = (food) => {
    set('food_id', food.food_id);
    set('categ_id', food.categ_id);
    setSearch(food.food_name);
  };

  const filtered = foods.filter(f =>
    f.food_name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedFood = foods.find(f => f.food_id === form.food_id);
  const previewCals = selectedFood && form.quantity
    ? Math.round(selectedFood.calories_per_100g * parseFloat(form.quantity))
    : null;

  const submit = async () => {
    setMsg(''); setError('');
    if (!form.food_id || !form.quantity || !form.Meal_type)
      return setError('Please fill all fields');
    setLoading(true);
    try {
      await api.logMeal({ ...form, user_id: user.user_id, quantity: parseFloat(form.quantity) });
      setMsg('✅ Meal logged successfully!');
      setForm({ food_id: '', categ_id: '', quantity: '', Meal_type: 'Breakfast' });
      setSearch('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Log a Meal 🍽️</h2>
          <p className="page-sub">Track what you've eaten today</p>
        </div>
      </div>

      <div className="log-grid">
        <div className="card">
          <h3 className="card-title">Search Food</h3>
          <input
            className="search-input"
            placeholder="Type food name…"
            value={search}
            onChange={e => { setSearch(e.target.value); set('food_id', ''); }}
          />
          {search && !form.food_id && (
            <div className="food-dropdown">
              {filtered.length === 0 ? (
                <div className="food-empty">No foods found</div>
              ) : filtered.slice(0, 8).map(f => (
                <div key={f.food_id} className="food-option" onClick={() => selectFood(f)}>
                  <span>{f.food_name}</span>
                  <span className="food-cal">{f.calories_per_100g} kcal/100g</span>
                  <span className={`proc-badge proc-${f.processing_score}`}>{f.processing_score}★</span>
                </div>
              ))}
            </div>
          )}

          {selectedFood && (
            <div className="selected-food">
              <div className="sf-name">{selectedFood.food_name}</div>
              <div className="sf-meta">
                <span>🔥 {selectedFood.calories_per_100g} kcal/100g</span>
                <span>Processing: {selectedFood.processing_score}/5</span>
                <span className="sf-type">{selectedFood.food_type}</span>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Meal Details</h3>

          <div className="field">
            <label>Quantity (in 100g units)</label>
            <input
              type="number" step="0.1" min="0.1"
              placeholder="e.g. 1.5 = 150g"
              value={form.quantity}
              onChange={e => set('quantity', e.target.value)}
            />
            {previewCals !== null && (
              <div className="calorie-preview">≈ {previewCals} kcal total</div>
            )}
          </div>

          <div className="field">
            <label>Meal Type</label>
            <div className="meal-type-grid">
              {MEAL_TYPES.map(t => (
                <button
                  key={t}
                  className={`meal-type-btn ${form.Meal_type === t ? 'active' : ''}`}
                  onClick={() => set('Meal_type', t)}
                >{t}</button>
              ))}
            </div>
          </div>

          {msg && <div className="msg success">{msg}</div>}
          {error && <div className="msg error">{error}</div>}

          <button className="btn-primary w-full" onClick={submit} disabled={loading}>
            {loading ? 'Logging…' : '+ Log This Meal'}
          </button>
        </div>
      </div>
    </div>
  );
}
