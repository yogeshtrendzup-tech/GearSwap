import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Buy Cars", path: "/buy-cars" },
    { name: "Sell a Car", path: "/sell-car" },
    { name: "About Us", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header className="navbar">
      <div className="navbar-container">

        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <svg
            width="36"
            height="22"
            viewBox="0 0 42 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="logo-car-icon"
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

          <span>
            Gear<span className="logo-accent">Swap</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={closeMenu}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active-link" : ""}`
              }
            >
              <span className="nav-flip">
                <span className="nav-flip-front">
                  {link.name}
                </span>

                <span className="nav-flip-back" aria-hidden="true">
                  {link.name}
                </span>
              </span>
            </NavLink>
          ))}

          {/* Mobile Auth / Dashboard */}
          <div className="mobile-auth">
            {isAuthenticated ? (
              <Link
                to="/user/dashboard"
                onClick={closeMenu}
                className="mobile-login"
              >
                My Account
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="mobile-login"
              >
                Login
              </Link>
            )}
          </div>
        </nav>

        {/* Navbar Right */}
        <div className="navbar-right">

          {/* Login / Dashboard Button */}
          <div className="auth-buttons">
            {isAuthenticated ? (
              <Link to="/user/dashboard" className="register-btn">
                <span className="login-flip">
                  <span>My Account</span>
                  <span aria-hidden="true">My Account</span>
                </span>
              </Link>
            ) : (
              <Link to="/login" className="register-btn">
                <span className="login-flip">
                  <span>Login</span>
                  <span aria-hidden="true">Login</span>
                </span>
              </Link>
            )}
          </div>

          {/* Mobile Menu */}
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            type="button"
          >
            {menuOpen ? <X size={27} /> : <Menu size={27} />}
          </button>

        </div>
      </div>
    </header>
  );
};

export default Navbar;