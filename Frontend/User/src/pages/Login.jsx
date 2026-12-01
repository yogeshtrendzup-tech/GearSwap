import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import "./Login.css";
import { assest } from "../assets/assests";

const Login = () => {
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleLoginChange = (e) => {
    const { name, value, checked, type } = e.target;

    setLoginData({
      ...loginData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleRegisterChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    console.log("Login Data:", loginData);
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (registerData.password !== registerData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    console.log("Register Data:", registerData);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">

      
      {/* LEFT SECTION */}
<div className="auth-left">

  {/* Background Video */}
  <video
    className="auth-video"
    autoPlay
    muted
    loop
    playsInline
    preload="auto"
  >
    <source src={assest.video3} type="video/mp4" />
    Your browser does not support video.
  </video>

  {/* Video Overlay */}
  <div className="auth-video-overlay"></div>

  {/* Brand */}
  <Link to="/" className="auth-brand">
    {/* <div className="auth-brand-icon">
      <CarFront size={27} />
    </div> */}

    <span>
      Gear<span>Swap</span>
    </span>
  </Link>

  {/* Content */}
  <div className="auth-left-content">

    <span className="auth-tagline">
      YOUR JOURNEY STARTS HERE
    </span>

    <h1>
      Find Your Next
      <span> Dream Car.</span>
    </h1>

    <p>
      Buy and sell cars with confidence. Join GearSwap
      and discover a smarter way to find your perfect ride.
    </p>

    <div className="auth-feature">
      <ShieldCheck size={21} />
      Trusted marketplace for car enthusiasts
    </div>

  </div>

  {/* Footer */}
  <div className="auth-left-footer">
    © 2026 GearSwap. All rights reserved.
  </div>

</div>

        {/* RIGHT SECTION */}
        <div className="auth-right">

          <div className="auth-form-wrapper">

            <div className="auth-mobile-brand">
              <CarFront size={26} />
              GearSwap
            </div>

            <div className="auth-heading">
              <span>WELCOME TO GEARSWAP</span>

              <h2>
                {activeTab === "login"
                  ? "Welcome Back!"
                  : "Create Your Account"}
              </h2>

              <p>
                {activeTab === "login"
                  ? "Login to continue your journey."
                  : "Join GearSwap and find your perfect ride."}
              </p>
            </div>

            {/* TABS */}
            <div className="auth-tabs">
              <button
                type="button"
                className={activeTab === "login" ? "active" : ""}
                onClick={() => {
                  setActiveTab("login");
                  setShowPassword(false);
                }}
              >
                Login
              </button>

              <button
                type="button"
                className={activeTab === "register" ? "active" : ""}
                onClick={() => {
                  setActiveTab("register");
                  setShowPassword(false);
                }}
              >
                Register
              </button>
            </div>

            {/* LOGIN FORM */}
            {activeTab === "login" && (
              <form onSubmit={handleLogin}>

                <div className="auth-input-group">
                  <label>Email Address</label>

                  <div className="auth-input">
                    <Mail size={19} />

                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={loginData.email}
                      onChange={handleLoginChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <div className="auth-label-row">
                    <label>Password</label>

                    <Link to="/forgot-password">
                      Forgot Password?
                    </Link>
                  </div>

                  <div className="auth-input">
                    <Lock size={19} />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      value={loginData.password}
                      onChange={handleLoginChange}
                      required
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                <label className="auth-remember">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={loginData.remember}
                    onChange={handleLoginChange}
                  />
                  Remember me
                </label>

                <button type="submit" className="auth-submit">
                  Login to Account
                  <ArrowRight size={19} />
                </button>

              </form>
            )}

            {/* REGISTER FORM */}
            {activeTab === "register" && (
              <form onSubmit={handleRegister}>

                <div className="auth-input-group">
                  <label>Full Name</label>

                  <div className="auth-input">
                    <User size={19} />

                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={registerData.name}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Email Address</label>

                  <div className="auth-input">
                    <Mail size={19} />

                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={registerData.email}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Phone Number</label>

                  <div className="auth-input">
                    <Phone size={19} />

                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter your phone number"
                      value={registerData.phone}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Password</label>

                  <div className="auth-input">
                    <Lock size={19} />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create a password"
                      value={registerData.password}
                      onChange={handleRegisterChange}
                      required
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Confirm Password</label>

                  <div className="auth-input">
                    <Lock size={19} />

                    <input
                      type="password"
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={registerData.confirmPassword}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="auth-submit">
                  Create Account
                  <ArrowRight size={19} />
                </button>

              </form>
            )}

            <div className="auth-divider">
              <span>OR CONTINUE WITH</span>
            </div>

            <button
              type="button"
              className="auth-google-btn"
              onClick={() => alert("Google login coming soon!")}
            >
              <span>G</span>
              Continue with Google
            </button>

            <div className="auth-switch">
              {activeTab === "login" ? (
                <>
                  Don't have an account?
                  <button onClick={() => setActiveTab("register")}>
                    Create Account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?
                  <button onClick={() => setActiveTab("login")}>
                    Login
                  </button>
                </>
              )}
            </div>

            <div className="auth-security">
              <ShieldCheck size={16} />
              Your information is protected and secure.
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;