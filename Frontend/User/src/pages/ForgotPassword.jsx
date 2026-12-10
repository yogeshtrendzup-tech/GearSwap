import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../utils/api";
import "./Login.css";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: email, 2: security question, 3: reset password
  const [email, setEmail] = useState("");
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Step 1: Request security question
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/user/forgot-password/request", {
        email: email.trim(),
      });
      setSecurityQuestion(data.securityQuestion);
      setStep(2);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Unable to initiate password recovery with the provided details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify security answer
  const handleVerifyAnswer = async (e) => {
    e.preventDefault();
    if (!securityAnswer.trim()) {
      toast.error("Please enter your security answer.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/user/forgot-password/verify", {
        email: email.trim(),
        securityAnswer: securityAnswer.trim(),
      });
      setResetToken(data.resetToken);
      setStep(3);
      toast.success("Security answer verified. Set your new password.");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Verification failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await api.post("/user/forgot-password/reset", {
        email: email.trim(),
        resetToken,
        newPassword,
        confirmPassword,
      });
      toast.success("Password reset successful! Please login.");
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Invalid or expired reset session. Please start over."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container auth-single-panel">
        <div className="auth-right">
          <div className="auth-form-wrapper">
            <Link
              to="/login"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                textDecoration: "none",
                color: "#f4f4f4",
                fontWeight: 600,
                fontSize: "13.5px",
                marginBottom: "18px",
              }}
            >
              <ArrowLeft size={16} /> Back to Login
            </Link>

            <div className="auth-heading">
              <span>ACCOUNT RECOVERY • STEP {step} OF 3</span>
              <h2>
                {step === 1 && "Forgot Password?"}
                {step === 2 && "Security Verification"}
                {step === 3 && "Set New Password"}
              </h2>
              <p>
                {step === 1 &&
                  "Enter your registered email address to verify your identity."}
                {step === 2 &&
                  "Answer the security question associated with your account."}
                {step === 3 &&
                  "Create a strong new password for your GearSwap account."}
              </p>
            </div>

            {step === 1 && (
              <form onSubmit={handleEmailSubmit}>
                <div className="auth-input-group">
                  <label>Email Address</label>
                  <div className="auth-input">
                    <Mail size={19} />
                    <input
                      type="email"
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? "Checking..." : "Continue"}
                  <ArrowRight size={19} />
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyAnswer}>
                <div
                  style={{
                    background: "#f5f3ef",
                    padding: "14px 16px",
                    borderRadius: "12px",
                    marginBottom: "16px",
                    border: "1px solid rgba(8,9,11,0.1)",
                  }}
                >
                  <small style={{ color: "#666", fontWeight: 700, display: "block", marginBottom: "4px" }}>
                    SECURITY QUESTION
                  </small>
                  <strong style={{ color: "#08090b", fontSize: "14.5px" }}>
                    {securityQuestion}
                  </strong>
                </div>

                <div className="auth-input-group">
                  <label>Your Answer</label>
                  <div className="auth-input">
                    <KeyRound size={19} />
                    <input
                      type="text"
                      placeholder="Enter your security answer"
                      value={securityAnswer}
                      onChange={(e) => setSecurityAnswer(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? "Verifying..." : "Verify Answer"}
                  <ShieldCheck size={19} />
                </button>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleResetPassword}>
                <div className="auth-input-group">
                  <label>New Password</label>
                  <div className="auth-input">
                    <Lock size={19} />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimum 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword((p) => !p)}
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Confirm New Password</label>
                  <div className="auth-input">
                    <Lock size={19} />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? "Resetting..." : "Reset Password"}
                  <CheckCircle2 size={19} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
