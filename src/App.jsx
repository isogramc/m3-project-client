import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom';
import IsPrivate from "./components/IsPrivate";
import IsAnon from "./components/IsAnon";

// Public site
import HomePage from "./pages/HomePage";
import BookingPage from './pages/BookingPage';
import BookingSuccessPage from './pages/BookingSuccessPage';
import MyBookingPage from './pages/MyBookingPage';
import JournalPage from './pages/JournalPage';
import ArticlePage from './pages/ArticlePage';
import GuestPortalPage from './pages/GuestPortalPage';

// Staff accounts
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

// Back office
import BackOfficeLayout from './components/backoffice/BackOfficeLayout';
import Overview from './pages/backoffice/Overview';
import Events from './pages/backoffice/Events';
import EventForm from './pages/backoffice/EventForm';
import EventDetail from './pages/backoffice/EventDetail';
import Bookings from './pages/backoffice/Bookings';
import JournalAdmin from './pages/backoffice/JournalAdmin';
import Staff from './pages/backoffice/Staff';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/book" element={<BookingPage />} />
      <Route path="/booking/success" element={<BookingSuccessPage />} />
      <Route path="/my-booking/:token" element={<MyBookingPage />} />
      <Route path="/journal" element={<JournalPage />} />
      <Route path="/journal/:slug" element={<ArticlePage />} />
      <Route path="/invite/:token" element={<GuestPortalPage />} />
      <Route path="/blog" element={<Navigate to="/journal" replace />} />

      <Route path="/login" element={<IsAnon><LoginPage /></IsAnon>} />
      <Route path="/signup" element={<IsAnon><SignUpPage /></IsAnon>} />
      <Route path="/forgot-password" element={<IsAnon><ForgotPasswordPage /></IsAnon>} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route path="/dashboard" element={<IsPrivate><BackOfficeLayout /></IsPrivate>}>
        <Route index element={<Overview />} />
        <Route path="events" element={<Events />} />
        <Route path="events/new" element={<EventForm />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="journal" element={<JournalAdmin />} />
        <Route path="staff" element={<Staff />} />
      </Route>
      <Route path="/create" element={<Navigate to="/dashboard/events/new" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
