const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const { readJsonFile, writeJsonFile } = require('../utils/fileUtils');

const UPLOAD_DIR = path.join(__dirname, '../uploads');

// Ensure uploads directory exists
async function ensureUploadsDir() {
  try {
    await fs.access(UPLOAD_DIR);
  } catch {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  }
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await ensureUploadsDir();
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'meal-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (JPEG, JPG, PNG, GIF, WEBP)!'));
    }
  }
});

// GET all meals
router.get('/', async (req, res) => {
  try {
    const meals = await readJsonFile('meals.json');
    res.json(meals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch meals' });
  }
});

// GET single meal by ID
router.get('/:id', async (req, res) => {
  try {
    const meals = await readJsonFile('meals.json');
    const meal = meals.find(m => m.id === parseInt(req.params.id));
    
    if (!meal) {
      return res.status(404).json({ error: 'Meal not found' });
    }
    
    res.json(meal);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch meal' });
  }
});

// POST create new meal
router.post('/', upload.single('picture'), async (req, res) => {
  try {
    console.log('Full req.body:', JSON.stringify(req.body, null, 2));
    const { name, links, meal_types, meal_source, recipe } = req.body;
    console.log('Creating meal - meal_source:', meal_source);
    console.log('meal_source type:', typeof meal_source);
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Meal name is required' });
    }
    
    if (!meal_types) {
      return res.status(400).json({ error: 'At least one meal type is required' });
    }
    
    let mealTypesArray;
    try {
      mealTypesArray = JSON.parse(meal_types);
    } catch {
      mealTypesArray = Array.isArray(meal_types) ? meal_types : [meal_types];
    }
    
    if (!Array.isArray(mealTypesArray) || mealTypesArray.length === 0) {
      return res.status(400).json({ error: 'At least one meal type is required' });
    }
    
    let linksArray = [];
    if (links) {
      try {
        linksArray = JSON.parse(links);
      } catch {
        linksArray = Array.isArray(links) ? links : [links].filter(Boolean);
      }
    }
    
    // Parse recipe object (optional)
    let recipeObject = null;
    if (recipe) {
      try {
        recipeObject = JSON.parse(recipe);
        // Validate and clean recipe object
        if (recipeObject && typeof recipeObject === 'object') {
          const cleanedRecipe = {};
          if (recipeObject.servings !== undefined && recipeObject.servings !== null && recipeObject.servings !== '') {
            const servingsNum = parseInt(recipeObject.servings);
            if (!isNaN(servingsNum) && servingsNum >= 1 && servingsNum <= 8) {
              cleanedRecipe.servings = servingsNum;
            }
          }
          if (recipeObject.ingredients !== undefined && recipeObject.ingredients !== null && recipeObject.ingredients.trim() !== '') {
            cleanedRecipe.ingredients = recipeObject.ingredients.trim();
          }
          if (recipeObject.instructions !== undefined && recipeObject.instructions !== null && recipeObject.instructions.trim() !== '') {
            cleanedRecipe.instructions = recipeObject.instructions.trim();
          }
          // Only add recipe if it has at least one field
          if (Object.keys(cleanedRecipe).length > 0) {
            recipeObject = cleanedRecipe;
          } else {
            recipeObject = null;
          }
        } else {
          recipeObject = null;
        }
      } catch {
        recipeObject = null;
      }
    }
    
    const meals = await readJsonFile('meals.json');
    
    // Generate new ID
    const newId = meals.length > 0 ? Math.max(...meals.map(m => m.id)) + 1 : 1;
    
    const newMeal = {
      id: newId,
      name: name.trim(),
      picture_path: req.file ? `/uploads/${req.file.filename}` : null,
      links: linksArray,
      meal_types: mealTypesArray,
      meal_source: (meal_source && meal_source.trim()) || null,
      recipe: recipeObject
    };
    
    console.log('Saving meal with meal_source:', newMeal.meal_source);
    meals.push(newMeal);
    await writeJsonFile('meals.json', meals);
    
    res.status(201).json(newMeal);
  } catch (error) {
    console.error('Error creating meal:', error);
    res.status(500).json({ error: 'Failed to create meal' });
  }
});

