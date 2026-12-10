import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CarFront,
} from "lucide-react";

import "./AdminLogin.css";
import { adminRequest } from "../../utils/adminApi";
import { useAdminToast } from "../../context/AdminToastContext";

const AdminLogin = () => {
  const navigate = useNavigate();
  const toast = useAdminToast();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await adminRequest("/admin/login", {
        method: "POST",
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      if (data.success) {
        toast?.success("Admin login successful!");
        navigate("/admin/dashboard");
      }
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      {/* Left Section */}
      <div className="admin-login-left">

        <div className="admin-login-brand">
          <div className="admin-brand-icon">
            <CarFront size={27} />
          </div>

          <span>
            Gear<span>Swap</span>
          </span>
        </div>

        <div className="admin-login-content">

          <span className="admin-welcome-tag">
            ADMIN CONTROL PANEL
          </span>

          <h1>
            Manage your
            <br />
            marketplace with
            <br />
            <span>confidence.</span>
          </h1>

          <p>
            Welcome to the GearSwap administration portal.
            Manage listings, users, enquiries and marketplace
            performance from one place.
          </p>

          <div className="admin-login-features">

            <div>
              <ShieldCheck size={20} />
              <span>Secure Admin Access</span>
            </div>

            <div>
              <CarFront size={20} />
              <span>Complete Marketplace Control</span>
            </div>

          </div>

        </div>

        <div className="admin-login-left-footer">
          © {new Date().getFullYear()} GearSwap. All rights reserved.
        </div>

      </div>

      {/* Right Section */}
      <div className="admin-login-right">

        <div className="admin-login-form-container">

          <div className="admin-login-heading">

            <div className="admin-login-mobile-logo">
              <CarFront size={25} />
              <span>GearSwap</span>
            </div>

            <span className="admin-form-tag">
              ADMINISTRATOR LOGIN
            </span>

            <h2>Welcome Back!</h2>

            <p>
              Please enter your credentials to access your dashboard.
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div className="admin-form-group">

              <label htmlFor="email">
                Email Address
              </label>

              <div className="admin-input-wrapper">
                <Mail size={19} />

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="admin@gearswap.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="username"
                  required
                />
              </div>

            </div>

            {/* Password */}
            <div className="admin-form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="admin-input-wrapper">
                <Lock size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            {/* Error */}
            {error && (
              <div className="admin-login-error">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="admin-login-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

         
          

          <div className="admin-login-security">
            <ShieldCheck size={16} />
            <span>Protected Admin Authentication</span>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AdminLogin;