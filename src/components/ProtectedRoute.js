import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import { doc, getDoc } from "firebase/firestore";

function ProtectedRoute({ children, requiredRole }) {
    const [loading, setLoading] = useState(true);
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        const checkAccess = async () => {
            const user = auth.currentUser;

            if (!user) {
                setAllowed(false);
                setLoading(false);
                return;
            }

            const userDoc = await getDoc(doc(db, "users", user.uid));

            if (userDoc.exists()) {
                const role = userDoc.data().role;

                if (role === requiredRole) {
                    setAllowed(true);
                } else {
                    setAllowed(false);
                }
            }

            setLoading(false);
        };

        checkAccess();
    }, [requiredRole]);

    if (loading) return <div className="p-10">Loading...</div>;

    if (!allowed) return <Navigate to="/" />;

    return children;
}

export default ProtectedRoute;