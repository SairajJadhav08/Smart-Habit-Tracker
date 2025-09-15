import React, { useState, useEffect, createContext, useContext } from 'react';
import './App.css';
import HabitDashboard from './components/HabitDashboard';
import DailyCheckins from './components/DailyCheckins';
import ProgressCharts from './components/ProgressCharts';
import NotificationManager from './components/NotificationManager';

// Theme Context
const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedHabits = localStorage.getItem('habits');
    const savedCompletions = localStorage.getItem('completions');
    const savedTheme = localStorage.getItem('darkMode');
    
    if (savedHabits) {
      setHabits(JSON.parse(savedHabits));
    }
    if (savedCompletions) {
      setCompletions(JSON.parse(savedCompletions));
    }
    if (savedTheme) {
      setDarkMode(JSON.parse(savedTheme));
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('completions', JSON.stringify(completions));
  }, [completions]);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.body.className = darkMode ? 'dark-theme' : 'light-theme';
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const addHabit = (habit) => {
    const newHabit = {
      id: Date.now().toString(),
      name: habit.name,
      description: habit.description,
      category: habit.category,
      reminderTime: habit.reminderTime,
      createdAt: new Date().toISOString()
    };
    setHabits([...habits, newHabit]);
  };

  const editHabit = (id, updatedHabit) => {
    setHabits(habits.map(habit => 
      habit.id === id ? { ...habit, ...updatedHabit } : habit
    ));
  };

  const deleteHabit = (id) => {
    setHabits(habits.filter(habit => habit.id !== id));
    // Also remove completions for this habit
    const newCompletions = { ...completions };
    Object.keys(newCompletions).forEach(date => {
      if (newCompletions[date][id]) {
        delete newCompletions[date][id];
        if (Object.keys(newCompletions[date]).length === 0) {
          delete newCompletions[date];
        }
      }
    });
    setCompletions(newCompletions);
  };

  const toggleHabitCompletion = (habitId, date) => {
    const dateStr = date.toISOString().split('T')[0];
    setCompletions(prev => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        [habitId]: !prev[dateStr]?.[habitId]
      }
    }));
  };

  const getStreak = (habitId) => {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      if (completions[dateStr]?.[habitId]) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const themeValue = {
    darkMode,
    toggleTheme
  };

  const theme = darkMode ? 'dark' : 'light';

  return (
    <ThemeContext.Provider value={themeValue}>
      <div className={`app ${darkMode ? 'dark' : 'light'}`}>
        <header className="app-header">
          <div className="header-content">
            <div className="header-brand">
              <h1>Smart Habit Tracker</h1>
              <span className="header-subtitle">Build better habits daily</span>
            </div>
            <nav className="header-nav">
              <button 
                className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
                aria-label="Dashboard"
              >
                <span className="nav-icon">📊</span>
                <span className="nav-label">Dashboard</span>
              </button>
              <button 
                className={`nav-item ${activeTab === 'checkins' ? 'active' : ''}`}
                onClick={() => setActiveTab('checkins')}
                aria-label="Daily Check-ins"
              >
                <span className="nav-icon">✅</span>
                <span className="nav-label">Check-ins</span>
              </button>
              <button 
                className={`nav-item ${activeTab === 'progress' ? 'active' : ''}`}
                onClick={() => setActiveTab('progress')}
                aria-label="Progress Charts"
              >
                <span className="nav-icon">📈</span>
                <span className="nav-label">Progress</span>
              </button>
            </nav>
            <div className="header-actions">
              <button 
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                <span className="theme-icon">{theme === 'light' ? '🌙' : '☀️'}</span>
              </button>
              <button 
                className="notifications-toggle"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Toggle notifications"
              >
                <span className="notification-icon">🔔</span>
                {notifications.length > 0 && (
                  <span className="notification-badge">{notifications.length}</span>
                )}
              </button>
            </div>
          </div>
        </header>
        
        <main className="app-main">
          <NotificationManager habits={habits} />
          
          {activeTab === 'dashboard' && (
            <section className="dashboard-section">
              <HabitDashboard 
                habits={habits}
                onAddHabit={addHabit}
                onEditHabit={editHabit}
                onDeleteHabit={deleteHabit}
                getStreak={getStreak}
              />
            </section>
          )}
          
          {activeTab === 'checkins' && (
            <section className="checkins-section">
              <DailyCheckins 
                habits={habits}
                completions={completions}
                onToggleCompletion={toggleHabitCompletion}
                getStreak={getStreak}
              />
            </section>
          )}
          
          {activeTab === 'progress' && (
            <section className="charts-section">
              <ProgressCharts 
                habits={habits}
                completions={completions}
              />
            </section>
          )}
        </main>
      </div>
    </ThemeContext.Provider>
  );
}

export default App;