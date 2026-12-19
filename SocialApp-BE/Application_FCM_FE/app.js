import { messaging } from "./firebase.js";

const VAPID_KEY = "BNqD0wg6alREEe5yd4rkLcfZEx6qr6-rmvE-lCL_pbKr0iq10fDz9uGde5i7LGyXo-9weQeeNRmg3-af-E7nduA";
const BACKEND_URL = "http://localhost:3000/";
const userId = "6a1c6bbf565bc3205e41a199";
const userToken =localStorage.getItem('token')

let serviceWorkerRegistration = null;

// ✅ Register Service Worker
async function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    serviceWorkerRegistration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    console.log("✅ Service Worker registered", serviceWorkerRegistration);
  }
}
registerServiceWorker();

// ✅ Get Token
async function getFcmToken() {
  try {
    const permission = await Notification.requestPermission();
    console.log("Permission:", permission);

    if (permission !== "granted") {
      alert("Permission denied");
      return;
    }

    const token = await messaging.getToken({
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration,
    });

    console.log("🔥 TOKEN:", token);

    $("#tokenBox").val(token);
    $("#status").html(`<span class="text-success">Token generated</span>`);

   $.ajax({
    url: BACKEND_URL + "api/users/save-token",
    method: "POST",
    contentType: "application/json",

    headers: {
        Authorization: `Bearer ${userToken}`
    },

    data: JSON.stringify({
        fcmToken: token,
        userId
    }),

    success: () => {
        $("#status").html(
            `<span class="text-success">Token saved</span>`
        );
    },

    error: () => {
    $("#status").html(`<span class="text-danger">Failed to save token</span>`);
  }
});
  } catch (err) {
    console.error(err);
  }
}

$("#getTokenBtn").click(getFcmToken);

// ✅ Foreground Notifications (IMPORTANT)
messaging.onMessage((payload) => {
  console.log("📩 Foreground message:", payload);

  if (Notification.permission === "granted") {
    const { data } = payload;
    new Notification(data?.title || "New Notification", {
      body: data?.body || "You have a message",
      icon: "/firebase-logo.png"
    });
  }
});

// ✅ Send Notification                                       
$("#sendTestBtn").click(() => {
  const token = $("#tokenBox").val();

  if (!token) return alert("Token is empty!");

  setTimeout(()=>{
    $.ajax({
      url: BACKEND_URL + "api/users/send-notification",
      method: "POST",
      contentType: "application/json",
      headers:{
        authorization: `Bearer ${userToken}`
      },
      data: JSON.stringify({ title: "Test Notification", body: "This is a test notification" }),
      success: () => {
        $("#status").html(`<span class="text-success">Notification sent</span>`);
      },
      error: () => {
        $("#status").html(`<span class="text-danger">Failed</span>`);
      }
    });
  }, 3000)
});

