// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// IMPORTANT: You need to add a "Web App" to your Firebase project in the Firebase Console
// to get these values (apiKey, authDomain, etc.)
// Go to Project Settings -> General -> Your apps -> Add app (Web)
const firebaseConfig = {
  apiKey: "AIzaSyDfsAsNhSu66VbQKT_AB5Fl0o0pSyqRPaE",
  authDomain: "wapp-26580.firebaseapp.com",
  projectId: "wapp-26580",
  storageBucket: "wapp-26580.firebasestorage.app",
  messagingSenderId: "300516995119",
  appId: "1:300516995119:web:c7851cfc46509d2658d6da",
  measurementId: "G-X7ES1X1CLW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
