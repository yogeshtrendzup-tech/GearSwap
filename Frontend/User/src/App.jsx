import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { AuthProvider } from "./context/AuthContext";
import { DashboardProvider } from "./context/DashboardContext";
import ProtectedUserRoute from "./components/ProtectedUserRoute";
import UserLayout from "./layouts/UserLayout";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import BuyCars from "./pages/BuyCars";
import SellCar from "./pages/SellCars";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import CarDetail from "./pages/CarDetails";

import Dashboard from "./pages/dashboard/Dashboard";
import MyProfile from "./pages/dashboard/MyProfile/MyProfile";
import MyListing from "./pages/dashboard/Mylistings/MyListing";
import DashboardSellCar from "./pages/dashboard/SellCars";
import MyFavorites from "./pages/dashboard/MyFavorites/MyFavorites";
import MyEnquiries from "./pages/dashboard/MyEnquiries/MyEnquiries";
import Notifications from "./pages/dashboard/Notifications/Notifications";
import BuyCredits from "./pages/dashboard/BuyCredits/BuyCredits";

const AppLayout = () => {
  const location = useLocation();

  // Hide public Navbar and Footer on all /user/* dashboard routes
  const isDashboard = location.pathname.startsWith("/user");

  return (
    <>
      {!isDashboard && <Navbar />}

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/buy-cars" element={<BuyCars />} />
        <Route path="/sell-car" element={<SellCar />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/car/:id" element={<CarDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected User Dashboard Routes */}
        <Route
          path="/user"
          element={
            <ProtectedUserRoute>
              <UserLayout />
            </ProtectedUserRoute>
          }
        >
          <Route index element={<Navigate to="/user/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="listings" element={<MyListing />} />
          <Route path="sell-car" element={<DashboardSellCar />} />
          <Route path="favourites" element={<MyFavorites />} />
          <Route path="enquiries" element={<MyEnquiries />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="buy-credits" element={<BuyCredits />} />
        </Route>
      </Routes>

      {!isDashboard && <Footer />}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <DashboardProvider>
        <BrowserRouter>
          <AppLayout />
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="dark"
          />
        </BrowserRouter>
      </DashboardProvider>
    </AuthProvider>
  );
}

export default App;
