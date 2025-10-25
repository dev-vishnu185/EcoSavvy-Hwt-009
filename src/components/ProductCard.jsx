import React, { useState } from "react";
import { Leaf, Package, Loader, Zap } from "lucide-react";

const getEcoScoreColor = (score) => {
  switch (score) {
    case "A": return "text-green-400 bg-green-900/40";
    case "B": return "text-lime-400 bg-lime-900/40";
    case "C": return "text-yellow-400 bg-yellow-900/40";
    case "D": return "text-orange-400 bg-orange-900/40";
    case "E": return "text-red-400 bg-red-900/40";
    default: return "text-gray-500 bg-gray-700/40";
  }
};

const getEcoScoreText = (score) => {
  return score ? `Score ${score}` : "Score N/A";
};

const AlternativesDisplay = ({ alternatives }) => (
  <div className="mt-6 w-full">
    <h3 className="text-lg font-semibold mb-4 text-green-400 flex items-center">
      <Zap className="w-5 h-5 mr-2" /> Greener Alternatives
    </h3>
    <div className="space-y-3">
      {alternatives.map((alt, index) => (
        <div key={index} className="flex items-center bg-gray-800 p-3 rounded-lg border-l-4 border-green-600">
          <div className={`p-2 rounded-full font-bold text-sm mr-4 ${getEcoScoreColor(alt.score)}`}>
            {alt.score}
          </div>
          <div>
            <p className="font-medium text-gray-100">{alt.name}</p>
            <p className="text-xs text-gray-400">
              <span className="font-semibold text-green-500">Benefit:</span> {alt.benefit}
            </p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function ProductCard({ product }) {
  const [alternatives, setAlternatives] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [altError, setAltError] = useState(null);

  const shouldSuggest = ["C", "D", "E"].includes(product.grade);

  const handleSuggestAlternatives = async () => {
    setIsGenerating(true);
    setAltError(null);
    setAlternatives(null);

    try {
      const prompt = `Suggest 3 greener alternatives to "${product.name}" with sustainability grade ${product.grade}. Respond in JSON format like [{"name":"...","score":"A","benefit":"..."}]`;

      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/chat-bison-001:generateMessage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": import.meta.env.VITE_GEMINI_API_KEY
        },
        body: JSON.stringify({
          prompt: {
            context: "You are a sustainability expert helping users find greener product alternatives.",
            examples: [],
            messages: [{ author: "user", content: prompt }]
          },
          temperature: 0.7,
          candidateCount: 1
        })
      });

      const raw = await response.text();
      console.log("Gemini raw response:", raw);

      const parsed = JSON.parse(raw);
      const text = parsed?.candidates?.[0]?.content;

      if (!text) throw new Error("No response from Gemini");

      const suggestions = JSON.parse(text);
      setAlternatives(suggestions);
    } catch (error) {
      console.error("Gemini error:", error);
      setAltError("Error contacting Gemini or parsing response.");
    } finally {
      setIsGenerating(false);
    }
  };



  return (
    <div className={`bg-gray-900 p-6 rounded-xl shadow-xl mt-8 animate-fade-in border border-gray-700 w-full mx-auto relative ${isGenerating ? "opacity-50 pointer-events-none" : ""}`}>
      <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
        <div className="flex flex-col items-center w-full sm:w-1/3">
          <img
            src={product.image || "https://via.placeholder.com/100"}
            alt={product.name}
            className="w-32 h-32 mb-4 rounded-lg object-cover border-4 border-gray-600 shadow-md"
          />
          <div className={`p-2 rounded-lg font-bold text-lg text-center ${getEcoScoreColor(product.grade)}`}>
            {getEcoScoreText(product.grade)}
          </div>
          {product.meaning && (
            <p className="text-s text-gray-500 mt-2 text-center italic">
              {product.meaning}
            </p>
          )}

        </div>

        <div className="w-full sm:w-2/3">
          <h2 className="text-3xl font-bold text-gray-100 mb-4">{product.name}</h2>

          <div className="space-y-3">
            <div className="flex items-start">
              <Leaf className="w-5 h-5 mr-3 mt-1 text-green-500 shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-200">Ingredients</h3>
                <p className="text-sm text-gray-400 italic line-clamp-2">
                  {product.ingredients?.join(", ") || "Not available"}
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <Package className="w-5 h-5 mr-3 shrink-0 text-blue-500" />
              <div>
                <h3 className="font-semibold text-gray-200">Packaging</h3>
                <p className="text-sm text-gray-400">{product.packaging || "Unknown"}</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-4 text-right">Barcode: {product.code || product.id || "N/A"}</p>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-800 flex flex-col items-center">
        {shouldSuggest && !alternatives && (
          <button
            onClick={handleSuggestAlternatives}
            disabled={isGenerating}
            className={`font-semibold py-2 px-4 rounded-lg transition-colors shadow-md flex items-center justify-center min-w-60 ${isGenerating ? "bg-gray-500 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
          >
            {isGenerating ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Generating Alternatives...
              </>
            ) : (
              "Suggest Greener Alternatives"
            )}
          </button>
        )}

        {altError && (
          <div className="text-center mt-4 py-3 bg-red-800/20 text-red-400 rounded-lg font-medium w-full">
            {altError}
          </div>
        )}

        {alternatives && <AlternativesDisplay alternatives={alternatives} />}
      </div>
    </div>
  );
}
