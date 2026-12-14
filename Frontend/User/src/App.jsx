import { useEffect } from "react";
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
import HelpCenter from "./pages/info/HelpCenter";
import FAQ from "./pages/info/FAQ";
import ContactSupport from "./pages/info/ContactSupport";
import HowItWorks from "./pages/info/HowItWorks";
import PrivacyPolicy from "./pages/info/PrivacyPolicy";
import TermsAndConditions from "./pages/info/TermsAndConditions";
import CookiePolicy from "./pages/info/CookiePolicy";
import Disclaimer from "./pages/info/Disclaimer";
import NotFound from "./pages/info/NotFound";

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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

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
        <Route path="/register" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/help-center" element={<HelpCenter />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact-support" element={<ContactSupport />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/cookie-policy" element={<CookiePolicy />} />
        <Route path="/disclaimer" element={<Disclaimer />} />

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

        {/* 404 Fallback */}
        <Route path="*" element={<NotFound />} />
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
