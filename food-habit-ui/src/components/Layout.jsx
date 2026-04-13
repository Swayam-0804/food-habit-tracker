import { useState } from 'react';
import { useAuth } from '../AuthContext';

const NAV = [
  { id: 'dashboard', icon: '⚡', label: 'Dashboard' },
  { id: 'log',       icon: '🍽️', label: 'Log Meal' },
  { id: 'history',   icon: '📅', label: 'History' },
  { id: 'foods',     icon: '🥦', label: 'Food Library' },
  { id: 'goals',     icon: '🎯', label: 'Goals' },
  { id: 'weekly',    icon: '📊', label: 'Weekly Report' },
  { id: 'profile',   icon: '👤', label: 'Profile' },
];

export default function Layout({ page, setPage, children }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`layout ${collapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="brand-icon">🥗</span>
          {!collapsed && <span className="brand-name">NutriTrack</span>}
          <button className="collapse-btn" onClick={() => setCollapsed(c => !c)}>
            {collapsed ? '→' : '←'}
          </button>
        </div>

        {!collapsed && (
          <div className="user-chip">
            <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.username}</div>
              <div className="user-goal">{user?.daily_calorie_goal} kcal goal</div>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button
              key={n.id}
              className={`nav-item ${page === n.id ? 'active' : ''}`}
              onClick={() => setPage(n.id)}
              title={collapsed ? n.label : ''}
            >
              <span className="nav-icon">{n.icon}</span>
              {!collapsed && <span className="nav-label">{n.label}</span>}
            </button>
          ))}
        </nav>

        <button className="logout-btn" onClick={logout} title={collapsed ? 'Logout' : ''}>
          <span>🚪</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
