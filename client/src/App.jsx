import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/Student/Dashboard';
import StudentRooms from './pages/Student/RoomAvailability';
import StudentComplaints from './pages/Student/Complaints';
import StudentMess from './pages/Student/MessFeedback';
import StudentVisitors from './pages/Student/Visitors';
import StudentProfile from './pages/Student/Profile';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminRooms from './pages/Admin/Rooms';
import AdminComplaints from './pages/Admin/Complaints';
import AdminMess from './pages/Admin/MessFeedback';
import AdminVisitors from './pages/Admin/Visitors';
import AdminProfile from './pages/Admin/Profile';

// Shared Layout Wrapper for authenticated sections
const Layout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-darkBg text-slate-100 font-sans antialiased overflow-hidden">
      <Sidebar />
      {children}
    </div>
  );
};

// Root Router Redirect Helper
const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student Protected Routes */}
          <Route 
            path="/student" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout><StudentDashboard /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/rooms" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout><StudentRooms /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/complaints" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout><StudentComplaints /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/mess" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout><StudentMess /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/visitors" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout><StudentVisitors /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student/profile" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout><StudentProfile /></Layout>
              </ProtectedRoute>
            } 
          />

          {/* Admin Protected Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout><AdminDashboard /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/rooms" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout><AdminRooms /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/complaints" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout><AdminComplaints /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/mess" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout><AdminMess /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/visitors" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout><AdminVisitors /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/profile" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout><AdminProfile /></Layout>
              </ProtectedRoute>
            } 
          />

          {/* Root Redirect Route */}
          <Route path="/" element={<RootRedirect />} />
          
          {/* Catch-all Wildcard Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
