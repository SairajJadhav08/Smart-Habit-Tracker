import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, subDays, subWeeks, subMonths } from 'date-fns';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const ProgressCharts = ({ habits, completions }) => {
  const [chartType, setChartType] = useState('weekly');
  const [selectedHabit, setSelectedHabit] = useState('all');

  // Helper function to check if habit was completed on a specific date
  const isHabitCompleted = (habitId, date) => {
    const dateStr = date.toISOString().split('T')[0];
    return completions[dateStr]?.[habitId] || false;
  };

  // Get completion rate for a habit over a date range
  const getCompletionRate = (habitId, startDate, endDate) => {
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const completedDays = days.filter(day => isHabitCompleted(habitId, day)).length;
    return days.length > 0 ? (completedDays / days.length) * 100 : 0;
  };

  // Weekly progress data
  const weeklyData = useMemo(() => {
    const weeks = [];
    const labels = [];
    
    for (let i = 6; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      weeks.push({ start: weekStart, end: weekEnd });
      labels.push(format(weekStart, 'MMM d'));
    }

    const datasets = [];
    
    if (selectedHabit === 'all') {
      // Show all habits
      const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16'];
      habits.forEach((habit, index) => {
        const data = weeks.map(week => 
          getCompletionRate(habit.id, week.start, week.end)
        );
        datasets.push({
          label: habit.name,
          data,
          backgroundColor: colors[index % colors.length],
          borderColor: colors[index % colors.length],
          borderWidth: 2,
        });
      });
    } else {
      // Show selected habit
      const habit = habits.find(h => h.id === selectedHabit);
      if (habit) {
        const data = weeks.map(week => 
          getCompletionRate(habit.id, week.start, week.end)
        );
        datasets.push({
          label: habit.name,
          data,
          backgroundColor: '#4F46E5',
          borderColor: '#4F46E5',
          borderWidth: 2,
        });
      }
    }

    return { labels, datasets };
  }, [habits, completions, selectedHabit]);

  // Monthly progress data
  const monthlyData = useMemo(() => {
    const months = [];
    const labels = [];
    
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(new Date(), i));
      const monthEnd = endOfMonth(monthStart);
      months.push({ start: monthStart, end: monthEnd });
      labels.push(format(monthStart, 'MMM yyyy'));
    }

    const datasets = [];
    
    if (selectedHabit === 'all') {
      const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16'];
      habits.forEach((habit, index) => {
        const data = months.map(month => 
          getCompletionRate(habit.id, month.start, month.end)
        );
        datasets.push({
          label: habit.name,
          data,
          backgroundColor: colors[index % colors.length],
          borderColor: colors[index % colors.length],
          borderWidth: 2,
        });
      });
    } else {
      const habit = habits.find(h => h.id === selectedHabit);
      if (habit) {
        const data = months.map(month => 
          getCompletionRate(habit.id, month.start, month.end)
        );
        datasets.push({
          label: habit.name,
          data,
          backgroundColor: '#4F46E5',
          borderColor: '#4F46E5',
          borderWidth: 2,
        });
      }
    }

    return { labels, datasets };
  }, [habits, completions, selectedHabit]);

  // Overall completion stats
  const overallStats = useMemo(() => {
    const last30Days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date()
    });

    const habitStats = habits.map(habit => {
      const completedDays = last30Days.filter(day => isHabitCompleted(habit.id, day)).length;
      const completionRate = (completedDays / 30) * 100;
      return {
        name: habit.name,
        completedDays,
        completionRate: Math.round(completionRate)
      };
    });

    return habitStats;
  }, [habits, completions]);

  // Doughnut chart data for overall completion
  const doughnutData = useMemo(() => {
    const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16'];
    
    return {
      labels: overallStats.map(stat => stat.name),
      datasets: [{
        data: overallStats.map(stat => stat.completionRate),
        backgroundColor: colors.slice(0, overallStats.length),
        borderColor: colors.slice(0, overallStats.length),
        borderWidth: 2,
      }]
    };
  }, [overallStats]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index'
    },
    plugins: {
      legend: {
        position: window.innerWidth <= 768 ? 'bottom' : 'top',
        labels: {
          usePointStyle: true,
          padding: window.innerWidth <= 768 ? 10 : 20,
          font: {
            size: window.innerWidth <= 768 ? 11 : 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        titleFont: {
          size: window.innerWidth <= 768 ? 12 : 14
        },
        bodyFont: {
          size: window.innerWidth <= 768 ? 11 : 12
        },
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${Math.round(context.parsed.y)}%`;
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: window.innerWidth <= 768 ? 10 : 11
          },
          maxRotation: window.innerWidth <= 768 ? 45 : 0,
          minRotation: window.innerWidth <= 768 ? 45 : 0
        },
        grid: {
          display: window.innerWidth > 768
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          font: {
            size: window.innerWidth <= 768 ? 10 : 11
          },
          callback: function(value) {
            return value + '%';
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      }
    },
    elements: {
      point: {
        radius: window.innerWidth <= 768 ? 3 : 4,
        hoverRadius: window.innerWidth <= 768 ? 5 : 6
      },
      line: {
        borderWidth: window.innerWidth <= 768 ? 2 : 3
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: true
    },
    plugins: {
      legend: {
        position: window.innerWidth <= 768 ? 'bottom' : 'right',
        labels: {
          usePointStyle: true,
          padding: window.innerWidth <= 768 ? 10 : 20,
          font: {
            size: window.innerWidth <= 768 ? 11 : 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        titleFont: {
          size: window.innerWidth <= 768 ? 12 : 14
        },
        bodyFont: {
          size: window.innerWidth <= 768 ? 11 : 12
        },
        callbacks: {
          label: function(context) {
            return `${context.label}: ${context.parsed}%`;
          }
        }
      }
    },
    elements: {
      arc: {
        borderWidth: window.innerWidth <= 768 ? 1 : 2,
        hoverBorderWidth: window.innerWidth <= 768 ? 2 : 3
      }
    }
  };

  if (habits.length === 0) {
    return (
      <div className="card">
        <h2>📊 Progress Charts</h2>
        <div className="empty-state">
          <h3>No data to display</h3>
          <p>Add some habits and start tracking to see your progress charts.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="modal-header">
        <h2 className="modal-title">📊 Progress Charts</h2>
        <div className="chart-controls">
          <select 
            value={selectedHabit} 
            onChange={(e) => setSelectedHabit(e.target.value)}
            className="form-select"
          >
            <option value="all">All Habits</option>
            {habits.map(habit => (
              <option key={habit.id} value={habit.id}>{habit.name}</option>
            ))}
          </select>
          
          <div className="chart-type-buttons">
            <button 
              className={`btn ${chartType === 'weekly' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setChartType('weekly')}
            >
              Weekly
            </button>
            <button 
              className={`btn ${chartType === 'monthly' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setChartType('monthly')}
            >
              Monthly
            </button>
            <button 
              className={`btn ${chartType === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setChartType('overview')}
            >
              Overview
            </button>
          </div>
        </div>
      </div>

      <div className="charts-container">
        {chartType === 'weekly' && (
          <div className="chart-section">
            <h3>📈 Weekly Progress (Last 7 weeks)</h3>
            <div className="chart-container">
              <Bar data={weeklyData} options={chartOptions} />
            </div>
          </div>
        )}

        {chartType === 'monthly' && (
          <div className="chart-section">
            <h3>📊 Monthly Progress (Last 6 months)</h3>
            <div className="chart-container">
              <Line data={monthlyData} options={chartOptions} />
            </div>
          </div>
        )}

        {chartType === 'overview' && (
          <div className="overview-section">
            <div className="grid grid-2">
              <div className="chart-section">
                <h3>🎯 Completion Rates (Last 30 days)</h3>
                <div className="chart-container">
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                </div>
              </div>
              
              <div className="stats-section">
                <h3>📈 Habit Statistics</h3>
                <div className="stats-grid">
                  {overallStats.map((stat, index) => (
                    <div key={index} className="stat-item">
                      <div className="stat-name">{stat.name}</div>
                      <div className="stat-value">
                        <span className="completion-rate">{stat.completionRate}%</span>
                        <span className="completed-days">{stat.completedDays}/30 days</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .chart-controls {
          display: flex;
          gap: var(--spacing-sm);
          margin-bottom: var(--spacing-lg);
          flex-wrap: wrap;
          align-items: center;
        }
        
        .chart-type-buttons {
          display: flex;
          gap: var(--spacing-xs);
        }
        
        .charts-container {
          margin-top: var(--spacing-lg);
        }
        
        .chart-section {
          margin-bottom: var(--spacing-xl);
        }
        
        .chart-section h3 {
          margin-bottom: var(--spacing-md);
          color: var(--text-primary);
          font-size: var(--font-size-lg);
          font-weight: 600;
        }
        
        .chart-container {
          position: relative;
          height: 400px;
          background-color: var(--card-bg);
          border-radius: var(--border-radius);
          padding: var(--spacing-md);
          overflow-x: auto;
        }
        
        .overview-section {
          margin-top: var(--spacing-md);
        }
        
        .stats-section {
          padding: var(--spacing-md);
        }
        
        .stats-section h3 {
          margin-bottom: var(--spacing-md);
          color: var(--text-primary);
          font-size: var(--font-size-lg);
          font-weight: 600;
        }
        
        .stats-grid {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);
        }
        
        .stat-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--spacing-md);
          background-color: var(--bg-tertiary);
          border-radius: var(--border-radius);
          border: 1px solid var(--border-color);
          transition: transform 0.2s ease;
        }
        
        .stat-item:hover {
          transform: translateY(-2px);
        }
        
        .stat-name {
          font-weight: 500;
          color: var(--text-primary);
          font-size: var(--font-size-base);
        }
        
        .stat-value {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: var(--spacing-xs);
        }
        
        .completion-rate {
          font-size: var(--font-size-xl);
          font-weight: 700;
          color: var(--primary-color);
        }
        
        .completed-days {
          font-size: var(--font-size-sm);
          color: var(--text-secondary);
        }
        
        .form-select {
          min-width: 200px;
          padding: var(--spacing-sm);
          font-size: var(--font-size-base);
        }
        
        @media (max-width: 768px) {
          .chart-controls {
            flex-direction: column;
            align-items: stretch;
            gap: var(--spacing-md);
          }
          
          .chart-type-buttons {
            justify-content: center;
            flex-wrap: wrap;
          }
          
          .chart-type-buttons .btn {
            flex: 1;
            min-width: 80px;
            padding: var(--spacing-sm) var(--spacing-md);
            font-size: var(--font-size-sm);
            touch-action: manipulation;
          }
          
          .chart-container {
            height: 300px;
            padding: var(--spacing-sm);
          }
          
          .chart-section h3 {
            font-size: var(--font-size-base);
            margin-bottom: var(--spacing-sm);
          }
          
          .stats-section h3 {
            font-size: var(--font-size-base);
            margin-bottom: var(--spacing-sm);
          }
          
          .grid-2 {
            grid-template-columns: 1fr;
            gap: var(--spacing-md);
          }
          
          .stat-item {
            padding: var(--spacing-sm);
            flex-direction: column;
            align-items: flex-start;
            gap: var(--spacing-xs);
          }
          
          .stat-value {
            align-items: flex-start;
            width: 100%;
          }
          
          .completion-rate {
            font-size: var(--font-size-lg);
          }
          
          .stat-name {
            font-size: var(--font-size-sm);
          }
          
          .form-select {
            min-width: 100%;
            padding: var(--spacing-md);
            font-size: var(--font-size-base);
          }
        }
        
        @media (max-width: 480px) {
          .chart-type-buttons {
            flex-direction: column;
          }
          
          .chart-type-buttons .btn {
            width: 100%;
            margin-bottom: var(--spacing-xs);
          }
          
          .chart-container {
            height: 250px;
          }
          
          .stats-grid {
            gap: var(--spacing-sm);
          }
        }
        
        @media (hover: none) {
          .stat-item:hover {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
};

export default ProgressCharts;