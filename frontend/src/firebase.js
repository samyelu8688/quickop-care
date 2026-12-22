import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
const firebaseConfig = {
  apiKey: "AIzaSyD7-aMgnEjRsByPl_Ab8NmAzybRNlVt3KQ",
  authDomain: "quickop-care.firebaseapp.com",
  projectId: "quickop-care",
  storageBucket: "quickop-care.firebasestorage.app",
  messagingSenderId: "862929473846",
  appId: "1:862929473846:web:13df92ccd1813cfe59a397",
  measurementId: "G-F29X6VHJJK"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
