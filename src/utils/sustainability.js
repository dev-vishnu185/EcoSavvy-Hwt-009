export const calculateScore = (product) => {
  let score = 10;
  const ingredients = product.ingredients.map(i => i.toLowerCase());
  const name = product.name.toLowerCase();

  // ✅ Sugar content logic (without checking grams)
  if (
    name.includes("milk chocolate") ||
    name.includes("silk") ||
    name.includes("dairy milk") ||
    ingredients.some(i => i.includes("sugar"))
  ) {
    score -= 3; // High sugar
  } else if (
    name.includes("dark chocolate") &&
    (name.includes("70%") || name.includes("72%"))
  ) {
    score -= 1; // Moderate sugar
  } else if (
    name.includes("dark chocolate") &&
    (name.includes("85%") || name.includes("90%"))
  ) {
    // No deduction — low sugar
  } else if (
    name.includes("sugar-free") ||
    ingredients.some(i =>
      ["stevia", "erythritol", "xylitol"].some(k => i.includes(k))
    )
  ) {
    // No deduction — sugar-free
  }

  const deductionRules = [
    { keywords: ["palm oil", "palmolein"], points: 3 },
    { keywords: ["msg", "monosodium glutamate"], points: 2 },
    { keywords: ["artificial", "preservative", "additive"], points: 2 },
    { keywords: ["salt"], points: 1 },
    { keywords: ["sugar"], points: 1 },
    { keywords: ["refined", "maida"], points: 1 }
  ];

  deductionRules.forEach(rule => {
    if (ingredients.some(i => rule.keywords.some(k => i.includes(k)))) {
      score -= rule.points;
    }
  });

  return Math.max(1, Math.min(score, 10));
};

export const getGrade = (score) => {
  if (score >= 9) return { grade: "A", meaning: "Excellent" };
  if (score >= 7) return { grade: "B", meaning: "Good" };
  if (score >= 5) return { grade: "C", meaning: "Moderate" };
  if (score >= 3) return { grade: "D", meaning: "Poor" };
  return { grade: "E", meaning: "Harmful" };
};
