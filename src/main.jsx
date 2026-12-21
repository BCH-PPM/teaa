import React from 'react'
import { createRoot } from 'react-dom/client'
import Calculator from './Calculator'
import Admin from './Admin'
import { Grades, Tips, About, Privacy } from './Pages'
import './styles.css'

const ROUTES = { '/admin': Admin, '/grades': Grades, '/tips': Tips, '/about': About, '/privacy': Privacy }
const path = window.location.pathname.replace(/\/+$/, '') || '/'
const Screen = ROUTES[path] || Calculator

createRoot(document.getElementById('root')).render(
  <React.StrictMode><Screen /></React.StrictMode>
)
