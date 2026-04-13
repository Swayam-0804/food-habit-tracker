const BASE = 'http://localhost:5000/api';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  login: (body) => req('/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => req('/register', { method: 'POST', body: JSON.stringify(body) }),

  // Dashboard
  getStats: (userId) => req(`/stats/${userId}`),
  getAlerts: (userId) => req(`/alerts/${userId}`),

  // Meal logs
  logMeal: (body) => req('/log_meal', { method: 'POST', body: JSON.stringify(body) }),
  updateMeal: (mlogId, body) => req(`/meal/${mlogId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMeal: (mlogId) => req(`/meal/${mlogId}`, { method: 'DELETE' }),

  // History
  getHistory: (userId, date) => req(`/history/${userId}/${date}`),

  // Food library
  getFoods: (userId) => req(`/foods/${userId}`),
  addFood: (body) => req('/foods/add', { method: 'POST', body: JSON.stringify(body) }),
  deleteFood: (foodId, userId) => req(`/foods/delete/${foodId}`, { method: 'DELETE', body: JSON.stringify({ user_id: userId }) }),

  // Categories
  getCategories: () => req('/categories'),

  // Goals
  getGoals: (userId) => req(`/goals/${userId}`),
  addGoal: (body) => req('/goals', { method: 'POST', body: JSON.stringify(body) }),
  updateGoal: (goalId, body) => req(`/goals/${goalId}`, { method: 'PUT', body: JSON.stringify(body) }),
  deactivateGoal: (goalId) => req(`/goals/${goalId}/deactivate`, { method: 'PUT' }),

  // Weekly summary
  getWeeklySummary: (userId) => req(`/weekly_summary/${userId}`),
  generateWeeklySummary: (body) => req('/weekly_summary/generate', { method: 'POST', body: JSON.stringify(body) }),

  // User profile
  getUser: (userId) => req(`/user/${userId}`),
  updateUser: (userId, body) => req(`/user/${userId}`, { method: 'PUT', body: JSON.stringify(body) }),
};
