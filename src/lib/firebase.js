// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
// Your web app's Firebase configuration

const firebaseConfig = {

  apiKey: "AIzaSyDc3JVVkyDZyecP6NObygHEBrrxK4C1Pzs",

  authDomain: "lumpfish-chat.firebaseapp.com",

  projectId: "lumpfish-chat",

  storageBucket: "lumpfish-chat.firebasestorage.app",

  messagingSenderId: "865269309437",

  appId: "1:865269309437:web:c6f698b86f4446d5900394"

};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth()
export const db = getFirestore()