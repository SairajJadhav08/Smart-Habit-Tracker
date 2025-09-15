import React, { useState } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';

const DailyCheckins = ({ habits, completions, onToggleCompletion, getStreak }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const isHabitCompleted = (habitId, date) => {
    const dateStr = date.toISOString().split('T')[0];
    return completions[dateStr]?.[habitId] || false;
  };

  const getWeekDays = (date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 }); // Start week on Monday
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const weekDays = getWeekDays(selectedDate);
  const today = new Date();

  const navigateWeek = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction * 7));
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const getCategoryIcon = (category) => {
    const icons = {
      health: '🏃',
      learning: '📚',
      productivity: '💼',
      mindfulness: '🧘',
      social: '👥',
      creative: '🎨',
      other: '📝'
    };
    return icons[category] || '📝';
  };

  return (
    <div className="card">
      <div className="modal-header">
        <h2 className="modal-title">Daily Check-ins</h2>
        <div className="week-navigation">
          <button className="btn btn-secondary" onClick={() => navigateWeek(-1)}>
            ← Previous Week
          </button>
          <button className="btn btn-primary" onClick={goToToday}>
            Today
          </button>
          <button className="btn btn-secondary" onClick={() => navigateWeek(1)}>
            Next Week →
          </button>
        </div>
      </div>

      {habits.length === 0 ? (
        <div className="empty-state">
          <h3>No habits to check in!</h3>
          <p>Add some habits first to start tracking your progress.</p>
        </div>
      ) : (
        <div className="checkins-container">
          {/* Week header */}
          <div className="week-header">
            {weekDays.map(day => (
              <div 
                key={day.toISOString()} 
                className={`day-header ${
                  isSameDay(day, today) ? 'today' : ''
                } ${
                  isSameDay(day, selectedDate) ? 'selected' : ''
                }`}
                onClick={() => setSelectedDate(day)}
              >
                <div className="day-name">{format(day, 'EEE')}</div>
                <div className="day-number">{format(day, 'd')}</div>
              </div>
            ))}
          </div>

          {/* Habits grid */}
          <div className="habits-grid">
            {habits.map(habit => {
              const streak = getStreak(habit.id);
              return (
                <div key={habit.id} className="habit-row">
                  <div className="habit-info">
                    <div className="habit-name">
                      {getCategoryIcon(habit.category)} {habit.name}
                    </div>
                    {streak > 0 && (
                      <div className="streak">
                        🔥 {streak}
                      </div>
                    )}
                  </div>
                  
                  <div className="habit-checks">
                    {weekDays.map(day => {
                      const isCompleted = isHabitCompleted(habit.id, day);
                      const isToday = isSameDay(day, today);
                      const isFuture = day > today;
                      
                      return (
                        <button
                          key={day.toISOString()}
                          className={`check-button ${
                            isCompleted ? 'completed' : ''
                          } ${
                            isToday ? 'today' : ''
                          } ${
                            isFuture ? 'future' : ''
                          }`}
                          onClick={() => !isFuture && onToggleCompletion(habit.id, day)}
                          disabled={isFuture}
                          title={`${habit.name} - ${format(day, 'MMM d')}`}
                        >
                          {isCompleted ? '✓' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected day details */}
          <div className="selected-day-details">
            <h3>📅 {format(selectedDate, 'EEEE, MMMM d, yyyy')}</h3>
            <div className="day-habits">
              {habits.map(habit => {
                const isCompleted = isHabitCompleted(habit.id, selectedDate);
                const isFuture = selectedDate > today;
                
                return (
                  <div 
                    key={habit.id} 
                    className={`checkin-item ${isCompleted ? 'completed' : ''}`}
                  >
                    <div className="habit-info">
                      <h4>{getCategoryIcon(habit.category)} {habit.name}</h4>
                      <p>{habit.description}</p>
                    </div>
                    
                    <button
                      className={`check-button large ${isCompleted ? 'completed' : ''}`}
                      onClick={() => !isFuture && onToggleCompletion(habit.id, selectedDate)}
                      disabled={isFuture}
                    >
                      {isCompleted ? '✓' : ''}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .week-navigation {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }
        
        @media (max-width: 768px) {
          .week-navigation {
            flex-direction: column;
            gap: 0.75rem;
            text-align: center;
          }
        }
        
        .checkins-container {
          margin-top: 1rem;
        }
        
        .week-header {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.5rem;
          margin-bottom: 1rem;
          padding: 1rem 0;
          border-bottom: 1px solid var(--border-color);
        }
        
        .day-header {
          text-align: center;
          padding: 0.5rem;
          border-radius: var(--border-radius);
          cursor: pointer;
          transition: var(--transition);
        }
        
        .day-header:hover {
          background-color: var(--bg-tertiary);
        }
        
        .day-header.today {
          background-color: var(--primary-color);
          color: white;
        }
        
        .day-header.selected {
          background-color: var(--primary-hover);
          color: white;
        }
        
        .day-name {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        
        .day-number {
          font-size: 1.25rem;
          font-weight: 700;
          margin-top: 0.25rem;
        }
        
        .habits-grid {
          margin-bottom: 2rem;
        }
        
        .habit-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          border-bottom: 1px solid var(--border-color);
        }
        
        .habit-row:last-child {
          border-bottom: none;
        }
        
        .habit-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
        }
        
        .habit-name {
          font-weight: 500;
          color: var(--text-primary);
        }
        
        .habit-checks {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.5rem;
        }
        
        .check-button {
          width: 2rem;
          height: 2rem;
          border: 2px solid var(--border-color);
          border-radius: 50%;
          background: var(--input-bg);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
          font-size: 0.875rem;
          min-height: 44px;
          min-width: 44px;
        }
        
        @media (max-width: 768px) {
          .check-button {
            width: 2.5rem;
            height: 2.5rem;
            min-height: 48px;
            min-width: 48px;
            font-size: 1rem;
          }
        }
        
        .check-button:hover:not(:disabled) {
          border-color: var(--success-color);
          transform: scale(1.1);
        }
        
        .check-button.completed {
          background-color: var(--success-color);
          border-color: var(--success-color);
          color: white;
        }
        
        .check-button.today {
          border-color: var(--primary-color);
          border-width: 3px;
        }
        
        .check-button.future {
          opacity: 0.3;
          cursor: not-allowed;
        }
        
        .check-button.large {
          width: 3rem;
          height: 3rem;
          font-size: 1.25rem;
        }
        
        .selected-day-details {
          border-top: 1px solid var(--border-color);
          padding-top: 1.5rem;
        }
        
        .selected-day-details h3 {
          margin-bottom: 1rem;
          color: var(--text-primary);
        }
        
        .day-habits {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        
        @media (max-width: 768px) {
          .habit-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
            padding: 0.75rem;
          }
          
          .habit-checks {
            width: 100%;
            justify-self: stretch;
            gap: 0.75rem;
          }
          
          .week-header {
            gap: 0.25rem;
            padding: 0.75rem 0;
          }
          
          .day-header {
            padding: 0.75rem 0.25rem;
            min-height: 48px;
          }
          
          .day-name {
            font-size: 0.625rem;
          }
          
          .day-number {
            font-size: 1rem;
          }
          
          .selected-day-details {
            padding-top: 1rem;
          }
          
          .checkin-item {
            padding: 1rem;
            border-radius: var(--border-radius);
            background: var(--bg-secondary);
            margin-bottom: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default DailyCheckins;