// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyDHMjAU2vdm6E2wQdqTiBK8jIY8UeuPZ7g",
    authDomain: "job-portal-60c32.firebaseapp.com",
    projectId: "job-portal-60c32",
    storageBucket: "job-portal-60c32.firebasestorage.app",
    messagingSenderId: "677646828094",
    appId: "1:677646828094:web:0d2ebb7d07527ef624076f",
    measurementId: "G-FVYD54MYL7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const analytics = getAnalytics(app);
export const db = getFirestore(app);