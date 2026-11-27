
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import CourseVideo from "./pages/CourseVideo";
import Admin from "./pages/Admin";
import Certificate from "./pages/certificate";
import Certificates from "./pages/Certificates";
import MyEnrollments from "./pages/MyEnrollments";
import ForgotPassword from "./pages/ForgotPassword";

// Home Redirect
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/dashboard" replace />;
}

// Main App
export default function App() {
  return (
    <Routes>

      {/* Home */}
      <Route path="/" element={<HomeRedirect />} />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      {/* Protected Student Routes */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* All Courses */}
        <Route
          path="/courses"
          element={<Courses />}
        />

        {/* Individual Course Details */}
        <Route
          path="/courses/:id"
          element={<CourseVideo />}
        />

        {/* My Enrollments */}
        <Route
          path="/enrollments"
          element={<MyEnrollments />}
        />

        {/* My Certificates List */}
        <Route
          path="/certificates"
          element={<Certificates />}
        />

        {/* Individual Certificate */}
        <Route
          path="/certificates/:id"
          element={<Certificate />}
        />

      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Admin />} />
      </Route>

      {/* Invalid Routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}
