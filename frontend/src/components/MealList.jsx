import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './MealList.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

function MealList() {
  const navigate = useNavigate();
  const [meals, setMeals] = useState([]);
  const [allMeals, setAllMeals] = useState([]); // Store all meals for filtering
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mealTypeFilters, setMealTypeFilters] = useState({
    breakfast: false,
    lunch: false,
    dinner: false
  });
  const [viewMode, setViewMode] = useState(() => {
    // Load view preference from localStorage, default to 'grid'
    return localStorage.getItem('mealViewMode') || 'grid';
  });

  useEffect(() => {
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/meals`);
      if (!response.ok) throw new Error('Failed to fetch meals');
      const data = await response.json();
      // Sort meals alphabetically by name in ascending order
      const sortedData = data.sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        if (nameA < nameB) return -1;
        if (nameA > nameB) return 1;
        return 0;
      });
      setAllMeals(sortedData);
      setMeals(sortedData);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter meals based on search query and meal type filters
  useEffect(() => {
    let filtered = [...allMeals];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(meal =>
        meal.name.toLowerCase().includes(query)
      );
    }

    // Apply meal type filters (AND logic - meal must have ALL selected types)
    const activeFilters = Object.keys(mealTypeFilters).filter(
      type => mealTypeFilters[type]
    );

    if (activeFilters.length > 0) {
      filtered = filtered.filter(meal => {
        // Meal must have ALL active filter types
        return activeFilters.every(filterType =>
          meal.meal_types && meal.meal_types.includes(filterType)
        );
      });
    }

    setMeals(filtered);
  }, [searchQuery, mealTypeFilters, allMeals]);

  const handleMealTypeFilterToggle = (mealType) => {
    setMealTypeFilters(prev => ({
      ...prev,
      [mealType]: !prev[mealType]
    }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this meal?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/meals/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete meal');
      fetchMeals();
    } catch (err) {
      alert('Error deleting meal: ' + err.message);
    }
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem('mealViewMode', mode);
  };

  if (loading) {
    return <div className="loading">Loading meals...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="meals-container">
      <div className="meals-header">
        <h1>Meals</h1>
        <div className="meals-filters-container">
          <div className="meal-type-filters">
            <button
              className={`meal-type-filter-btn ${mealTypeFilters.breakfast ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterToggle('breakfast')}
              title="Filter by breakfast"
            >
              Breakfast
            </button>
            <button
              className={`meal-type-filter-btn ${mealTypeFilters.lunch ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterToggle('lunch')}
              title="Filter by lunch"
            >
              Lunch
            </button>
            <button
              className={`meal-type-filter-btn ${mealTypeFilters.dinner ? 'active' : ''}`}
              onClick={() => handleMealTypeFilterToggle('dinner')}
              title="Filter by dinner"
            >
              Dinner
            </button>
          </div>
          <div className="meals-search">
            <input
              type="text"
              placeholder="Search meals by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="search-clear"
                title="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>
        <div className="meals-header-actions">
          <div className="view-toggle">
            <button
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => handleViewModeChange('grid')}
              title="Grid View"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M3 3h6v6H3V3zm8 0h6v6h-6V3zM3 11h6v6H3v-6zm8 0h6v6h-6v-6z"/>
              </svg>
            </button>
            <button
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => handleViewModeChange('list')}
              title="List View"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M3 4h14v2H3V4zm0 4h14v2H3V8zm0 4h14v2H3v-2zm0 4h14v2H3v-2z"/>
              </svg>
            </button>
          </div>
          <Link to="/meal/new" className="btn btn-primary">
            Add New Meal
          </Link>
        </div>
      </div>

      {allMeals.length === 0 ? (
        <div className="empty-state">
          <h3>No meals yet</h3>
          <p>Start by adding your first meal!</p>
          <Link to="/meal/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Add Your First Meal
          </Link>
        </div>
      ) : meals.length === 0 ? (
        <div className="empty-state">
          <h3>No meals found</h3>
          <p>No meals match your search "{searchQuery}"</p>
          <button
            onClick={() => setSearchQuery('')}
            className="btn btn-primary"
            style={{ marginTop: '1rem' }}
          >
            Clear Search
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="meals-grid">
          {meals.map(meal => (
            <div 
              key={meal.id} 
              className="meal-card meal-card-clickable"
              onClick={() => navigate(`/meal/${meal.id}`)}
            >
              {meal.picture_path ? (
                <img
                  src={`${API_BASE_URL.replace('/api', '')}${meal.picture_path}`}
                  alt={meal.name}
                  className="meal-image"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className="meal-image-placeholder"
                style={{ display: meal.picture_path ? 'none' : 'flex' }}
              >
                No Image
              </div>
              <div className="meal-info">
                <div className="meal-name">{meal.name}</div>
                <div className="meal-types">
                  {meal.meal_types.map((type, idx) => (
                    <span key={idx} className={`meal-type-badge ${type}`}>
                      {type}
                    </span>
                  ))}
                </div>
                {meal.meal_source && (
                  <div className="meal-source">
                    <strong>Source:</strong> {meal.meal_source}
                  </div>
                )}
                {meal.links && meal.links.length > 0 && (
                  <div className="meal-links">
                    {meal.links.map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.length > 40 ? link.substring(0, 40) + '...' : link}
                      </a>
                    ))}
                  </div>
                )}
                <div className="meal-actions" onClick={(e) => e.stopPropagation()}>
                  <Link
                    to={`/meal/edit/${meal.id}`}
                    className="btn btn-secondary btn-small"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(meal.id);
                    }}
                    className="btn-icon btn-delete"
                    title="Delete meal"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                      <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="meals-list">
          {meals.map(meal => (
            <div 
              key={meal.id} 
              className="meal-list-item meal-list-item-clickable"
              onClick={() => navigate(`/meal/${meal.id}`)}
            >
              <div className="meal-list-image-container">
                {meal.picture_path ? (
                  <img
                    src={`${API_BASE_URL.replace('/api', '')}${meal.picture_path}`}
                    alt={meal.name}
                    className="meal-list-image"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className="meal-list-image-placeholder"
                  style={{ display: meal.picture_path ? 'none' : 'flex' }}
                >
                  No Image
                </div>
              </div>
              <div className="meal-list-content">
                <div className="meal-list-header">
                  <div className="meal-list-name">{meal.name}</div>
                  <div className="meal-types">
                    {meal.meal_types.map((type, idx) => (
                      <span key={idx} className={`meal-type-badge ${type}`}>
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
                {meal.meal_source && (
                  <div className="meal-source">
                    <strong>Source:</strong> {meal.meal_source}
                  </div>
                )}
                {meal.links && meal.links.length > 0 && (
                  <div className="meal-links">
                    {meal.links.map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.length > 60 ? link.substring(0, 60) + '...' : link}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <div className="meal-list-actions" onClick={(e) => e.stopPropagation()}>
                <Link
                  to={`/meal/edit/${meal.id}`}
                  className="btn btn-secondary btn-small"
                >
                  Edit
                </Link>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(meal.id);
                  }}
                  className="btn-icon btn-delete"
                  title="Delete meal"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                    <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MealList;




