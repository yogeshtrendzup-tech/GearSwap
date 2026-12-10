import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "./AdminLayout.jsx";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute.jsx";

import AdminLogin from "./pages/AdminLogin/AdminLogin.jsx";
import AdminDashboard from "./pages/Dashboard/AdminDashboard.jsx";
import ManageCars from "./pages/ManageCars/ManageCars";
import ManageUsers from "./pages/ManageUsers/ManageUsers";
import ManageEnquiries from "./pages/ManageEnquiries/ManageEnquiries";
import Categories from "./pages/Categories/Categories.jsx"
import Analytics from "./pages/Analytics/Analytics.jsx";
import PackagesPayments from "./pages/PackagesPayments/PackagesPayments.jsx";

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
      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute>
            <AdminLayout />
          </ProtectedAdminRoute>
        }
      >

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
        <Route path="packages-payments" element={<PackagesPayments />} />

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