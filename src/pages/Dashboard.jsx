// src/pages/Dashboard.jsx

import React, { useEffect, useState } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import Chatbot from "../components/Chatbot";
import Login from "../components/Login";
import Signup from "../components/Signup";
import {
  Target,
  Trash2,
  Leaf,
  Bomb,
} from "lucide-react";

// 📊 Stats data (can be updated dynamically)
const stats = {
  plasticFree: 0,
  veganChosen: 0,
  harmfulAvoided: 0,
};

// 🌱 Eco Goals Progress Component
const EcoGoalsProgress = ({ stats }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
    <h2 className="text-xl font-semibold mb-6 flex items-center text-gray-800">
      <Target className="w-6 h-6 mr-3 text-green-400" />
      Eco Goals Progress
    </h2>

    <div className="space-y-4 text-gray-800">
      <div className="flex justify-between items-center py-3 border-b border-gray-300">
        <span className="flex items-center">
          <Trash2 className="w-5 h-5 mr-3 text-blue-400" />
          Plastic-free choices
        </span>
        <span className="font-bold text-gray-800">{stats.plasticFree} avoided</span>
      </div>

      <div className="flex justify-between items-center py-3 border-b border-gray-300">
        <span className="flex items-center">
          <Leaf className="w-5 h-5 mr-3 text-green-400" />
          Vegan products chosen
        </span>
        <span className="font-bold text-gray-800">{stats.veganChosen} chosen</span>
      </div>

      <div className="pt-3">
        <span className="flex items-center text-red-400 font-medium">
          <Bomb className="w-5 h-5 mr-3" />
          Harmful products avoided
        </span>
        <p className="mt-4 text-center text-gray-800 italic">
          {stats.harmfulAvoided > 0
            ? `${stats.harmfulAvoided} harmful products avoided`
            : "Start scanning products to track your eco goals!"}
        </p>
      </div>
    </div>
  </div>
);

// 🧭 Main Dashboard Component
export default function Dashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          name: firebaseUser.displayName || "Eco User",
          email: firebaseUser.email,
          goals: ["🥦 Vegan", "🚫 Plastic-free"],
        });
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // 🔐 Show login/signup if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center px-4 py-6">
        <div className="text-center text-gray-700 mb-6">
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="mb-4">Please log in or sign up to access your dashboard.</p>
        </div>
        <div className="flex gap-6">
          <Login />
          <Signup />
        </div>
      </div>
    );
  }

  // ✅ Authenticated dashboard view
  return (
    <div className="min-h-screen bg-green-50">
      <div className="max-w-3xl mx-auto p-4 animate-fade-in">
        {/* 🔗 Clickable Header */}
        <h1
          onClick={() => navigate("/")}
          className="text-2xl sm:text-3xl font-bold mb-4 text-green-600 cursor-pointer"
        >
          🌍 Sustainable Shopping Assistant
        </h1>

        <p className="text-gray-800 mb-8">
          Track your sustainable shopping progress
        </p>

        {/* 👤 User Profile */}
        <div className="bg-white p-4 rounded-xl shadow-lg mb-8">
          <h3 className="text-lg font-semibold text-green-700 mb-2">👤 Profile</h3>
          <p className="text-sm text-gray-700">Name: {user.name}</p>
          <p className="text-sm text-gray-700">Email: {user.email}</p>
          <p className="text-sm text-gray-700">Eco Goals: {user.goals.join(", ")}</p>
          <button
            onClick={() => signOut(auth)}
            className="bg-red-600 text-white px-4 py-2 rounded shadow mt-4"
          >
            Logout
          </button>
        </div>

        {/* 🌱 Goals Progress */}
        <EcoGoalsProgress stats={stats} />
      </div>

      <Chatbot />
    </div>
  );
}
