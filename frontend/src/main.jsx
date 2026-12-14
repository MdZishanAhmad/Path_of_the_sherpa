import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { SiteProvider } from './SiteContext.jsx'
import './styles.css'
import './extra.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <SiteProvider><App /></SiteProvider>
  </BrowserRouter>,
)
