import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

console.log('%c🔥📚 Boulder Gets Lit', 'font-size:20px; font-weight:bold; color:#2C4B3B;', '\nSnooping in the console? That tracks. You probably skimmed the book too.');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
