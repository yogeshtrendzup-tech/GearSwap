import React, { useState, useRef, useEffect } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  CarFront,
  PlusCircle,
  Heart,
  MessageSquare,
  Bell,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ExternalLink,
  CheckCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { useDashboard } from "../context/DashboardContext";
import { DEFAULT_AVATAR } from "../utils/formatters";
import "./UserLayout.css";

const UserLayout = () => {
  const { user, logout } = useAuth();
  const { unreadNotificationsCount } = useDashboard();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

  const navItems = [
    { name: "Dashboard", path: "/user/dashboard", icon: LayoutDashboard },
    { name: "My Profile", path: "/user/profile", icon: UserRound },
    { name: "My Listings", path: "/user/listings", icon: CarFront },
    { name: "Sell a Car", path: "/user/sell-car", icon: PlusCircle },
    { name: "Buy Credits", path: "/user/buy-credits", icon: CreditCard },
    { name: "My Favourites", path: "/user/favourites", icon: Heart },
    { name: "My Enquiries", path: "/user/enquiries", icon: MessageSquare },
    {
      name: "Notifications",
      path: "/user/notifications",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
  ];

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target)
      ) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.info("You have been logged out.");
    navigate("/login");
  };

  const closeSidebar = () => setSidebarOpen(false);

  const firstName = user?.name?.split(" ")[0] || "Driver";

  return (
    <div className="gs-user-layout">
      {sidebarOpen && (
        <div
          className="gs-sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`gs-user-sidebar ${sidebarOpen ? "open" : ""}`}
        aria-label="User Dashboard Navigation"
      >
        <div className="gs-sidebar-top">
          <Link to="/" className="gs-sidebar-logo" onClick={closeSidebar}>
            <svg
              width="34"
              height="22"
              viewBox="0 0 42 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3 16C5.5 10.5 11.5 6.5 19.5 6.5C26.5 6.5 31.5 9.5 35.5 14.5H39"
                stroke="#ffc900"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M9 14.5C12.5 11.5 16.5 10 21.5 10C25.5 10 29 11.5 32 14.5"
                stroke="#ffc900"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="gs-logo-text">
              Gear<span>Swap</span>
            </span>
          </Link>

          <button
            type="button"
            className="gs-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* USER MINI CARD */}
        <div className="gs-sidebar-user">
          <img
            src={user?.avatar || DEFAULT_AVATAR}
            alt={user?.name || "User"}
          />
          <div className="gs-sidebar-user-info">
            <p className="gs-sidebar-user-name">{user?.name || "User"}</p>
            <span className="gs-sidebar-verified">
              <CheckCircle size={12} />
              Verified Member
            </span>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="gs-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `gs-nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span className="gs-nav-label">{item.name}</span>
                {item.badge > 0 && (
                  <span className="gs-nav-badge">{item.badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* LOGOUT */}
        <div className="gs-sidebar-footer">
          <button
            type="button"
            className="gs-nav-item gs-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span className="gs-nav-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="gs-user-main">
        {/* HEADER */}
        <header className="gs-user-header">
          <div className="gs-header-left">
            <button
              type="button"
              className="gs-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>

            <div className="gs-header-welcome">
              <h2>Welcome back, {firstName}</h2>
              <p>{todayFormatted}</p>
            </div>
          </div>

          <div className="gs-header-right">
            <Link
              to="/user/notifications"
              className="gs-header-bell"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={20} />
              {unreadNotificationsCount > 0 && (
                <span className="gs-bell-dot">{unreadNotificationsCount}</span>
              )}
            </Link>

            <div className="gs-account-dropdown" ref={accountMenuRef}>
              <button
                type="button"
                className="gs-account-trigger"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
              >
                <img
                  src={user?.avatar || DEFAULT_AVATAR}
                  alt={user?.name || "User"}
                />
                <div className="gs-account-meta">
                  <span className="gs-account-name">
                    {user?.name || "User"}
                  </span>
                  <span className="gs-account-role">Member Account</span>
                </div>
                <ChevronDown size={16} />
              </button>

              {accountMenuOpen && (
                <div className="gs-account-menu">
                  <Link
                    to="/user/profile"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <UserRound size={16} />
                    My Profile
                  </Link>
                  <Link
                    to="/user/listings"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <CarFront size={16} />
                    My Listings
                  </Link>
                  <Link to="/" onClick={() => setAccountMenuOpen(false)}>
                    <ExternalLink size={16} />
                    Back to Marketplace
                  </Link>
                  <div className="gs-account-divider" />
                  <button
                    type="button"
                    className="gs-menu-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="gs-user-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
