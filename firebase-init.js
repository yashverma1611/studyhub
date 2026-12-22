import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-storage.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyARagYTHHDl-9XkWQhGD_2orqBOKx8KHxY',
  authDomain: 'study-tracker-75137.firebaseapp.com',
  projectId: 'study-tracker-75137',
  storageBucket: 'study-tracker-75137.firebasestorage.app',
  messagingSenderId: '855042461100',
  appId: '1:855042461100:web:50ec1bc6f9858f88ed7e09',
};

export const fbApp = initializeApp(firebaseConfig);
export const auth = getAuth(fbApp);
export const db = getFirestore(fbApp);
export const storage = getStorage(fbApp);

export function isAdminRoute() {
  return window.location.hash === '#admin-portal' || window.location.hash === '#admin';
}
