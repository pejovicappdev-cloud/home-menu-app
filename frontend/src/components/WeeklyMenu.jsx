import React, { useState, useEffect } from 'react';
import MealSelector from './MealSelector';
import './WeeklyMenu.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

function WeeklyMenu() {
  const [currentMenu, setCurrentMenu] = useState(null);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  useEffect(() => {
    fetchMeals();
    fetchCurrentMenu();
  }, []);

  const fetchMeals = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/meals`);
      if (!response.ok) throw new Error('Failed to fetch meals');
      const data = await response.json();
      setMeals(data);
    } catch (err) {
      console.error('Error fetching meals:', err);
    }
  };

  const fetchCurrentMenu = async () => {
    try {
      setLoading(true);
      // Get Monday of current week
      const today = new Date();
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(today.setDate(diff));
      const weekStart = monday.toISOString().split('T')[0];

      const response = await fetch(`${API_BASE_URL}/menus/week/${weekStart}`);
      if (response.status === 404) {
        setCurrentMenu(null);
      } else if (!response.ok) {
        throw new Error('Failed to fetch menu');
      } else {
        const data = await response.json();
        setCurrentMenu(data);
      }
      setError(null);
    } catch (err) {
      if (err.message !== 'Failed to fetch menu') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateMenu = async () => {
    try {
      setGenerating(true);
      const response = await fetch(`${API_BASE_URL}/menus/generate`, {
        method: 'POST'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate menu');
      }

      const newMenu = await response.json();
      setCurrentMenu(newMenu);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateMenu = async (updatedMenuData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/menus/${currentMenu.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          menu_data: updatedMenuData
        })
      });

      if (!response.ok) throw new Error('Failed to update menu');
      const updatedMenu = await response.json();
      setCurrentMenu(updatedMenu);
      setEditingSlot(null);
    } catch (err) {
      alert('Error updating menu: ' + err.message);
    }
  };

  const handleSlotClick = (day, mealType) => {
    setEditingSlot({ day, mealType });
  };

  const handleMealSelect = (mealId) => {
    if (!editingSlot || !currentMenu) return;

    const updatedMenuData = { ...currentMenu.menu_data };
    updatedMenuData[editingSlot.day][editingSlot.mealType] = mealId;

    handleUpdateMenu(updatedMenuData);
  };

  const handleClearSlot = (day, mealType) => {
    if (!currentMenu) return;

    const updatedMenuData = { ...currentMenu.menu_data };
    updatedMenuData[day][mealType] = null;

    handleUpdateMenu(updatedMenuData);
  };

  const getMealById = (mealId) => {
    return meals.find(m => m.id === mealId);
  };

  const formatWeekDate = () => {
    if (!currentMenu) return '';
    const date = new Date(currentMenu.week_start_date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 6);
    return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const mealTypes = ['breakfast', 'lunch', 'dinner'];

  if (loading) {
    return <div className="loading">Loading menu...</div>;
  }

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h1>Weekly Menu</h1>
        {currentMenu && (
          <div className="menu-week-info">
            Week of {formatWeekDate()}
          </div>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      {!currentMenu ? (
        <div className="empty-state">
          <h3>No menu for this week</h3>
          <p>Generate a weekly menu from your meals</p>
          <button
            onClick={handleGenerateMenu}
            className="btn btn-primary"
            disabled={generating || meals.length === 0}
            style={{ marginTop: '1rem' }}
          >
            {generating ? 'Generating...' : 'Generate Weekly Menu'}
          </button>
          {meals.length === 0 && (
            <p style={{ marginTop: '1rem', color: '#e74c3c' }}>
              Please add some meals first!
            </p>
          )}
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <button
              onClick={handleGenerateMenu}
              className="btn btn-secondary"
              disabled={generating}
            >
              {generating ? 'Generating...' : 'Regenerate Menu'}
            </button>
          </div>

          <table className="menu-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Breakfast</th>
                <th>Lunch</th>
                <th>Dinner</th>
              </tr>
            </thead>
            <tbody>
              {days.map(day => (
                <tr key={day}>
                  <td style={{ fontWeight: '600', textTransform: 'capitalize' }}>
                    {day}
                  </td>
                  {mealTypes.map(mealType => {
                    const mealId = currentMenu.menu_data[day]?.[mealType];
                    const meal = mealId ? getMealById(mealId) : null;
                    const isEditing = editingSlot?.day === day && editingSlot?.mealType === mealType;

                    return (
                      <td key={mealType} className="menu-slot">
                        {isEditing ? (
                          <MealSelector
                            meals={meals.filter(m => m.meal_types.includes(mealType))}
                            onSelect={handleMealSelect}
                            onCancel={() => setEditingSlot(null)}
                            selectedMealId={mealId}
                          />
                        ) : (
                          <div className="menu-slot-content">
                            {meal ? (
                              <>
                                {meal.picture_path ? (
                                  <img
                                    src={`${API_BASE_URL.replace('/api', '')}${meal.picture_path}`}
                                    alt={meal.name}
                                    className="menu-slot-image"
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <div className="menu-slot-image-placeholder">No img</div>
                                )}
                                <span className="menu-slot-name">{meal.name}</span>
                                <div className="menu-slot-actions">
                                  <button
                                    onClick={() => handleSlotClick(day, mealType)}
                                    className="btn btn-secondary btn-small"
                                  >
                                    Change
                                  </button>
                                  <button
                                    onClick={() => handleClearSlot(day, mealType)}
                                    className="btn btn-danger btn-small"
                                  >
                                    Clear
                                  </button>
                                </div>
                              </>
                            ) : (
                              <>
                                <span className="menu-slot-empty">No meal selected</span>
                                <button
                                  onClick={() => handleSlotClick(day, mealType)}
                                  className="btn btn-primary btn-small"
                                >
                                  Select Meal
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default WeeklyMenu;







