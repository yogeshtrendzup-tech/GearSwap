import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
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
  KeyRound,
  HelpCircle,
} from "lucide-react";

import "./Login.css";
import { assest } from "../assets/assests";
import { useAuth } from "../context/AuthContext";
import { SECURITY_QUESTIONS } from "../utils/securityQuestions";
import CustomSelect from "../components/CustomSelect";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

const Login = () => {
  const { login, register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/user/dashboard";
  const googleBtnRef = useRef(null);

  const [activeTab, setActiveTab] = useState(() =>
    location.pathname === "/register" ? "register" : "login"
  );

  useEffect(() => {
    if (location.pathname === "/register") {
      setActiveTab("register");
    } else if (location.pathname === "/login") {
      setActiveTab("login");
    }
  }, [location.pathname]);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    securityQuestion: "",
    securityAnswer: "",
  });

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleBtnRef.current) return;

    const initGsi = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      if (!window.__gsGsiInitialized) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!response?.credential) return;
            try {
              setSubmitting(true);
              await googleLogin(response.credential);
              toast.success("Signed in with Google!");
              navigate(redirectTo, { replace: true });
            } catch (err) {
              toast.error(
                err.response?.data?.message || "Google sign-in failed."
              );
            } finally {
              setSubmitting(false);
            }
          },
        });
        window.__gsGsiInitialized = true;
      }
      const maxBtnWidth = Math.min(
        360,
        Math.max(240, (googleBtnRef.current.parentElement?.clientWidth || 360) - 4)
      );
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: maxBtnWidth,
        text: "continue_with",
      });
    };

    if (window.google?.accounts?.id) {
      initGsi();
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", initGsi, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGsi;
    document.body.appendChild(script);
  }, [googleLogin, navigate, redirectTo]);

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRegisterChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginData.email.trim() || !loginData.password) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      await login({
        email: loginData.email,
        password: loginData.password,
      });
      toast.success("Welcome back to GearSwap!");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Invalid email or password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (registerData.password !== registerData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (registerData.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (!registerData.securityQuestion || !registerData.securityAnswer.trim()) {
      toast.error("Please select a security question and provide an answer.");
      return;
    }

    try {
      setSubmitting(true);
      await register({
        name: registerData.name,
        email: registerData.email,
        phone: registerData.phone,
        password: registerData.password,
        securityQuestion: registerData.securityQuestion,
        securityAnswer: registerData.securityAnswer,
      });
      toast.success("Account created! Welcome to GearSwap.");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create account."
      );
    } finally {
      setSubmitting(false);
    }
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

                <button type="submit" className="auth-submit" disabled={submitting}>
                  {submitting ? "Logging in..." : "Login to Account"}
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

                <div className="auth-input-group">
                  <label>Security Question *</label>
                  <CustomSelect
                    id="register-sec-question"
                    name="securityQuestion"
                    value={registerData.securityQuestion}
                    onChange={(val) =>
                      setRegisterData((prev) => ({
                        ...prev,
                        securityQuestion: val,
                      }))
                    }
                    options={SECURITY_QUESTIONS}
                    placeholder="Select a security question"
                  />
                </div>

                <div className="auth-input-group">
                  <label>Security Answer *</label>

                  <div className="auth-input">
                    <KeyRound size={19} />
                    <input
                      type="text"
                      name="securityAnswer"
                      placeholder="Enter your security answer"
                      value={registerData.securityAnswer}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="auth-submit" disabled={submitting}>
                  {submitting ? "Creating Account..." : "Create Account"}
                  <ArrowRight size={19} />
                </button>

              </form>
            )}

            <div className="auth-divider">
              <span>OR CONTINUE WITH</span>
            </div>

            {GOOGLE_CLIENT_ID ? (
              <div ref={googleBtnRef} className="auth-google-slot" />
            ) : (
              <button
                type="button"
                className="auth-google-btn"
                onClick={() =>
                  toast.info("Configure VITE_GOOGLE_CLIENT_ID to enable Google Sign-In.")
                }
              >
                <span>G</span>
                Continue with Google
              </button>
            )}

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