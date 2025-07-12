import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getAnalytics } from "firebase/analytics"

export const firebaseConfig = {
  apiKey: "AIzaSyD95oJkYGsbzwZSMHFp3mdbUtkMJQMR124",
  authDomain: "fmacy-9a354.firebaseapp.com",
  projectId: "fmacy-9a354",
  storageBucket: "fmacy-9a354.firebasestorage.app",
  messagingSenderId: "187632516527",
  appId: "1:187632516527:web:36e81153ffc1c8ef4b435a",
  measurementId: "G-4VFJQ6NPWM",
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
let analytics

if (typeof window !== "undefined") {
  analytics = getAnalytics(app)
}

export { db, analytics }

