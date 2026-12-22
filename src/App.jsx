import './App.css'
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import IsPrivate from "./components/IsPrivate";
import IsAnon from "./components/IsAnon";
import HomePage from "./pages/HomePage";
import Dashboard from "./pages/Dashboard";
import Blog from "./pages/Blog";
import EventCreatePage from "./pages/EventCreatePage";
import { Routes, Route } from 'react-router';
import BookingPage from './pages/BookingPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import MyBookingPage from './pages/MyBookingPage';
import BookingSuccessPage from './pages/BookingSuccessPage';

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<IsPrivate><EventCreatePage /></IsPrivate>} />
        <Route path="/dashboard" element={<IsPrivate><Dashboard /></IsPrivate>} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/login" element={<IsAnon><LoginPage /></IsAnon>} />
        <Route path="/signup" element={<IsAnon><SignUpPage /></IsAnon>} />
        <Route path="/forgot-password" element={<IsAnon><ForgotPasswordPage /></IsAnon>} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/my-booking/:token" element={<MyBookingPage />} />
        <Route path="/booking/success" element={<BookingSuccessPage />} />
      </Routes>
    </>
  )
}

export default App
