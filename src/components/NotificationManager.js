import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';

const NotificationManager = ({ habits }) => {
  const [notificationPermission, setNotificationPermission] = useState(Notification.permission);
  const [notifications, setNotifications] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    // Load notification settings from localStorage
    const savedSettings = localStorage.getItem('notificationsEnabled');
    if (savedSettings) {
      setNotificationsEnabled(JSON.parse(savedSettings));
    }
  }, []);

  useEffect(() => {
    // Save notification settings to localStorage
    localStorage.setItem('notificationsEnabled', JSON.stringify(notificationsEnabled));
  }, [notificationsEnabled]);

  useEffect(() => {
    if (!notificationsEnabled) return;

    const checkReminders = () => {
      const now = new Date();
      const currentTime = format(now, 'HH:mm');
      
      habits.forEach(habit => {
        if (habit.reminderTime && habit.reminderTime === currentTime) {
          sendNotification(habit);
        }
      });
    };

    // Check for reminders every minute
    const interval = setInterval(checkReminders, 60000);
    
    return () => clearInterval(interval);
  }, [habits, notificationsEnabled]);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        setNotificationsEnabled(true);
        showInAppNotification('Notifications enabled! You\'ll receive reminders for your habits.', 'success');
      } else {
        showInAppNotification('Notification permission denied. You can enable it in your browser settings.', 'error');
      }
    } else {
      showInAppNotification('Your browser doesn\'t support notifications.', 'error');
    }
  };

  const sendNotification = (habit) => {
    if (notificationPermission === 'granted' && notificationsEnabled) {
      const notification = new Notification(`Time for ${habit.name}!`, {
        body: habit.description || 'Don\'t forget to complete your habit today.',
        icon: '/favicon.svg',
        badge: '/favicon.svg',
        tag: `habit-${habit.id}`,
        requireInteraction: false,
        silent: false
      });

      // Auto-close notification after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);

      // Show in-app notification as well
      showInAppNotification(`Reminder: ${habit.name}`, 'info');
    }
  };

  const showInAppNotification = (message, type = 'info') => {
    const id = Date.now().toString();
    const newNotification = {
      id,
      message,
      type,
      timestamp: new Date()
    };
    
    setNotifications(prev => [...prev, newNotification]);
    
    // Auto-remove notification after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const toggleNotifications = () => {
    if (!notificationsEnabled && notificationPermission !== 'granted') {
      requestNotificationPermission();
    } else {
      setNotificationsEnabled(!notificationsEnabled);
      showInAppNotification(
        notificationsEnabled ? 'Notifications disabled' : 'Notifications enabled',
        'info'
      );
    }
  };

  const testNotification = () => {
    if (notificationPermission === 'granted') {
      const testHabit = {
        id: 'test',
        name: 'Test Habit',
        description: 'This is a test notification to make sure everything works!'
      };
      sendNotification(testHabit);
    } else {
      showInAppNotification('Please enable notifications first!', 'error');
    }
  };

  const getNotificationStatus = () => {
    if (notificationPermission === 'denied') {
      return {
        status: 'blocked',
        message: 'Notifications are blocked. Please enable them in your browser settings.',
        color: 'var(--danger-color)'
      };
    } else if (notificationPermission === 'granted' && notificationsEnabled) {
      return {
        status: 'enabled',
        message: 'Notifications are enabled and working.',
        color: 'var(--success-color)'
      };
    } else {
      return {
        status: 'disabled',
        message: 'Notifications are disabled.',
        color: 'var(--warning-color)'
      };
    }
  };

  const statusInfo = getNotificationStatus();

  return (
    <>
      {/* In-app notifications */}
      <div className="notifications-container">
        {notifications.map(notification => (
          <div 
            key={notification.id} 
            className={`notification ${notification.type}`}
            onClick={() => removeNotification(notification.id)}
          >
            <div className="notification-content">
              <div className="notification-message">{notification.message}</div>
              <div className="notification-time">
                {format(notification.timestamp, 'HH:mm')}
              </div>
            </div>
            <button 
              className="notification-close"
              onClick={(e) => {
                e.stopPropagation();
                removeNotification(notification.id);
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Notification settings panel */}
      <div className="notification-settings">
        <div className="setting-item">
          <div className="setting-info">
            <h4>🔔 Habit Reminders</h4>
            <p style={{ color: statusInfo.color }}>{statusInfo.message}</p>
          </div>
          <div className="setting-controls">
            <button 
              className={`btn ${notificationsEnabled ? 'btn-success' : 'btn-secondary'}`}
              onClick={toggleNotifications}
            >
              {notificationsEnabled ? '🔔 Enabled' : '🔕 Disabled'}
            </button>
            {notificationPermission === 'granted' && (
              <button 
                className="btn btn-primary"
                onClick={testNotification}
              >
                🧪 Test
              </button>
            )}
          </div>
        </div>

        {habits.filter(h => h.reminderTime).length > 0 && (
          <div className="active-reminders">
            <h5>📅 Active Reminders</h5>
            <div className="reminders-list">
              {habits
                .filter(habit => habit.reminderTime)
                .map(habit => (
                  <div key={habit.id} className="reminder-item">
                    <span className="reminder-habit">{habit.name}</span>
                    <span className="reminder-time">⏰ {habit.reminderTime}</span>
                  </div>
                ))
              }
            </div>
          </div>
        )}
      </div>

      <style>{`
        .notifications-container {
          position: fixed;
          top: var(--spacing-lg, 1rem);
          right: var(--spacing-lg, 1rem);
          z-index: 1001;
          display: flex;
          flex-direction: column;
          gap: var(--spacing-sm, 0.5rem);
          max-width: 350px;
          width: calc(100vw - 2rem);
        }
        
        .notification {
          background-color: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: var(--border-radius);
          padding: var(--spacing-md, 1rem);
          box-shadow: var(--shadow);
          cursor: pointer;
          transition: var(--transition);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          animation: slideIn 0.3s ease-out;
          gap: var(--spacing-sm, 0.5rem);
        }
        
        .notification:hover {
          transform: translateX(-4px);
        }
        
        .notification.success {
          border-left: 4px solid var(--success-color);
        }
        
        .notification.error {
          border-left: 4px solid var(--danger-color);
        }
        
        .notification.info {
          border-left: 4px solid var(--primary-color);
        }
        
        .notification-content {
          flex: 1;
          min-width: 0;
        }
        
        .notification-message {
          font-weight: 500;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
          word-wrap: break-word;
          font-size: var(--font-size-sm, 0.875rem);
        }
        
        .notification-time {
          font-size: var(--font-size-xs, 0.75rem);
          color: var(--text-secondary);
        }
        
        .notification-close {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: var(--spacing-xs, 0.25rem);
          min-width: var(--touch-target, 44px);
          min-height: var(--touch-target, 44px);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: var(--transition);
          flex-shrink: 0;
          touch-action: manipulation;
        }
        
        .notification-close:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }
        
        .notification-settings {
          margin-bottom: var(--spacing-lg, 1rem);
        }
        
        .setting-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--spacing-md, 1rem);
          background-color: var(--bg-secondary);
          border-radius: var(--border-radius);
          border: 1px solid var(--border-color);
          margin-bottom: var(--spacing-lg, 1rem);
          gap: var(--spacing-md, 1rem);
        }
        
        .setting-info {
          flex: 1;
          min-width: 0;
        }
        
        .setting-info h4 {
          margin: 0 0 0.25rem 0;
          color: var(--text-primary);
          font-size: var(--font-size-base, 1rem);
          word-wrap: break-word;
        }
        
        .setting-info p {
          margin: 0;
          font-size: var(--font-size-sm, 0.875rem);
          word-wrap: break-word;
        }
        
        .setting-controls {
          display: flex;
          gap: var(--spacing-sm, 0.5rem);
          flex-shrink: 0;
        }
        
        .active-reminders {
          margin-top: var(--spacing-lg, 1rem);
        }
        
        .active-reminders h5 {
          margin: 0 0 0.75rem 0;
          color: var(--text-primary);
          font-size: var(--font-size-base, 1rem);
        }
        
        .reminders-list {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-sm, 0.5rem);
        }
        
        .reminder-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--spacing-md, 0.75rem);
          background-color: var(--card-bg);
          border-radius: var(--border-radius);
          border: 1px solid var(--border-color);
          gap: var(--spacing-sm, 0.5rem);
        }
        
        .reminder-habit {
          font-weight: 500;
          color: var(--text-primary);
          font-size: var(--font-size-sm, 0.875rem);
          word-wrap: break-word;
          flex: 1;
          min-width: 0;
        }
        
        .reminder-time {
          font-size: var(--font-size-xs, 0.75rem);
          color: var(--text-secondary);
          flex-shrink: 0;
        }
        
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @media (max-width: 768px) {
          .notifications-container {
            left: var(--spacing-md, 0.75rem);
            right: var(--spacing-md, 0.75rem);
            top: var(--spacing-md, 0.75rem);
            max-width: none;
            width: calc(100vw - 1.5rem);
          }
          
          .notification {
            padding: var(--spacing-sm, 0.75rem);
          }
          
          .notification-message {
            font-size: var(--font-size-xs, 0.75rem);
          }
          
          .notification-close {
            min-width: 36px;
            min-height: 36px;
          }
          
          .setting-item {
            flex-direction: column;
            align-items: flex-start;
            gap: var(--spacing-md, 1rem);
            padding: var(--spacing-sm, 0.75rem);
          }
          
          .setting-info h4 {
            font-size: var(--font-size-sm, 0.875rem);
          }
          
          .setting-info p {
            font-size: var(--font-size-xs, 0.75rem);
          }
          
          .setting-controls {
            width: 100%;
            justify-content: flex-end;
          }
          
          .reminder-item {
            flex-direction: column;
            align-items: flex-start;
            padding: var(--spacing-sm, 0.75rem);
          }
          
          .reminder-habit {
            font-size: var(--font-size-xs, 0.75rem);
          }
          
          .reminder-time {
            font-size: var(--font-size-xs, 0.75rem);
            align-self: flex-end;
          }
          
          .active-reminders h5 {
            font-size: var(--font-size-sm, 0.875rem);
          }
          
          @keyframes slideIn {
            from {
              transform: translateY(-100%);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        }
        
        @media (max-width: 480px) {
          .notifications-container {
            left: var(--spacing-sm, 0.5rem);
            right: var(--spacing-sm, 0.5rem);
            top: var(--spacing-sm, 0.5rem);
            width: calc(100vw - 1rem);
          }
          
          .notification {
            padding: var(--spacing-xs, 0.5rem);
          }
          
          .setting-item {
            padding: var(--spacing-xs, 0.5rem);
          }
          
          .reminder-item {
            padding: var(--spacing-xs, 0.5rem);
          }
        }
      `}</style>
    </>
  );
};

export default NotificationManager;