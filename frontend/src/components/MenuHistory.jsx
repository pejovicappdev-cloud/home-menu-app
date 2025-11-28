import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './MenuHistory.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

function MenuHistory() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [meals, setMeals] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMenus();
    fetchMeals();
  }, []);

  const fetchMenus = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/menus`);
      if (!response.ok) throw new Error('Failed to fetch menus');
      const data = await response.json();
      setMenus(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

  const getMealById = (mealId) => {
    return meals.find(m => m.id === mealId);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 6);
    return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  const handleViewMenu = (menu) => {
    setSelectedMenu(menu);
  };

  const handleCloseModal = () => {
    setSelectedMenu(null);
  };

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const mealTypes = ['breakfast', 'lunch', 'dinner'];

  if (loading) {
    return <div className="loading">Loading menu history...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="history-container">
      <h1>Menu History</h1>

      {menus.length === 0 ? (
        <div className="empty-state">
          <h3>No menu history</h3>
          <p>Generated menus will appear here</p>
        </div>
      ) : (
        <div className="history-list">
          {menus.map(menu => (
            <div key={menu.id} className="history-item">
              <div className="history-item-header">
                <div className="history-item-date">
                  Week of {formatDate(menu.week_start_date)}
                </div>
                <div className="history-item-actions">
                  <button
                    onClick={() => handleViewMenu(menu)}
                    className="btn btn-primary btn-small"
                  >
                    View Details
                  </button>
                </div>
              </div>
              <div style={{ fontSize: '0.875rem', color: '#7f8c8d' }}>
                Created: {new Date(menu.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedMenu && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                Menu: Week of {formatDate(selectedMenu.week_start_date)}
              </h2>
              <button className="modal-close" onClick={handleCloseModal}>
                ×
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
                      const mealId = selectedMenu.menu_data[day]?.[mealType];
                      const meal = mealId ? getMealById(mealId) : null;

                      return (
                        <td key={mealType}>
                          {meal ? (
                            <div className="menu-slot-content">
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
                            </div>
                          ) : (
                            <span className="menu-slot-empty">No meal</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default MenuHistory;







