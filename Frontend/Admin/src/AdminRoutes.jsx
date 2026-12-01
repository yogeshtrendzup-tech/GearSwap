import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "./AdminLayout.jsx";

import AdminLogin from "./pages/AdminLogin/AdminLogin.jsx";
import AdminDashboard from "./pages/Dashboard/AdminDashboard.jsx";
import ManageCars from "./pages/ManageCars/ManageCars";
import ManageUsers from "./pages/ManageUsers/ManageUsers";
import ManageEnquiries from "./pages/ManageEnquiries/ManageEnquiries";
import Categories from "./pages/Categories/Categories.jsx"
import Analytics from "./pages/Analytics/Analytics.jsx";

const AdminRoutes = () => {
  return (
    <Routes>

      {/* Default Route */}
      <Route
        path="/"
        element={<Navigate to="/admin/login" replace />}
      />

      {/* Admin Login */}
      <Route
        path="/admin/login"
        element={<AdminLogin />}
      />

      {/* Admin Layout */}
      <Route path="/admin" element={<AdminLayout />}>

        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        <Route
          path="dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="cars"
          element={<ManageCars />}
        />

        <Route
          path="users"
          element={<ManageUsers />}
        />

        <Route
          path="enquiries"
          element={<ManageEnquiries />}
        />  

        <Route path="categories" element={<Categories/>}/> 
        <Route path="analytics" element={<Analytics /> }/>

      </Route>

      {/* Invalid Routes */}
      <Route
        path="*"
        element={<Navigate to="/admin/login" replace />}
      />

    </Routes>
  );
};

export default AdminRoutes;