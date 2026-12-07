import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyCsqswyKDg9IOoMJ2Kh4noAQcnLNx0a0Kw",
  authDomain: "akuntansi-unm.firebaseapp.com",
  projectId: "akuntansi-unm",
  storageBucket: "akuntansi-unm.firebasestorage.app",
  messagingSenderId: "66691009117",
  appId: "1:66691009117:web:5ed0178f322a0e0b5b1bb4",
  measurementId: "G-Q7TXH8FP7N",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
