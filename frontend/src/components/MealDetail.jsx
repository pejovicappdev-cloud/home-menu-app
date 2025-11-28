import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import './MealDetail.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

function MealDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMeal();
  }, [id]);

  const fetchMeal = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/meals/${id}`);
      if (!response.ok) throw new Error('Failed to fetch meal');
      const mealData = await response.json();
      setMeal(mealData);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading meal details...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error">Error: {error}</div>
        <button onClick={() => navigate('/')} className="btn btn-secondary">
          Back to Meals
        </button>
      </div>
    );
  }

  if (!meal) {
    return (
      <div className="error-container">
        <div className="error">Meal not found</div>
        <button onClick={() => navigate('/')} className="btn btn-secondary">
          Back to Meals
        </button>
      </div>
    );
  }

  return (
    <div className="meal-detail-container">
      <div className="meal-detail-header">
        <button onClick={() => navigate('/')} className="btn btn-secondary">
          ← Back to Meals
        </button>
        <Link to={`/meal/edit/${meal.id}`} className="btn btn-primary">
          Edit Meal
        </Link>
      </div>

      <div className="meal-detail-content">
        <div className="meal-detail-image-section">
          {meal.picture_path ? (
            <img
              src={`${API_BASE_URL.replace('/api', '')}${meal.picture_path}`}
              alt={meal.name}
              className="meal-detail-image"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="meal-detail-image-placeholder"
            style={{ display: meal.picture_path ? 'none' : 'flex' }}
          >
            No Image
          </div>
        </div>

        <div className="meal-detail-info">
          <h1 className="meal-detail-name">{meal.name}</h1>

          <div className="meal-detail-section">
            <div className="meal-detail-label">Meal Types</div>
            <div className="meal-types">
              {meal.meal_types && meal.meal_types.map((type, idx) => (
                <span key={idx} className={`meal-type-badge ${type}`}>
                  {type}
                </span>
              ))}
            </div>
          </div>

          {meal.meal_source && (
            <div className="meal-detail-section">
              <div className="meal-detail-label">Source</div>
              <div className="meal-detail-value">{meal.meal_source}</div>
            </div>
          )}

          {meal.links && meal.links.length > 0 && (
            <div className="meal-detail-section">
              <div className="meal-detail-label">External Links</div>
              <div className="meal-detail-links">
                {meal.links.map((link, idx) => (
                  <a
                    key={idx}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="meal-detail-link"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          )}

          {meal.recipe && typeof meal.recipe === 'object' && Object.keys(meal.recipe).length > 0 && (
            <div className="meal-detail-section meal-detail-recipe">
              <h2 className="meal-detail-recipe-title">Recipe</h2>
              
              {(meal.recipe.servings !== undefined && meal.recipe.servings !== null && meal.recipe.servings !== '') && (
                <div className="meal-detail-recipe-field">
                  <div className="meal-detail-label">Servings</div>
                  <div className="meal-detail-value">{meal.recipe.servings}</div>
                </div>
              )}

              {meal.recipe.ingredients && typeof meal.recipe.ingredients === 'string' && meal.recipe.ingredients.trim() && (
                <div className="meal-detail-recipe-field">
                  <div className="meal-detail-label">Ingredients</div>
                  <div className="meal-detail-value meal-detail-text-content">
                    {meal.recipe.ingredients.split('\n').map((line, idx, arr) => (
                      <React.Fragment key={idx}>
                        {line}
                        {idx < arr.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {meal.recipe.instructions && typeof meal.recipe.instructions === 'string' && meal.recipe.instructions.trim() && (
                <div className="meal-detail-recipe-field">
                  <div className="meal-detail-label">Instructions</div>
                  <div className="meal-detail-value meal-detail-text-content">
                    {meal.recipe.instructions.split('\n').map((line, idx, arr) => (
                      <React.Fragment key={idx}>
                        {line}
                        {idx < arr.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MealDetail;

