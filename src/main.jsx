import React from 'react'
import { createRoot } from 'react-dom/client'
import Calculator from './Calculator'
import Admin from './Admin'
import './styles.css'

const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>{isAdmin ? <Admin /> : <Calculator />}</React.StrictMode>
)
