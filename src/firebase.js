// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // <-- YOU WERE MISSING THIS LINE
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDiYTcgJVa7HG0j6l2ywx_gv7_Jq1_scDU",
  authDomain: "web-engineering2025.firebaseapp.com",
  projectId: "web-engineering2025",
  storageBucket: "web-engineering2025.firebasestorage.app",
  messagingSenderId: "32031465586",
  appId: "1:32031465586:web:bb25b321b40c7efc92e2eb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);