
  // Import Firebase functions from v12 CDN
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-analytics.js";
  import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
  import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

  // Firebase config
  const firebaseConfig = {
    apiKey: "AIzaSyATdnOz_rsSRN7njtqEj9AbGAsqCkOxy-M",
    authDomain: "shopsmart-withadi.firebaseapp.com",
    projectId: "shopsmart-withadi",
    storageBucket: "shopsmart-withadi.firebasestorage.app",
    messagingSenderId: "479630921912",
    appId: "1:479630921912:web:e4f88067573d2f59e6244d",
    measurementId: "G-NETFM2S2BR"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
  const auth = getAuth(app);
  const db = getFirestore(app);

  // Make Firebase globally available
  window.firebaseApp = app;
  window.firebaseAnalytics = analytics;
  window.firebaseAuth = auth;
  window.firebaseDB = db;

import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

// Password reset logic
document.getElementById("forgot-password-link")?.addEventListener("click", () => {
  document.getElementById("reset-password-section").style.display = "block";
});

document.getElementById("send-reset-link")?.addEventListener("click", async () => {
  const email = document.getElementById("reset-email").value;
  const messageEl = document.getElementById("reset-message");

  if (!email) {
    messageEl.textContent = "Please enter your email.";
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    messageEl.style.color = "green";
    messageEl.textContent = "Reset link sent! Check your email.";
  } catch (error) {
    messageEl.style.color = "red";
    messageEl.textContent = "Error: " + error.message;
  }
});
