import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import BuyCars from "./pages/BuyCars";
import SellCar from "./pages/SellCars";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import CarDetail from "./pages/CarDetails";
import Dashboard from "./pages/dashboard/Dashboard";

const AppLayout = () => {
  const location = useLocation();

  // Dashboard page par Navbar aur Footer hide rahenge
  const isDashboard = location.pathname.startsWith("/user/dashboard");

  return (
    <>
      {!isDashboard && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/buy-cars" element={<BuyCars />} />
        <Route path="/sell-car" element={<SellCar />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/car/:id" element={<CarDetail />} />

        <Route path="/login" element={<Login />} />

        <Route path="/user/dashboard" element={<Dashboard />} />
      </Routes>

      {!isDashboard && <Footer />}
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;