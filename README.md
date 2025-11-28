# Home Menu Application

A web-based application for managing family meals and generating weekly menus. Keep track of your favorite meals, their recipes, and automatically generate weekly meal plans with smart repetition prevention.

## Features

- **Meal Management**: Add, edit, and delete meals with pictures and external links
- **Meal Types**: Categorize meals as breakfast, lunch, dinner, or any combination
- **Weekly Menu Generation**: Automatically generate weekly menus from your meal repository
- **Repetition Prevention**: Meals won't repeat in two consecutive weeks (unless manually changed)
- **Menu History**: View all past weekly menus
- **Manual Editing**: Edit any generated menu to customize it to your preferences

## Technology Stack

- **Frontend**: React with Vanilla CSS
- **Backend**: Node.js with Express
- **Data Storage**: JSON files
- **Image Storage**: Local file system

## Project Structure

```
home-menu/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── styles/        # CSS files
│   │   └── App.js        # Main app component
│   └── package.json
├── backend/           # Node.js backend server
│   ├── routes/        # API route handlers
│   ├── data/          # JSON data files
│   ├── uploads/       # Uploaded meal images
│   ├── utils/         # Utility functions
│   └── server.js      # Express server
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

   The backend server will run on `http://localhost:3001`

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000` and will automatically open in your browser.

## Usage

1. **Add Meals**: 
   - Click "Add New Meal" from the Meals page
   - Enter meal name, select meal types, upload a picture, and add recipe links
   - Save the meal

2. **Generate Weekly Menu**:
   - Navigate to "Weekly Menu"
   - Click "Generate Weekly Menu"
   - The system will create a menu for the current week, avoiding meals from the previous week

3. **Edit Menu**:
   - Click "Change" on any meal slot to select a different meal
   - Click "Clear" to remove a meal from a slot
   - Changes are automatically saved

4. **View History**:
   - Navigate to "Menu History" to see all past weekly menus
   - Click "View Details" to see the full menu for any week

## API Endpoints

### Meals
- `GET /api/meals` - Get all meals
- `GET /api/meals/:id` - Get a specific meal
- `POST /api/meals` - Create a new meal
- `PUT /api/meals/:id` - Update a meal
- `DELETE /api/meals/:id` - Delete a meal

### Menus
- `GET /api/menus` - Get all menus (sorted by date, most recent first)
- `GET /api/menus/:id` - Get a specific menu
- `GET /api/menus/week/:date` - Get menu for a specific week (date format: YYYY-MM-DD)
- `POST /api/menus/generate` - Generate a new weekly menu
- `PUT /api/menus/:id` - Update a menu

## Data Storage

- Meals are stored in `backend/data/meals.json`
- Menus are stored in `backend/data/menus.json`
- Meal images are stored in `backend/uploads/`

## Notes

- The week starts on Monday
- Menu generation prevents meals from repeating in consecutive weeks
- If there aren't enough meals after exclusion, the system will allow repetition
- Images are limited to 5MB and must be image files (jpeg, jpg, png, gif, webp)

## Development

To run both frontend and backend in development mode:

1. Terminal 1 (Backend):
   ```bash
   cd backend
   npm run dev
   ```

2. Terminal 2 (Frontend):
   ```bash
   cd frontend
   npm start
   ```

The frontend is configured to proxy API requests to `http://localhost:3001` during development.







