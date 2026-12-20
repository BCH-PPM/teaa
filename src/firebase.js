import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
import { getAuth } from 'firebase/auth'

// إعدادات مشروع Firebase: TEAA (teaa-8902f)
const firebaseConfig = {
  apiKey: 'AIzaSyApX23_xCm34D0G_Jl6QuQxwaKwgcWh13E',
  authDomain: 'teaa-8902f.firebaseapp.com',
  databaseURL: 'https://teaa-8902f-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'teaa-8902f',
  storageBucket: 'teaa-8902f.firebasestorage.app',
  messagingSenderId: '99178566580',
  appId: '1:99178566580:web:a251a4b9ac22e0d78418e1',
}

export const configured = true
export const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
export const auth = getAuth(app)
