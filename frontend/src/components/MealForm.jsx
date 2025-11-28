import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './MealForm.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

function MealForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    name: '',
    meal_types: [],
    links: [],
    picture: null,
    meal_source: '',
    recipe: {
      servings: 3,
      ingredients: '',
      instructions: ''
    }
  });
  const [newLink, setNewLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      fetchMeal();
    }
  }, [id]);

  const fetchMeal = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/meals/${id}`);
      if (!response.ok) throw new Error('Failed to fetch meal');
      const meal = await response.json();
      setFormData({
        name: meal.name,
        meal_types: meal.meal_types || [],
        links: meal.links || [],
        picture: null,
        meal_source: meal.meal_source || '',
        recipe: meal.recipe || {
          servings: 3,
          ingredients: '',
          instructions: ''
        }
      });
      if (meal.picture_path) {
        setPreviewImage(`${API_BASE_URL.replace('/api', '')}${meal.picture_path}`);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRecipeChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      recipe: {
        ...prev.recipe,
        [name]: value
      }
    }));
  };

  const handleMealTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      meal_types: prev.meal_types.includes(type)
        ? prev.meal_types.filter(t => t !== type)
        : [...prev.meal_types, type]
    }));
  };

  const handleAddLink = () => {
    if (newLink.trim()) {
      setFormData(prev => ({
        ...prev,
        links: [...prev.links, newLink.trim()]
      }));
      setNewLink('');
    }
  };

  const handleRemoveLink = (index) => {
    setFormData(prev => ({
      ...prev,
      links: prev.links.filter((_, i) => i !== index)
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      const allowedExtensions = ['.jpeg', '.jpg', '.png', '.gif', '.webp'];
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        setError(`Unsupported file type. Please use: JPEG, JPG, PNG, GIF, or WEBP`);
        // Clear the file input
        e.target.value = '';
        // Revert to previous image if editing
        if (isEditMode && previewImage && previewImage.startsWith('http')) {
          // Keep the existing preview
        } else {
          setPreviewImage(null);
          setFormData(prev => ({
            ...prev,
            picture: null
          }));
        }
        return;
      }
      
      // Clear any previous errors
      setError(null);
      
      setFormData(prev => ({
        ...prev,
        picture: file
      }));
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim()) {
      setError('Meal name is required');
      return;
    }

    if (formData.meal_types.length === 0) {
      setError('Please select at least one meal type');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('meal_types', JSON.stringify(formData.meal_types));
      formDataToSend.append('links', JSON.stringify(formData.links));
      formDataToSend.append('meal_source', formData.meal_source || '');
      console.log('Sending meal_source:', formData.meal_source);
      
      // Add recipe data if at least one field has content
      const hasRecipeData = formData.recipe.servings || 
                           (formData.recipe.ingredients && formData.recipe.ingredients.trim()) ||
                           (formData.recipe.instructions && formData.recipe.instructions.trim());
      if (hasRecipeData) {
        formDataToSend.append('recipe', JSON.stringify(formData.recipe));
      } else {
        formDataToSend.append('recipe', JSON.stringify(null));
      }
      
      if (formData.picture) {
        formDataToSend.append('picture', formData.picture);
      }

      const url = isEditMode
        ? `${API_BASE_URL}/meals/${id}`
        : `${API_BASE_URL}/meals`;
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        body: formDataToSend
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || 'Failed to save meal';
        
        // If it's a file upload error, clear the file input and revert
        if (errorMessage.includes('image files are allowed') || errorMessage.includes('File size')) {
          const fileInput = document.querySelector('input[type="file"]');
          if (fileInput) {
            fileInput.value = '';
          }
          setFormData(prev => ({
            ...prev,
            picture: null
          }));
          // Revert preview image if editing
          if (isEditMode) {
            fetchMeal(); // Reload the meal to restore previous image
          } else {
            setPreviewImage(null);
          }
        }
        
        throw new Error(errorMessage);
      }

      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit} className="form">
        <h1>{isEditMode ? 'Edit Meal' : 'Add New Meal'}</h1>

        {error && <div className="error">{error}</div>}

        <div className="form-group">
          <label htmlFor="name">Meal Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            placeholder="e.g., Pasta Carbonara"
          />
        </div>

        <div className="form-group">
          <label>Meal Types *</label>
          <div className="checkbox-group">
            {['breakfast', 'lunch', 'dinner'].map(type => (
              <div key={type} className="checkbox-item">
                <input
                  type="checkbox"
                  id={`type-${type}`}
                  checked={formData.meal_types.includes(type)}
                  onChange={() => handleMealTypeChange(type)}
                />
                <label htmlFor={`type-${type}`}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="meal_source">Meal Source</label>
          <input
            type="text"
            id="meal_source"
            name="meal_source"
            value={formData.meal_source}
            onChange={handleInputChange}
            placeholder="e.g., Grandma's recipe, Cookbook name, Restaurant name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="picture">Meal Picture</label>
          <input
            type="file"
            id="picture"
            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
            onChange={handleFileChange}
          />
          {previewImage && (
            <div style={{ marginTop: '1rem' }}>
              <img
                src={previewImage}
                alt="Preview"
                style={{
                  maxWidth: '300px',
                  maxHeight: '300px',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
              />
            </div>
          )}
        </div>

        <div className="form-group">
          <label>External Links</label>
          {formData.links.map((link, index) => (
            <div key={index} className="links-input">
              <input
                type="url"
                value={link}
                readOnly
                placeholder="Link URL"
              />
              <button
                type="button"
                onClick={() => handleRemoveLink(index)}
              >
                Remove
              </button>
            </div>
          ))}
          <div className="links-input">
            <input
              type="url"
              value={newLink}
              onChange={(e) => setNewLink(e.target.value)}
              placeholder="Enter recipe URL or YouTube link"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddLink();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddLink}
              className="add-link-btn"
            >
              Add Link
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Recipe</label>
          <div className="recipe-section">
            <div className="form-group">
              <label htmlFor="servings">Servings</label>
              <select
                id="servings"
                name="servings"
                value={formData.recipe.servings || 3}
                onChange={handleRecipeChange}
                className="form-select"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <option key={num} value={num}>{num}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="ingredients">Ingredients</label>
              <textarea
                id="ingredients"
                name="ingredients"
                value={formData.recipe.ingredients || ''}
                onChange={handleRecipeChange}
                placeholder="Enter ingredients (one per line or as a list)"
                rows={6}
              />
            </div>
            <div className="form-group">
              <label htmlFor="instructions">Instructions</label>
              <textarea
                id="instructions"
                name="instructions"
                value={formData.recipe.instructions || ''}
                onChange={handleRecipeChange}
                placeholder="Enter cooking instructions"
                rows={8}
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : isEditMode ? 'Update Meal' : 'Add Meal'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default MealForm;