// PUT update meal
router.put('/:id', upload.single('picture'), async (req, res) => {
  try {
    console.log('Full req.body:', JSON.stringify(req.body, null, 2));
    const { name, links, meal_types, meal_source, recipe } = req.body;
    console.log('Updating meal - meal_source:', meal_source);
    console.log('meal_source type:', typeof meal_source);
    const mealId = parseInt(req.params.id);
    
    const meals = await readJsonFile('meals.json');
    const mealIndex = meals.findIndex(m => m.id === mealId);
    
    if (mealIndex === -1) {
      return res.status(404).json({ error: 'Meal not found' });
    }
    
    const meal = meals[mealIndex];
    
    // Update fields
    if (name) meal.name = name.trim();
    if (meal_types) {
      let mealTypesArray;
      try {
        mealTypesArray = JSON.parse(meal_types);
      } catch {
        mealTypesArray = Array.isArray(meal_types) ? meal_types : [meal_types];
      }
      meal.meal_types = mealTypesArray;
    }
    if (links !== undefined) {
      let linksArray;
      try {
        linksArray = JSON.parse(links);
      } catch {
        linksArray = Array.isArray(links) ? links : [links].filter(Boolean);
      }
      meal.links = linksArray;
    }
    if (meal_source !== undefined) {
      meal.meal_source = (meal_source && meal_source.trim()) || null;
      console.log('Updated meal_source to:', meal.meal_source);
    }
    
    // Handle recipe update (optional)
    if (recipe !== undefined) {
      if (recipe === null || recipe === '' || recipe === 'null') {
        meal.recipe = null;
      } else {
        try {
          let recipeObject = JSON.parse(recipe);
          // Validate and clean recipe object
          if (recipeObject && typeof recipeObject === 'object') {
            const cleanedRecipe = {};
            if (recipeObject.servings !== undefined && recipeObject.servings !== null && recipeObject.servings !== '') {
              const servingsNum = parseInt(recipeObject.servings);
              if (!isNaN(servingsNum) && servingsNum >= 1 && servingsNum <= 8) {
                cleanedRecipe.servings = servingsNum;
              }
            }
            if (recipeObject.ingredients !== undefined && recipeObject.ingredients !== null && recipeObject.ingredients.trim() !== '') {
              cleanedRecipe.ingredients = recipeObject.ingredients.trim();
            }
            if (recipeObject.instructions !== undefined && recipeObject.instructions !== null && recipeObject.instructions.trim() !== '') {
              cleanedRecipe.instructions = recipeObject.instructions.trim();
            }
            // Only add recipe if it has at least one field
            if (Object.keys(cleanedRecipe).length > 0) {
              meal.recipe = cleanedRecipe;
            } else {
              meal.recipe = null;
            }
          } else {
            meal.recipe = null;
          }
        } catch {
          meal.recipe = null;
        }
      }
    }
    
    // Handle picture update
    if (req.file) {
      // Delete old picture if it exists
      if (meal.picture_path) {
        const oldPicturePath = path.join(__dirname, '..', meal.picture_path);
        try {
          await fs.unlink(oldPicturePath);
        } catch (error) {
          // Ignore if file doesn't exist
        }
      }
      meal.picture_path = `/uploads/${req.file.filename}`;
    }
    
    meals[mealIndex] = meal;
    console.log('Saving updated meal with meal_source:', meal.meal_source);
    await writeJsonFile('meals.json', meals);
    
    res.json(meal);
  } catch (error) {
    console.error('Error updating meal:', error);
    res.status(500).json({ error: 'Failed to update meal' });
  }
});

// DELETE meal
router.delete('/:id', async (req, res) => {
  try {
    const mealId = parseInt(req.params.id);
    
    const meals = await readJsonFile('meals.json');
    const mealIndex = meals.findIndex(m => m.id === mealId);
    
    if (mealIndex === -1) {
      return res.status(404).json({ error: 'Meal not found' });
    }
    
    const meal = meals[mealIndex];
    
    // Delete associated picture
    if (meal.picture_path) {
      const picturePath = path.join(__dirname, '..', meal.picture_path);
      try {
        await fs.unlink(picturePath);
      } catch (error) {
        // Ignore if file doesn't exist
      }
    }
    
    meals.splice(mealIndex, 1);
    await writeJsonFile('meals.json', meals);
    
    res.json({ message: 'Meal deleted successfully' });
  } catch (error) {
    console.error('Error deleting meal:', error);
    res.status(500).json({ error: 'Failed to delete meal' });
  }
});

module.exports = router;




