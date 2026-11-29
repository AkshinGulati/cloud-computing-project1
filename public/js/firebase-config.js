import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// >>> PASTE YOUR firebaseConfig HERE (Firebase Console > Project settings > Your apps) <<<
const firebaseConfig = {
  apiKey: "AIzaSyCJbczEhbspbx13Fix36B-5G3xcc4yAJg4",
  authDomain: "campus-services-e416e.firebaseapp.com",
  projectId: "campus-services-e416e",
  storageBucket: "campus-services-e416e.firebasestorage.app",
  messagingSenderId: "865587660503",
  appId: "1:865587660503:web:582baf5edf3ff89214d292"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
