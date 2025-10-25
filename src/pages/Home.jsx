// src/pages/Home.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import ProductCard from "../components/ProductCard";
import { calculateScore, getGrade } from "../utils/sustainability";
import { Search } from "lucide-react";
import Login from "../components/Login";
import Signup from "../components/Signup";

export default function Home() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // 🔐 Track Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 🔍 Handle product search
  const handleSearch = async () => {
    if (!search.trim()) {
      setError("Please enter a product name.");
      setSelectedProduct(null);
      return;
    }

    setError(null);
    setIsSearching(true);
    setSelectedProduct(null);

    try {
      const querySnapshot = await getDocs(collection(db, "products"));
      const keyword = search.toLowerCase();
      let match = null;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (
          data.name?.toLowerCase().includes(keyword) ||
          data.brand?.toLowerCase().includes(keyword)
        ) {
          match = data;
        }
      });

      if (match) {
        const score = calculateScore(match);
        const { grade, meaning } = getGrade(score);
        setSelectedProduct({ ...match, score, grade, meaning, ecoScore: grade });
      } else {
        await fetchFromOpenFoodFacts(search.trim());
      }
    } catch (err) {
      setError("Error fetching product. Please try again.", err);
    }

    setIsSearching(false);
  };

  // 🌐 Fallback to OpenFoodFacts
  const fetchFromOpenFoodFacts = async (keyword) => {
    try {
      const res = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(keyword)}&search_simple=1&action=process&json=1&page_size=1`);
      const data = await res.json();

      if (data.products?.length > 0) {
        const p = data.products[0];
        const product = {
          brand: p.brands || "Unknown",
          name: p.product_name || "Unnamed Product",
          variants: ["Standard"],
          ingredients: p.ingredients_text?.split(",").map(i => i.trim()) || [],
          packaging: p.packaging || "unknown",
          image: p.image_url || "",
          code: p.code || "",
          id: p.code || keyword
        };

        const score = calculateScore(product);
        const { grade, meaning } = getGrade(score);
        setSelectedProduct({ ...product, score, grade, meaning, ecoScore: grade });

        const ref = doc(db, "products", product.code || keyword);
        await setDoc(ref, product);
      } else {
        setError("Product not found in OpenFoodFacts.");
      }
    } catch (err) {
      setError("Error fetching from OpenFoodFacts.", err);
    }
  };

  // ⏳ Show loading while checking auth
  if (authLoading) {
    return <div className="text-center mt-20 text-white">Checking login status...</div>;
  }

  // 🔐 Show login/signup if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950 text-white px-4 py-6">
        <div className="max-w-xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4 text-green-400">🌍 Welcome to EcoLyt</h1>
          <p className="mb-6 text-gray-300">Please log in or sign up to continue</p>
          <div className="flex justify-center gap-6">
            <Login />
            <Signup />
          </div>
        </div>
      </div>
    );
  }

  // ✅ Main app view after login
  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="flex justify-between items-center bg-black p-2">
          <h1 className="text-2xl font-bold text-green-400">🌍 Sustainable Shopping Assistant</h1>
          {user && (
            <button
            onClick={() => navigate("/dashboard")}
              className="px-4 py-2 bg-green-600 font-semibold text-white rounded hover:bg-green-700"
              >
              Go to Dashboard
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 my-6">
          <input
            type="text"
            placeholder="Enter a product name (e.g., Milky Bar) for search product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="grow p-3 rounded-lg border border-gray-900"
            disabled={isSearching}
          />
          <button
            onClick={handleSearch}
            disabled={isSearching}
            className={`px-5 py-3 text-white rounded-lg font-semibold shadow-md flex items-center justify-center transition-colors ${isSearching ? "bg-gray-500 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
          >
            {isSearching ? (
              <div className="w-5 h-5 border-2 border-t-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                Search
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="text-center py-3 bg-red-800/20 text-red-400 rounded-lg font-medium mb-4">
            {error}
          </div>
        )}

        {isSearching && (
          <div className="text-center py-6 text-xl text-green-400">
            Fetching Product Data...
          </div>
        )}

        {selectedProduct ? (
          <ProductCard product={selectedProduct} />
        ) : !isSearching && !selectedProduct && !error && (
          <div className="text-center py-12 border border-dashed border-gray-700 rounded-xl">
            <p className="text-xl text-gray-900 font-medium">
              Enter a product name to check its sustainability score.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
