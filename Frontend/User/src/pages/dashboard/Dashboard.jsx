import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CarFront,
  Heart,
  MessageSquare,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  Eye,
  ArrowRight,
  CheckCircle,
  ChevronRight,
  Pencil,
} from "lucide-react";

import MyListings from "./Mylistings/MyListing";
import MyFavorites from "./MyFavorites/MyFavorites";
import "./Dashboard.css";
import MyEnquiries from "./MyEnquiries/MyEnquiries";
import MyProfile from "./MyProfile/MyProfile";

const Dashboard = () => {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  // SIDEBAR MENU ITEMS
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Listings", icon: CarFront },
    { name: "My Favorites", icon: Heart },
    { name: "My Enquiries", icon: MessageSquare },
    { name: "My Profile", icon: UserRound },
   
  ];

  // DASHBOARD STATISTICS
  const stats = [
    {
      title: "My Listings",
      value: "03",
      icon: CarFront,
      className: "stat-yellow",
    },
    {
      title: "My Favorites",
      value: "08",
      icon: Heart,
      className: "stat-white",
    },
    {
      title: "My Enquiries",
      value: "05",
      icon: MessageSquare,
      className: "stat-white",
    },
    {
      title: "Total Views",
      value: "276",
      icon: Eye,
      className: "stat-yellow",
    },
  ];

  // RECENT LISTINGS
  const listings = [
    {
      id: 1,
      name: "Hyundai Creta SX",
      year: "2021",
      fuel: "Petrol",
      km: "42,000 km",
      price: "₹15.25 Lakh",
      status: "Active",
      views: 128,
      enquiries: 3,
      image:
        "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=500",
    },
    {
      id: 2,
      name: "Maruti Suzuki Swift VXI",
      year: "2020",
      fuel: "Petrol",
      km: "36,000 km",
      price: "₹6.10 Lakh",
      status: "Active",
      views: 92,
      enquiries: 2,
      image:
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=500",
    },
    {
      id: 3,
      name: "Honda City ZX",
      year: "2019",
      fuel: "Petrol",
      km: "58,000 km",
      price: "₹9.75 Lakh",
      status: "Sold",
      views: 56,
      enquiries: 0,
      image:
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500",
    },
  ];

  // QUICK ACTIONS
  const quickActions = [
    { title: "Post a Car", icon: CarFront, highlight: true },
    { title: "View Favorites", icon: Heart },
    { title: "Check Enquiries", icon: MessageSquare },
    { title: "Edit Profile", icon: UserRound },
    { title: "Account Settings", icon: Settings },
  ];

  // SIDEBAR NAVIGATION
  const handleMenuClick = (menuName) => {
    setActiveMenu(menuName);
    setSidebarOpen(false);
  };

  // QUICK ACTION NAVIGATION
  const handleQuickAction = (title) => {
    switch (title) {
      case "Post a Car":
        navigate("/sell-car");
        break;

      case "View Favorites":
        handleMenuClick("My Favorites");
        break;

      case "Check Enquiries":
        handleMenuClick("My Enquiries");
        break;

      case "Edit Profile":
        handleMenuClick("My Profile");
        break;

      case "Account Settings":
        handleMenuClick("Settings");
        break;

      default:
        break;
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="dashboard-container">

      {/* SIDEBAR */}
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        {/* LOGO */}
        <div className="dashboard-logo">
          <CarFront size={36} strokeWidth={2.5} />

          <h2>
            Gear<span>Swap</span>
          </h2>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        {/* USER PROFILE */}
        <div className="sidebar-profile">
          <div className="profile-image-wrapper">
            <img
              src="https://i.pravatar.cc/150?img=12"
              alt="User"
            />

            <span className="profile-edit-icon">
              <Pencil size={13} />
            </span>
          </div>

          <h3>Rahul Verma</h3>

          <span className="verified-badge">
            <CheckCircle size={14} />
            Verified User
          </span>
        </div>

        {/* SIDEBAR NAVIGATION */}
        <nav className="sidebar-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`sidebar-link ${
                  activeMenu === item.name ? "active" : ""
                }`}
                onClick={() => handleMenuClick(item.name)}
              >
                <Icon size={21} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* LOGOUT */}
        <div className="sidebar-logout">
          <button
            className="sidebar-link"
            onClick={handleLogout}
          >
            <LogOut size={21} />
            <span>Logout</span>
          </button>
        </div>

        {/* SIDEBAR DECORATION */}
        {/* <div className="sidebar-car-decoration">
          <CarFront size={110} />
        </div> */}
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOP NAVBAR */}
        <header className="dashboard-navbar">
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={25} />
          </button>

          <div className="navbar-right">
            <span className="dashboard-page-title">
              {activeMenu}
            </span>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <section className="dashboard-content">

          {/* =================================
              DASHBOARD HOME
          ================================= */}
          {activeMenu === "Dashboard" && (
            <>
              {/* WELCOME SECTION */}
              <div className="dashboard-welcome">
                <div>
                  <h1>
                    Welcome back, Rahul!
                  </h1>

                  <p>
                    Here's your GearSwap activity at a glance.
                  </p>
                </div>

                <button
                  className="post-car-btn"
                  onClick={() => navigate("/sell-car")}
                >
                  <Plus size={21} />
                  Post a Car
                </button>
              </div>

              {/* STATISTICS */}
              <div className="dashboard-stats">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      className={`stat-card ${stat.className}`}
                      key={index}
                    >
                      <div className="stat-icon">
                        <Icon size={25} />
                      </div>

                      <div className="stat-info">
                        <h2>{stat.value}</h2>
                        <p>{stat.title}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DASHBOARD GRID */}
              <div className="dashboard-grid">

                {/* RECENT LISTINGS */}
                <div className="dashboard-panel listings-panel">
                  <div className="panel-header">
                    <h2>Recent Listings</h2>

                    <button
                      className="view-all-btn"
                      onClick={() =>
                        handleMenuClick("My Listings")
                      }
                    >
                      View All <ArrowRight size={18} />
                    </button>
                  </div>

                  <div className="listings-container">
                    {listings.map((car) => (
                      <div
                        className="listing-item"
                        key={car.id}
                      >
                        <img
                          src={car.image}
                          alt={car.name}
                          className="listing-image"
                        />

                        <div className="listing-details">
                          <h3>{car.name}</h3>

                          <div className="listing-specs">
                            <span>{car.year}</span>
                            <span>{car.fuel}</span>
                            <span>{car.km}</span>
                          </div>

                          <h4>{car.price}</h4>
                        </div>

                        <span
                          className={`listing-status ${
                            car.status === "Sold"
                              ? "sold"
                              : "active-status"
                          }`}
                        >
                          {car.status}
                        </span>

                        <div className="listing-metric">
                          <Eye size={17} />
                          <span>{car.views} Views</span>
                        </div>

                        <div className="listing-metric">
                          <MessageSquare size={17} />
                          <span>
                            {car.enquiries} Enquiries
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* QUICK ACTIONS */}
                <div className="dashboard-panel quick-actions-panel">
                  <div className="panel-header">
                    <h2>Quick Actions</h2>
                  </div>

                  <div className="quick-actions-list">
                    {quickActions.map((action, index) => {
                      const Icon = action.icon;

                      return (
                        <button
                          key={index}
                          className={`quick-action ${
                            action.highlight
                              ? "highlight-action"
                              : ""
                          }`}
                          onClick={() =>
                            handleQuickAction(action.title)
                          }
                        >
                          <Icon size={22} />

                          <span>{action.title}</span>

                          <ChevronRight
                            size={20}
                            className="action-arrow"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* =================================
              MY LISTINGS
          ================================= */}
          {activeMenu === "My Listings" && <MyListings />}

          {/* =================================
              MY FAVORITES
          ================================= */}
          {activeMenu === "My Favorites" && <MyFavorites />}

          {/* =================================
              MY ENQUIRIES
          ================================= */}
          {activeMenu === "My Enquiries" && <MyEnquiries/>}

          {/* =================================
              MY PROFILE
          ================================= */}
          {activeMenu === "My Profile" && <MyProfile/>}

        </section>
      </main>

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

    </div>
  );
};

export default Dashboard;