import app, { auth, db, storage } from "./firebase";
import { getApp } from "firebase/app";

export function testFirebaseSetup() {
  try {
    const initializedApp = getApp();

    console.log("Firebase initialized successfully!");
    console.log("Project ID:", initializedApp.options.projectId);
    console.log("Authentication initialized:", !!auth);
    console.log("Firestore initialized:", !!db);
    console.log("Storage initialized:", !!storage);

    return initializedApp.options.projectId;
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    throw error;
  }
}