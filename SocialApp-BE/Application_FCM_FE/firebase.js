
import { initializeApp } from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getAnalytics } from"https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
const firebaseConfig = {
  apiKey: "AIzaSyA0w5AQOLQpD69fbevx09nRrEEFitPAh_c",
  authDomain: "social-app-010.firebaseapp.com",
  projectId: "social-app-010",
  storageBucket: "social-app-010.firebasestorage.app",
  messagingSenderId: "93056896762",
  appId: "1:93056896762:web:cfc1c7ae21179f7a148343",
  measurementId: "G-WF7D8RHG16"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);


firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

export { messaging };

