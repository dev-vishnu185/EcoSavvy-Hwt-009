// src/App.jsx

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Chatbot from "./components/Chatbot";



export default function App() {
  return (
    <Router>

      <div className="relative">
        <Routes>

          {/* Main screens only */}
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>

        {/* Floating chatbot visible on all screens */}
        <Chatbot />
      </div>
    </Router>
  );
}
