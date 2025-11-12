// firebase/config.ts
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// ✅ SUAS CONFIGURAÇÕES CORRETAS - USE ESTAS!
const firebaseConfig = {
  apiKey: "AIzaSyBKaKuuAvpE2FC9Rqs5Rs-uPxBbBJRt9iw",
  authDomain: "projeto-faculdade-14210.firebaseapp.com",
  projectId: "projeto-faculdade-14210",
  storageBucket: "projeto-faculdade-14210.firebasestorage.app",
  messagingSenderId: "310852548573",
  appId: "1:310852548573:web:eb48fab7b5e91c39282834",
  measurementId: "G-VXB5Q98V09"
};

// ✅ CORREÇÃO DO ERRO DE APP DUPLICADA
let app;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;