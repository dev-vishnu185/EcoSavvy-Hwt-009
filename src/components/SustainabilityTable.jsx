import React from "react";

export default function SustainabilityTable({ product }) {
  return (
    <div className="mt-6 bg-white rounded-lg shadow-md p-4 animate-fade-in">
      <h3 className="text-lg font-bold mb-4 text-gray-900">🌿 Sustainability Breakdown</h3>

      <table className="w-full text-sm border border-gray-300 rounded-lg overflow-hidden">
        <tbody>
          <tr className="bg-gray-50">
            <td className="p-3 border border-gray-200 font-medium text-gray-700">Ingredients</td>
            <td className="p-3 border border-gray-200 text-gray-800">{product.ingredients.join(", ")}</td>
          </tr>
          <tr className="bg-white">
            <td className="p-3 border border-gray-200 font-medium text-gray-700">Packaging</td>
            <td className="p-3 border border-gray-200 text-gray-800">{product.packaging || "Unknown"}</td>
          </tr>
          <tr className="bg-green-50">
            <td className="p-3 border border-gray-200 font-bold text-gray-900">Sustainability Score</td>
            <td className="p-3 border border-gray-200 font-bold text-green-700">
              🌿 {product.score}/10 — Grade {product.grade} - {product.meaning}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
