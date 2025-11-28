import React, { useState } from 'react';
import './MealSelector.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

function MealSelector({ meals, onSelect, onCancel, selectedMealId }) {
  const [selectedId, setSelectedId] = useState(selectedMealId);

  const handleSelect = (mealId) => {
    setSelectedId(mealId);
    onSelect(mealId);
  };

  return (
    <div className="meal-selector-container">
      <div className="meal-selector-header">
        <h3>Select a Meal</h3>
        <button onClick={onCancel} className="btn btn-secondary btn-small">
          Cancel
        </button>
      </div>
      {meals.length === 0 ? (
        <div className="empty-state">
          <p>No meals available for this meal type</p>
        </div>
      ) : (
        <div className="meal-selector">
          {meals.map(meal => (
            <div
              key={meal.id}
              className={`meal-selector-item ${selectedId === meal.id ? 'selected' : ''}`}
              onClick={() => handleSelect(meal.id)}
            >
              {meal.picture_path ? (
                <img
                  src={`${API_BASE_URL.replace('/api', '')}${meal.picture_path}`}
                  alt={meal.name}
                  style={{
                    width: '100%',
                    height: '120px',
                    objectFit: 'cover',
                    borderRadius: '4px',
                    marginBottom: '0.5rem'
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '120px',
                    backgroundColor: '#ecf0f1',
                    borderRadius: '4px',
                    marginBottom: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#95a5a6',
                    fontSize: '0.75rem'
                  }}
                >
                  No Image
                </div>
              )}
              <div style={{ fontWeight: '500' }}>{meal.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MealSelector;







