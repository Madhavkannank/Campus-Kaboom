import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
//Assuming you have these configured, if not, you can remove them.
import { signInWithPopup, signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";
import { auth, googleProvider, db } from "../services/firebaseConfig";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { BookOpen } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Redirect if already authenticated
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Only redirect if user is already authenticated, not on initial load
        setTimeout(() => {
          navigate("/dashboard");
        }, 100);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  // Placeholder for Google sign-in
  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // Optionally save user info to Firestore
      const user = result.user;
      const userDoc = doc(db, "users", user.uid);
      const docSnap = await getDoc(userDoc);
      if (!docSnap.exists()) {
        await setDoc(userDoc, {
          email: user.email,
          name: user.displayName,
          createdAt: new Date(),
        });
      }
      navigate("/dashboard");
    } catch (err) {
      alert("Google sign-in failed: " + err.message);
    }
  };

  // Email/password handler
  const handleEmailSignIn = async (e) => {
    e.preventDefault();
    if (email && password) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        navigate("/dashboard");
      } catch (err) {
        alert("Login failed: " + err.message);
      }
    } else {
      alert("Please enter email and password");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-4">
      <div className="w-full max-w-md bg-gray-800 border border-gray-700 shadow-2xl rounded-2xl p-8 space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            Welcome to CampusKaboom
          </h1>
          <p className="text-gray-400 mt-2">Sign in to continue your journey.</p>
        </div>

        <form onSubmit={handleEmailSignIn} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition duration-300 transform hover:scale-105 shadow-lg"
          >
            Sign In
          </button>
        </form>

        <div className="flex items-center justify-center space-x-4">
          <span className="h-px w-full bg-gray-600"></span>
          <span className="text-gray-500 font-medium">OR</span>
          <span className="h-px w-full bg-gray-600"></span>
        </div>

        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 bg-gray-700 border border-gray-600 py-3 rounded-lg text-gray-200 hover:bg-gray-600 transition duration-300"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="w-6 h-6"
          />
          <span className="font-medium">Sign in with Google</span>
        </button>
      </div>
    </div>
  );
}