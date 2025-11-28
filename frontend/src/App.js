import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import './styles/App.css';
import MealList from './components/MealList';
import MealForm from './components/MealForm';
import MealDetail from './components/MealDetail';
import WeeklyMenu from './components/WeeklyMenu';
import MenuHistory from './components/MenuHistory';

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="nav">
          <div className="nav-container">
            <div className="nav-title">Home Menu</div>
            <ul className="nav-links">
              <li>
                <NavLink to="/" end>
                  Meals
                </NavLink>
              </li>
              <li>
                <NavLink to="/menu">
                  Weekly Menu
                </NavLink>
              </li>
              <li>
                <NavLink to="/history">
                  Menu History
                </NavLink>
              </li>
            </ul>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<MealList />} />
            <Route path="/meal/new" element={<MealForm />} />
            <Route path="/meal/edit/:id" element={<MealForm />} />
            <Route path="/meal/:id" element={<MealDetail />} />
            <Route path="/menu" element={<WeeklyMenu />} />
            <Route path="/history" element={<MenuHistory />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

