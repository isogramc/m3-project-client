import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from "@material-tailwind/react";
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProviderWrapper } from "./context/auth.context";
import axios from "axios";

// Send the login token with every API request so protected routes work.
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token && config.url?.startsWith(import.meta.env.VITE_API_URL)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
    <Router>
     <AuthProviderWrapper>
      <App />
     </AuthProviderWrapper>
    </Router>
    </ThemeProvider>
  </StrictMode>,
)
