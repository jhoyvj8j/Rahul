// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey:import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "soni-tiles-shop.firebaseapp.com",
  projectId: "soni-tiles-shop",
  storageBucket: "soni-tiles-shop.firebasestorage.app",
  messagingSenderId: "552541177697",
  appId: "1:552541177697:web:241fb0b0f03f4ac89e2720"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth=getAuth(app)
export {app,auth}