const express = require('express');
const router = express.Router();
const { readJsonFile, writeJsonFile } = require('../utils/fileUtils');

// Helper function to get Monday of a given date
function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is Sunday
  return new Date(d.setDate(diff));
}

// Helper function to format date as YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// GET all menus
router.get('/', async (req, res) => {
  try {
    const menus = await readJsonFile('menus.json');
    // Sort by week_start_date descending (most recent first)
    menus.sort((a, b) => new Date(b.week_start_date) - new Date(a.week_start_date));
    res.json(menus);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch menus' });
  }
});

// GET single menu by ID
router.get('/:id', async (req, res) => {
  try {
    const menus = await readJsonFile('menus.json');
    const menu = menus.find(m => m.id === parseInt(req.params.id));
    
    if (!menu) {
      return res.status(404).json({ error: 'Menu not found' });
    }
    
    res.json(menu);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

// GET menu by week start date
router.get('/week/:date', async (req, res) => {
  try {
    const menus = await readJsonFile('menus.json');
    const menu = menus.find(m => m.week_start_date === req.params.date);
    
    if (!menu) {
      return res.status(404).json({ error: 'Menu not found for this week' });
    }
    
    res.json(menu);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

// POST generate new menu
router.post('/generate', async (req, res) => {
  try {
    const meals = await readJsonFile('meals.json');
    const menus = await readJsonFile('menus.json');
    
    if (meals.length === 0) {
      return res.status(400).json({ error: 'No meals available. Please add meals first.' });
    }
    
    // Get the most recent menu to prevent repetition
    let excludedMealIds = [];
    if (menus.length > 0) {
      const mostRecentMenu = menus.sort((a, b) => 
        new Date(b.week_start_date) - new Date(a.week_start_date)
      )[0];
      
      // Extract all meal IDs from the most recent menu
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      days.forEach(day => {
        if (mostRecentMenu.menu_data[day]) {
          const dayMeals = mostRecentMenu.menu_data[day];
          if (dayMeals.breakfast) excludedMealIds.push(dayMeals.breakfast);
          if (dayMeals.lunch) excludedMealIds.push(dayMeals.lunch);
          if (dayMeals.dinner) excludedMealIds.push(dayMeals.dinner);
        }
      });
      excludedMealIds = [...new Set(excludedMealIds)]; // Remove duplicates
    }
    
    // Filter meals by type and exclude recent ones
    const breakfastMeals = meals.filter(m => 
      m.meal_types.includes('breakfast') && !excludedMealIds.includes(m.id)
    );
    const lunchMeals = meals.filter(m => 
      m.meal_types.includes('lunch') && !excludedMealIds.includes(m.id)
    );
    const dinnerMeals = meals.filter(m => 
      m.meal_types.includes('dinner') && !excludedMealIds.includes(m.id)
    );
    
    // If we don't have enough meals after exclusion, allow repetition
    const finalBreakfastMeals = breakfastMeals.length > 0 ? breakfastMeals : 
      meals.filter(m => m.meal_types.includes('breakfast'));
    const finalLunchMeals = lunchMeals.length > 0 ? lunchMeals : 
      meals.filter(m => m.meal_types.includes('lunch'));
    const finalDinnerMeals = dinnerMeals.length > 0 ? dinnerMeals : 
      meals.filter(m => m.meal_types.includes('dinner'));
    
    // Helper function to randomly select a meal
    function randomMeal(mealArray) {
      if (mealArray.length === 0) return null;
      return mealArray[Math.floor(Math.random() * mealArray.length)].id;
    }
    
    // Generate menu for the week
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const menuData = {};
    
    days.forEach(day => {
      menuData[day] = {
        breakfast: randomMeal(finalBreakfastMeals),
        lunch: randomMeal(finalLunchMeals),
        dinner: randomMeal(finalDinnerMeals)
      };
    });
    
    // Calculate Monday of current week
    const monday = getMonday(new Date());
    const weekStartDate = formatDate(monday);
    
    // Check if menu for this week already exists
    const existingMenu = menus.find(m => m.week_start_date === weekStartDate);
    if (existingMenu) {
      return res.status(400).json({ error: 'Menu for this week already exists' });
    }
    
    // Generate new ID
    const newId = menus.length > 0 ? Math.max(...menus.map(m => m.id)) + 1 : 1;
    
    const newMenu = {
      id: newId,
      week_start_date: weekStartDate,
      menu_data: menuData,
      created_at: new Date().toISOString()
    };
    
    menus.push(newMenu);
    await writeJsonFile('menus.json', menus);
    
    res.status(201).json(newMenu);
  } catch (error) {
    console.error('Error generating menu:', error);
    res.status(500).json({ error: 'Failed to generate menu' });
  }
});

// PUT update menu
router.put('/:id', async (req, res) => {
  try {
    const menuId = parseInt(req.params.id);
    const { menu_data } = req.body;
    
    if (!menu_data) {
      return res.status(400).json({ error: 'Menu data is required' });
    }
    
    const menus = await readJsonFile('menus.json');
    const menuIndex = menus.findIndex(m => m.id === menuId);
    
    if (menuIndex === -1) {
      return res.status(404).json({ error: 'Menu not found' });
    }
    
    menus[menuIndex].menu_data = menu_data;
    await writeJsonFile('menus.json', menus);
    
    res.json(menus[menuIndex]);
  } catch (error) {
    console.error('Error updating menu:', error);
    res.status(500).json({ error: 'Failed to update menu' });
  }
});

module.exports = router;







