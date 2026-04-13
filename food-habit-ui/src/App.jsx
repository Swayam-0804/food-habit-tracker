import { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import LogMeal from './pages/LogMeal.jsx';
import History from './pages/History.jsx';
import FoodLibrary from './pages/FoodLibrary.jsx';
import Goals from './pages/Goals.jsx';
import WeeklySummary from './pages/WeeklySummary.jsx';
import Profile from './pages/Profile.jsx';

function AppContent() {
  const { user } = useAuth();
  const [page, setPage] = useState('dashboard');

  if (!user) return <AuthPage />;

  const pages = {
    dashboard: <Dashboard setPage={setPage} />,
    log:       <LogMeal />,
    history:   <History />,
    foods:     <FoodLibrary />,
    goals:     <Goals />,
    weekly:    <WeeklySummary />,
    profile:   <Profile />,
  };

  return (
    <Layout page={page} setPage={setPage}>
      {pages[page] || pages.dashboard}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
