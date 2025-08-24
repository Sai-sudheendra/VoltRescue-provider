import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Replace with your actual provider Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyAAyrEFXbkXBLdLL5GfC1uhKtwXtyxw2Co",
  authDomain: "provider-be5bb.firebaseapp.com",
  databaseURL: "https://provider-be5bb-default-rtdb.firebaseio.com",
  projectId: "provider-be5bb",
  storageBucket: "provider-be5bb.appspot.com",
  messagingSenderId: "369217308539",
  appId: "1:369217308539:android:15ed20e5b6899114845fde"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.getElementById("signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    alert("Provider account created successfully!");
    window.location.href = "index.html";
  } catch (error) {
    alert("Sign Up Failed: " + error.message);
    console.error(error);
  }
});

window.googleSignUp = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    alert("Signed in as: " + result.user.displayName);
    window.location.href = "index.html";
  } catch (error) {
    alert("Google Sign-In Failed: " + error.message);
    console.error("Google Sign-In Error:", error);
  }
};
