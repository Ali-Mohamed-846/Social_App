importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");



firebase.initializeApp({
  apiKey: "AIzaSyA0w5AQOLQpD69fbevx09nRrEEFitPAh_c",
  authDomain: "social-app-010.firebaseapp.com",
  projectId: "social-app-010",
  storageBucket: "social-app-010.firebasestorage.app",
  messagingSenderId: "93056896762",
  appId: "1:93056896762:web:cfc1c7ae21179f7a148343",
  measurementId: "G-WF7D8RHG16"
});

const messaging = firebase.messaging();

// ✅ Background Notifications
messaging.onBackgroundMessage((payload) => {
  console.log("[SW] Background message:", payload);

  const { data } = payload;
  self.registration.showNotification(
      data?.title || "New Notification",
    {
      body: data?.body || "You have a message",
      icon: "/firebase-logo.png"
    }
  );
});