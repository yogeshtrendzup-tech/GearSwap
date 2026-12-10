import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CarFront,
  Users,
  MessageSquare,
  Tags,
  ChartNoAxesCombined,
  CreditCard,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ChevronRight,
} from "lucide-react";

import "./AdminLayout.css";
import { adminRequest } from "./utils/adminApi";
import { useAdminToast } from "./context/AdminToastContext";
import DateTime from "./components/DateTime/DateTime";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useAdminToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Manage Cars",
      path: "/admin/cars",
      icon: CarFront,
    },
    {
      name: "Manage Users",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Manage Enquiries",
      path: "/admin/enquiries",
      icon: MessageSquare,
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      name: "Analytics",
      path: "/admin/analytics",
      icon: ChartNoAxesCombined,
    },
    {
      name: "Packages & Payments",
      path: "/admin/packages-payments",
      icon: CreditCard,
    },
  ];

  const handleLogout = async () => {
    try {
      await adminRequest("/admin/logout", { method: "POST" });
      toast?.info("Admin logged out.");
    } catch {
      // ignore
    } finally {
      navigate("/admin/login");
    }
  };

  const handleNavigation = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <div className="admin-layout">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>

        {/* Logo */}
        <div className="admin-logo">
          <h2>
            Gear<span>Swap</span>
          </h2>

          <button
            className="admin-close-btn"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="admin-sidebar-label">
          ADMIN PANEL
        </div>

        {/* Navigation */}
        <nav className="admin-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              location.pathname === item.path;

            return (
              <button
                key={item.name}
                className={`admin-nav-item ${
                  isActive ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.path)}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {isActive && <ChevronRight size={16} />}
              </button>
            );
          })}
        </nav>

        {/* Bottom Menu */}
        <div className="admin-sidebar-bottom">

          {/* <button
            className="admin-nav-item"
            onClick={() => handleNavigation("/admin/profile")}
          >
            <UserRound size={19} />
            <span>Admin Profile</span>
          </button> */}

          {/* <button
            className="admin-nav-item"
            onClick={() => handleNavigation("/admin/settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button> */}

          <button
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">

        {/* Navbar */}
        <header className="admin-navbar">

          <div className="admin-navbar-left">

            <button
              className="admin-menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            {/* <div className="admin-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search anything..."
              />
            </div> */}

          </div>
 
          <div className="admin-navbar-right">

            <DateTime />

            {/* <button className="admin-notification">
              <Bell size={20} />
              <span></span>
            </button> */}

            <div className="admin-user-info">
              <div className="admin-avatar">
                A
              </div>

              <div>
                <h4>Admin</h4>
                {/* <p>Super Admin</p> */}
              </div>
            </div>

          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="admin-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;