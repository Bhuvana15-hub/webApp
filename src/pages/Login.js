import React, { useState } from "react";
import {
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
} from "firebase/auth";
import {
    doc,
    getDoc,
    setDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { useNavigate, Link } from "react-router-dom";

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // ✅ Safe role redirect function
    const redirectBasedOnRole = async (user) => {
        try {
            const userRef = doc(db, "users", user.uid);
            const userDoc = await getDoc(userRef);

            if (!userDoc.exists()) {
                alert("User record not found. Please register again.");
                return;
            }

            const role = userDoc.data()?.role;

            if (!role) {
                alert("User role not defined.");
                return;
            }

            if (role === "admin") navigate("/admin");
            else if (role === "employer") navigate("/employer");
            else navigate("/jobseeker");

        } catch (error) {
            console.error("Role redirection error:", error);
        }
    };

    // ✅ Email login
    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const userCredential = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );
            await redirectBasedOnRole(userCredential.user);
        } catch (error) {
            console.error("Login error:", error);
            alert(error.message);
        }
    };

    // ✅ Google login (AUTO CREATE USER DOC IF NOT EXISTS)
    const handleGoogleLogin = async () => {
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            const userRef = doc(db, "users", user.uid);
            const userSnap = await getDoc(userRef);

            // If first-time Google login → create Firestore user
            if (!userSnap.exists()) {
                await setDoc(userRef, {
                    name: user.displayName || "No Name",
                    email: user.email,
                    role: "jobseeker", // default role
                    createdAt: new Date(),
                });
            }

            await redirectBasedOnRole(user);

        } catch (error) {
            console.error("Google login error:", error);
            alert(error.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-2xl shadow-lg w-96">
                <h2 className="text-3xl font-bold mb-6 text-center text-indigo-600">
                    Job Portal Login
                </h2>

                <form onSubmit={handleLogin} className="space-y-4">
                    <input
                        type="email"
                        placeholder="Email"
                        className="w-full border p-3 rounded-lg"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        className="w-full border p-3 rounded-lg"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold">
                        Login
                    </button>
                </form>

                <button
                    onClick={handleGoogleLogin}
                    className="w-full mt-4 bg-red-500 text-white py-3 rounded-lg font-semibold"
                >
                    Login with Google
                </button>

                <p className="mt-6 text-center text-sm">
                    Don’t have an account?{" "}
                    <Link to="/register" className="text-indigo-600 font-semibold">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Login;