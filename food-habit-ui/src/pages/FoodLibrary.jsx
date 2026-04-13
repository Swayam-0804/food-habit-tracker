import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function FoodLibrary() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ food_name: '', categ_id: '', processing_score: '', calories_per_100g: '', protein: '', carbs: '', fats: '', sugar: '', fiber: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [f, c] = await Promise.all([api.getFoods(user.user_id), api.getCategories()]);
      setFoods(f); setCategories(c);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addFood = async () => {
    setMsg(''); setError('');
    if (!form.food_name || !form.categ_id || !form.processing_score || !form.calories_per_100g)
      return setError('Name, category, processing score and calories are required');
    try {
      await api.addFood({ ...form, user_id: user.user_id, processing_score: parseInt(form.processing_score), calories_per_100g: parseFloat(form.calories_per_100g) });
      setMsg('✅ Food added!');
      setForm({ food_name: '', categ_id: '', processing_score: '', calories_per_100g: '', protein: '', carbs: '', fats: '', sugar: '', fiber: '' });
      setShowAdd(false);
      load();
    } catch (e) { setError(e.message); }
  };

  const deleteFood = async (foodId) => {
    if (!confirm('Delete this food?')) return;
    try {
      await api.deleteFood(foodId, user.user_id);
      load();
    } catch (e) { alert(e.message); }
  };

  const filtered = foods.filter(f => {
    const matchSearch = f.food_name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || f.food_type === filter;
    return matchSearch && matchFilter;
  });

  const procColor = { 1: '#22c55e', 2: '#84cc16', 3: '#f59e0b', 4: '#f97316', 5: '#ef4444' };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Food Library 🥦</h2>
          <p className="page-sub">{foods.length} foods available — global + your custom foods</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(s => !s)}>
          {showAdd ? '✕ Cancel' : '+ Add Custom Food'}
        </button>
      </div>

      {showAdd && (
        <div className="card add-food-card">
          <h3 className="card-title">Add Custom Food</h3>
          <div className="add-grid">
            <div className="field">
              <label>Food Name *</label>
              <input placeholder="e.g. Homemade Paneer" value={form.food_name} onChange={e => set('food_name', e.target.value)} />
            </div>
            <div className="field">
              <label>Category *</label>
              <select value={form.categ_id} onChange={e => set('categ_id', e.target.value)}>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.categ_id} value={c.categ_id}>{c.food_categname}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Processing Score (1=fresh, 5=ultra-processed) *</label>
              <input type="number" min="1" max="5" placeholder="1-5" value={form.processing_score} onChange={e => set('processing_score', e.target.value)} />
            </div>
            <div className="field">
              <label>Calories per 100g *</label>
              <input type="number" placeholder="e.g. 265" value={form.calories_per_100g} onChange={e => set('calories_per_100g', e.target.value)} />
            </div>
            <div className="field">
              <label>Protein (g)</label>
              <input type="number" placeholder="0" value={form.protein} onChange={e => set('protein', e.target.value)} />
            </div>
            <div className="field">
              <label>Carbs (g)</label>
              <input type="number" placeholder="0" value={form.carbs} onChange={e => set('carbs', e.target.value)} />
            </div>
            <div className="field">
              <label>Fats (g)</label>
              <input type="number" placeholder="0" value={form.fats} onChange={e => set('fats', e.target.value)} />
            </div>
            <div className="field">
              <label>Sugar (g)</label>
              <input type="number" placeholder="0" value={form.sugar} onChange={e => set('sugar', e.target.value)} />
            </div>
            <div className="field">
              <label>Fiber (g)</label>
              <input type="number" placeholder="0" value={form.fiber} onChange={e => set('fiber', e.target.value)} />
            </div>
          </div>
          {msg && <div className="msg success">{msg}</div>}
          {error && <div className="msg error">{error}</div>}
          <button className="btn-primary" onClick={addFood}>Save Food</button>
        </div>
      )}

      <div className="toolbar">
        <input className="search-input" placeholder="Search foods…" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="filter-tabs">
          {['All', 'Global', 'My Food'].map(t => (
            <button key={t} className={filter === t ? 'active' : ''} onClick={() => setFilter(t)}>{t}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="page-loading">Loading foods…</div> : (
        <div className="foods-table">
          <div className="table-header">
            <span>Food Name</span>
            <span>Category</span>
            <span>kcal/100g</span>
            <span>Processing</span>
            <span>Type</span>
            <span></span>
          </div>
          {filtered.map(f => {
            const cat = categories.find(c => c.categ_id === f.categ_id);
            return (
              <div key={f.food_id} className="table-row">
                <span className="food-name">{f.food_name}</span>
                <span>{cat?.food_categname || '—'}</span>
                <span className="cal-val">🔥 {f.calories_per_100g}</span>
                <span>
                  <span className="proc-dot" style={{ background: procColor[f.processing_score] }}>
                    {'★'.repeat(f.processing_score)}
                  </span>
                </span>
                <span>
                  <span className={`type-badge ${f.food_type === 'My Food' ? 'mine' : 'global'}`}>
                    {f.food_type}
                  </span>
                </span>
                <span>
                  {f.food_type === 'My Food' && (
                    <button className="del-btn" onClick={() => deleteFood(f.food_id)}>🗑️</button>
                  )}
                </span>
              </div>
            );
          })}
          {filtered.length === 0 && <div className="empty-state">No foods match your search.</div>}
        </div>
      )}
    </div>
  );
}
