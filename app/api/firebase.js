// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCkHuWbQuRXNL4vJ4nUIEIQbZy-gQ1mpCg",
  authDomain: "reapnsow-3418e.firebaseapp.com",
  projectId: "reapnsow-3418e",
  storageBucket: "reapnsow-3418e.firebasestorage.app",
  messagingSenderId: "64631784590",
  appId: "1:64631784590:web:157fdd16e1daefd576b5df",
  measurementId: "G-HQ6C86NN28"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app)