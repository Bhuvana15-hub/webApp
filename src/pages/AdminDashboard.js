import React, { useEffect, useState } from "react";
import { db } from "../firebase/firebase";
import { collection, getDocs } from "firebase/firestore";
import Navbar from "../components/Navbar";

function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);

    const fetchAllData = async () => {
        const userSnapshot = await getDocs(collection(db, "users"));
        const jobSnapshot = await getDocs(collection(db, "jobs"));
        const appSnapshot = await getDocs(collection(db, "applications"));

        setUsers(userSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setJobs(jobSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setApplications(appSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar title="Admin Dashboard" />

            <div className="p-8">

                {/* Statistics Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-white p-6 rounded-xl shadow-md text-center">
                        <h3 className="text-gray-500">Total Users</h3>
                        <p className="text-3xl font-bold text-indigo-600 mt-2">
                            {users.length}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-md text-center">
                        <h3 className="text-gray-500">Total Jobs</h3>
                        <p className="text-3xl font-bold text-green-600 mt-2">
                            {jobs.length}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-md text-center">
                        <h3 className="text-gray-500">Total Applications</h3>
                        <p className="text-3xl font-bold text-red-600 mt-2">
                            {applications.length}
                        </p>
                    </div>
                </div>

                {/* Users Section */}
                <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    All Users
                </h2>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                    {users.map((user) => (
                        <div
                            key={user.id}
                            className="bg-white p-6 rounded-xl shadow-md"
                        >
                            <p className="font-semibold text-indigo-600">
                                {user.name}
                            </p>
                            <p className="text-gray-600 mt-1">{user.email}</p>
                            <p className="mt-2 text-sm bg-gray-200 inline-block px-3 py-1 rounded-full">
                                {user.role}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Jobs Section */}
                <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    All Jobs
                </h2>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {jobs.map((job) => (
                        <div
                            key={job.id}
                            className="bg-white p-6 rounded-xl shadow-md"
                        >
                            <h3 className="font-semibold text-indigo-600">
                                {job.title}
                            </h3>
                            <p className="text-gray-600 mt-1">{job.company}</p>
                            <p className="text-gray-500 text-sm mt-2">
                                {job.location} • {job.jobType}
                            </p>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}

export default AdminDashboard;