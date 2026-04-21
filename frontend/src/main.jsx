import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#16163e',
            color: '#e0e0eb',
            border: '1px solid #272760',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#8de619', secondary: '#06060f' },
          },
          error: {
            iconTheme: { primary: '#ff4757', secondary: '#06060f' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
