import React, { useState } from 'react';

const HabitDashboard = ({ habits, onAddHabit, onEditHabit, onDeleteHabit, getStreak }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'health',
    reminderTime: ''
  });

  const categories = [
    { value: 'health', label: '🏃 Health & Fitness' },
    { value: 'learning', label: '📚 Learning' },
    { value: 'productivity', label: '💼 Productivity' },
    { value: 'mindfulness', label: '🧘 Mindfulness' },
    { value: 'social', label: '👥 Social' },
    { value: 'creative', label: '🎨 Creative' },
    { value: 'other', label: '📝 Other' }
  ];

  const openModal = (habit = null) => {
    if (habit) {
      setEditingHabit(habit);
      setFormData({
        name: habit.name,
        description: habit.description,
        category: habit.category,
        reminderTime: habit.reminderTime || ''
      });
    } else {
      setEditingHabit(null);
      setFormData({
        name: '',
        description: '',
        category: 'health',
        reminderTime: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingHabit(null);
    setFormData({
      name: '',
      description: '',
      category: 'health',
      reminderTime: ''
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingHabit) {
      onEditHabit(editingHabit.id, formData);
    } else {
      onAddHabit(formData);
    }
    closeModal();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getCategoryIcon = (category) => {
    const categoryObj = categories.find(cat => cat.value === category);
    return categoryObj ? categoryObj.label.split(' ')[0] : '📝';
  };

  return (
    <div className="card">
      <div className="modal-header">
        <h2 className="modal-title">Habit Dashboard</h2>
        <button 
          className="btn btn-primary"
          onClick={() => openModal()}
        >
          ➕ Add New Habit
        </button>
      </div>

      {habits.length === 0 ? (
        <div className="empty-state">
          <h3>No habits yet!</h3>
          <p>Start building better habits by adding your first one.</p>
        </div>
      ) : (
        <div className="habits-grid">
          {habits.map(habit => {
            const streak = getStreak(habit.id);
            return (
              <div key={habit.id} className="habit-card">
                <div className="habit-header">
                  <div className="habit-info">
                    <h3>
                      {getCategoryIcon(habit.category)} {habit.name}
                    </h3>
                    <p className="habit-category">{habit.description}</p>
                    {habit.reminderTime && (
                      <p className="reminder-time">⏰ {habit.reminderTime}</p>
                    )}
                  </div>
                  <div className="habit-actions">
                    <button 
                      className="btn btn-secondary"
                      onClick={() => openModal(habit)}
                      aria-label={`Edit ${habit.name}`}
                    >
                      ✏️
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete this habit?')) {
                          onDeleteHabit(habit.id);
                        }
                      }}
                      aria-label={`Delete ${habit.name}`}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                {streak > 0 && (
                  <div className="habit-streak">
                    <span className="streak-number">{streak}</span>
                    <span className="streak-label">day{streak !== 1 ? 's' : ''} streak 🔥</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingHabit ? 'Edit Habit' : 'Add New Habit'}
              </h3>
              <button className="modal-close" onClick={closeModal}>
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Habit Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="e.g., Morning Exercise"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="form-textarea"
                  placeholder="Describe your habit..."
                  rows="3"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="form-select"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Reminder Time (Optional)</label>
                <input
                  type="time"
                  name="reminderTime"
                  value={formData.reminderTime}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
              
              <div className="habit-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingHabit ? 'Update Habit' : 'Add Habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HabitDashboard;