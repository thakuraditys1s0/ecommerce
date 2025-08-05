// auth.js
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const auth = window.firebaseAuth;
const provider = new GoogleAuthProvider();

let isLoginMode = true;

const form = document.getElementById("auth-form");
const toggleLink = document.getElementById("toggle-link");
const toggleText = document.getElementById("toggle-text");
const formTitle = document.getElementById("form-title");
const extraField = document.getElementById("extra-field");
const submitBtn = document.getElementById("submit-btn");
const errorMsg = document.getElementById("error-msg");
const googleLoginBtn = document.getElementById("google-login-btn");

toggleLink.addEventListener("click", (e) => {
  e.preventDefault();
  isLoginMode = !isLoginMode;

  if (isLoginMode) {
    formTitle.textContent = "Login to ShopSmart";
    submitBtn.textContent = "Login";
    toggleText.innerHTML = `Don't have an account? <a href="#" id="toggle-link">Sign Up</a>`;
    extraField.style.display = "none";
  } else {
    formTitle.textContent = "Create your ShopSmart Account";
    submitBtn.textContent = "Sign Up";
    toggleText.innerHTML = `Already have an account? <a href="#" id="toggle-link">Login</a>`;
    extraField.style.display = "block";
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorMsg.textContent = "";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const displayName = document.getElementById("displayName")?.value.trim();

  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = "index.html";
    } else {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(userCredential.user, { displayName });
      }
      window.location.href = "index.html";
    }
  } catch (err) {
    errorMsg.textContent = err.message;
  }
});

googleLoginBtn.addEventListener("click", async () => {
  try {
    await signInWithPopup(auth, provider);
    window.location.href = "index.html";
  } catch (err) {
    errorMsg.textContent = err.message;
  }
});
