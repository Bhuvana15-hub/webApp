import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot
} from "firebase/firestore";
import Navbar from "../components/Navbar";

function EmployerDashboard() {

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [jobType, setJobType] = useState("Full Time");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState("");
  const [lastDate, setLastDate] = useState("");

  const [applications, setApplications] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [editingJobId, setEditingJobId] = useState(null);

  // 🔥 Real-time Applications
  useEffect(() => {

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {

      if (!user) return;

      const appQuery = query(
        collection(db, "applications"),
        where("employerId", "==", user.uid)
      );

      const jobQuery = query(
        collection(db, "jobs"),
        where("employerId", "==", user.uid)
      );

      const unsubscribeApps = onSnapshot(appQuery, (snapshot) => {
        const list = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setApplications(list);
      });

      const unsubscribeJobs = onSnapshot(jobQuery, (snapshot) => {
        const jobs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setMyJobs(jobs);
      });

      return () => {
        unsubscribeApps();
        unsubscribeJobs();
      };

    });

    return () => unsubscribeAuth();

  }, []);

  // POST OR UPDATE JOB
  const handlePostJob = async (e) => {
    e.preventDefault();

    if (!auth.currentUser) return;

    const jobData = {
      title,
      company,
      location,
      salary,
      jobType,
      description,
      skills,
      lastDate,
    };

    if (editingJobId) {

      await updateDoc(doc(db, "jobs", editingJobId), jobData);
      alert("Job Updated Successfully");
      setEditingJobId(null);

    } else {

      await addDoc(collection(db, "jobs"), {
        ...jobData,
        employerId: auth.currentUser.uid,
        createdAt: new Date(),
      });

      alert("Job Posted Successfully");
    }

    // Reset form
    setTitle("");
    setCompany("");
    setLocation("");
    setSalary("");
    setJobType("Full Time");
    setDescription("");
    setSkills("");
    setLastDate("");
  };

  const handleDeleteJob = async (jobId) => {
    const confirmDelete = window.confirm("Delete this job?");
    if (!confirmDelete) return;
    await deleteDoc(doc(db, "jobs", jobId));
  };

  const handleEditJob = (job) => {
    setEditingJobId(job.id);
    setTitle(job.title);
    setCompany(job.company);
    setLocation(job.location);
    setSalary(job.salary);
    setJobType(job.jobType);
    setDescription(job.description);
    setSkills(job.skills);
    setLastDate(job.lastDate);
  };

  const updateStatus = async (appId, newStatus) => {
    await updateDoc(doc(db, "applications", appId), {
      status: newStatus
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">

      <Navbar title="Employer Dashboard" />

      <div className="p-8">

        {/* Post Job Form */}
        <div className="bg-white p-8 rounded-2xl shadow-md mb-12">
          <h2 className="text-2xl font-bold mb-6 text-indigo-600">
            {editingJobId ? "Edit Job" : "Post a New Job"}
          </h2>

          <form onSubmit={handlePostJob} className="grid md:grid-cols-2 gap-4">

            <input type="text" placeholder="Job Title"
              className="border p-3 rounded-lg"
              value={title}
              onChange={(e) => setTitle(e.target.value)} required />

            <input type="text" placeholder="Company Name"
              className="border p-3 rounded-lg"
              value={company}
              onChange={(e) => setCompany(e.target.value)} required />

            <input type="text" placeholder="Location"
              className="border p-3 rounded-lg"
              value={location}
              onChange={(e) => setLocation(e.target.value)} required />

            <input type="text" placeholder="Salary"
              className="border p-3 rounded-lg"
              value={salary}
              onChange={(e) => setSalary(e.target.value)} />

            <select className="border p-3 rounded-lg"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}>
              <option>Full Time</option>
              <option>Part Time</option>
              <option>Internship</option>
              <option>Contract</option>
            </select>

            <input type="date"
              className="border p-3 rounded-lg"
              value={lastDate}
              onChange={(e) => setLastDate(e.target.value)} required />

            <textarea placeholder="Job Description"
              className="border p-3 rounded-lg md:col-span-2"
              value={description}
              onChange={(e) => setDescription(e.target.value)} required />

            <input type="text" placeholder="Skills Required"
              className="border p-3 rounded-lg md:col-span-2"
              value={skills}
              onChange={(e) => setSkills(e.target.value)} required />

            <button className="md:col-span-2 bg-indigo-600 text-white py-3 rounded-lg">
              {editingJobId ? "Update Job" : "Post Job"}
            </button>

          </form>
        </div>

        {/* Applications Section */}
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          Applications Received
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.map((app) => (
            <div key={app.id} className="bg-white p-6 rounded-xl shadow-md">

              <h3 className="text-lg font-semibold text-indigo-600">
                {app.jobTitle}
              </h3>

              <p>Status: {app.status}</p>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => updateStatus(app.id, "Shortlisted")}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg">
                  Shortlist
                </button>

                <button
                  onClick={() => updateStatus(app.id, "Rejected")}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg">
                  Reject
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* My Jobs Section */}
        <h2 className="text-2xl font-bold mt-12 mb-6 text-gray-800">
          My Posted Jobs
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myJobs.map((job) => (
            <div key={job.id} className="bg-white p-6 rounded-xl shadow-md">

              <h3 className="font-semibold text-indigo-600">
                {job.title}
              </h3>

              <p>{job.company}</p>
              <p>{job.location}</p>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => handleEditJob(job)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded">
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteJob(job.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded">
                  Delete
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default EmployerDashboard;