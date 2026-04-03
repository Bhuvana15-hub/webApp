import React from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";

function Navbar({ title }) {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await signOut(auth);
        navigate("/");
    };

    return (
        <div className="bg-indigo-600 text-white px-8 py-4 flex justify-between items-center shadow-md">
            <h1 className="text-2xl font-bold">{title}</h1>

            <button
                onClick={handleLogout}
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
            >
                Logout
            </button>
        </div>
    );
}

export default Navbar;