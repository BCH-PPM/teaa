import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
import { getAuth } from 'firebase/auth'

// الصق هنا إعدادات مشروعك من Firebase Console
// (Project settings → Your apps → Web app → firebaseConfig)
const firebaseConfig = {
  apiKey: 'PASTE_API_KEY',
  authDomain: 'PASTE_PROJECT_ID.firebaseapp.com',
  databaseURL: 'https://PASTE_PROJECT_ID-default-rtdb.firebaseio.com',
  projectId: 'PASTE_PROJECT_ID',
  storageBucket: 'PASTE_PROJECT_ID.appspot.com',
  messagingSenderId: 'PASTE_SENDER_ID',
  appId: 'PASTE_APP_ID',
}

export const configured = !firebaseConfig.apiKey.startsWith('PASTE')
export const app = configured ? initializeApp(firebaseConfig) : null
export const db = configured ? getDatabase(app) : null
export const auth = configured ? getAuth(app) : null
