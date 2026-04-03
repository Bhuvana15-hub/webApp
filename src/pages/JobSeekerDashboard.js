import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import {
    collection,
    getDocs,
    addDoc,
    query,
    where,
    onSnapshot
} from "firebase/firestore";
import Navbar from "../components/Navbar";

function JobSeekerDashboard() {

    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    // Fetch jobs normally (can make real-time later if needed)
    const fetchJobs = async () => {
        const snapshot = await getDocs(collection(db, "jobs"));
        const jobsList = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
        setJobs(jobsList);
    };

    // 🔥 Real-time listener for applications
    const listenToApplications = () => {

        if (!auth.currentUser) return;

        const q = query(
            collection(db, "applications"),
            where("jobSeekerId", "==", auth.currentUser.uid)
        );

        return onSnapshot(q, (snapshot) => {

            const myApps = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            setApplications(myApps);
        });
    };

    // 🔍 Multi-word intelligent search
    const filteredJobs = jobs.filter((job) => {

        const searchWords = searchTerm
            .toLowerCase()
            .split(" ")
            .filter(word => word !== "");

        return searchWords.every(word =>
            job.title.toLowerCase().includes(word) ||
            job.location.toLowerCase().includes(word) ||
            job.jobType.toLowerCase().includes(word)
        );
    });

    const handleApply = async (job) => {

        if (!auth.currentUser) return;

        const alreadyApplied = applications.find(
            (app) => app.jobId === job.id
        );

        if (alreadyApplied) {
            alert("You already applied for this job!");
            return;
        }

        await addDoc(collection(db, "applications"), {
            jobId: job.id,
            jobTitle: job.title,
            company: job.company,
            employerId: job.employerId,
            jobSeekerId: auth.currentUser.uid,
            status: "Pending",
            appliedAt: new Date(),
        });

        alert("Applied Successfully!");
    };

    useEffect(() => {

        fetchJobs();

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {

            if (!user) return;

            const q = query(
                collection(db, "applications"),
                where("jobSeekerId", "==", user.uid)
            );

            const unsubscribeApps = onSnapshot(q, (snapshot) => {

                const myApps = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));

                setApplications(myApps);
            });

            return () => unsubscribeApps();
        });

        return () => unsubscribeAuth();

    }, []);

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar title="Job Seeker Dashboard" />

            <div className="p-8">

                <div className="bg-white p-4 rounded-xl shadow-md mb-6">
                    <input
                        type="text"
                        placeholder="Search by title, location or job type..."
                        className="w-full border p-3 rounded-lg"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    Available Jobs
                </h2>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {filteredJobs.map((job) => (
                        <div key={job.id} className="bg-white p-6 rounded-xl shadow-md">

                            <h3 className="text-xl font-semibold text-indigo-600 mb-2">
                                {job.title}
                            </h3>

                            <p><strong>Company:</strong> {job.company}</p>
                            <p><strong>Location:</strong> {job.location}</p>
                            <p><strong>Type:</strong> {job.jobType}</p>
                            <p><strong>Salary:</strong> {job.salary}</p>

                            <button
                                onClick={() => handleApply(job)}
                                className="w-full mt-4 bg-indigo-600 text-white py-2 rounded-lg"
                            >
                                Apply
                            </button>

                        </div>
                    ))}

                </div>

                <h2 className="text-2xl font-bold mt-12 mb-6 text-gray-800">
                    My Applications
                </h2>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {applications.map((app) => (
                        <div key={app.id} className="bg-white p-6 rounded-xl shadow-md">
                            <h3 className="text-lg font-semibold">
                                {app.jobTitle}
                            </h3>
                            <p><strong>Company:</strong> {app.company}</p>
                            <p className="mt-2 font-semibold text-yellow-500">
                                Status: {app.status}
                            </p>
                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
}

export default JobSeekerDashboard;