import fetch from "node-fetch";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};


const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 🚀 Fetch products from OpenFoodFacts India
const response = await fetch("https://world.openfoodfacts.org/country/india.json?page_size=100000");
const data = await response.json();

for (const p of data.products) {
  if (!p.code || !p.product_name) continue;

  const formatted = {
    brand: p.brands || "Unknown",
    name: p.product_name,
    variants: ["Standard"],
    ingredients: p.ingredients_text?.split(",").map(i => i.trim()) || [],
    packaging: p.packaging || "unknown",
    image: p.image_url || "",
    code: p.code
  };

  const ref = doc(db, "products", formatted.code);
  await setDoc(ref, formatted);
  console.log(`✅ Uploaded: ${formatted.name} (${formatted.code})`);
}
