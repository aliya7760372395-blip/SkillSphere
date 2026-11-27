/*import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/forgot-password", {
        email,
      });
      setMessage(data.message || "Password reset link sent.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to send reset link."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Forgot Password?</h2>
        <p>Enter your email to reset your password.</p>

        <form onSubmit={handleSubmit}>
          <label>Email address</label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {message && <p>{message}</p>}
          {error && <p className="error">{error}</p>}

          <button
            className="primary-button full"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}*/

/*import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGetOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      setLoading(true);

      const { data } = await api.post(
        "/auth/forgot-password/request-otp",
        { email }
      );

      setMessage(data.message || "OTP generated successfully.");
      setOtpSent(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to generate OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post(
        "/auth/forgot-password/reset",
        {
          email,
          otp,
          password,
        }
      );

      setMessage(data.message || "Password changed successfully!");

      setOtp("");
      setPassword("");
      setConfirmPassword("");
      setOtpSent(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Reset Password</h2>

        <p>
          Enter your email and create a new password.
        </p>

        <form onSubmit={otpSent ? handleResetPassword : handleGetOtp}>
          <label>Email Address</label>

          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={otpSent}
          />

          {!otpSent && (
            <button
              type="submit"
              className="primary-button full"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Get OTP"}
            </button>
          )}

          {otpSent && (
            <>
              <label>Enter OTP</label>

              <input
                type="text"
                required
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />

              <label>New Password</label>

              <input
                type="password"
                required
                minLength="8"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <label>Confirm New Password</label>

              <input
                type="password"
                required
                minLength="8"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <button
                type="submit"
                className="primary-button full"
                disabled={loading}
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </>
          )}
        </form>

        {message && <p>{message}</p>}
        {error && <p className="error">{error}</p>}

        <p>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGetOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      setLoading(true);

      const { data } = await api.post(
        "/auth/forgot-password/request-otp",
        { email }
      );

      setMessage(data.message || "OTP generated successfully.");
      setOtpSent(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to generate OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post(
        "/auth/forgot-password/reset",
        {
          email,
          otp,
          password,
        }
      );

      setMessage(data.message || "Password changed successfully!");

      setOtp("");
      setPassword("");
      setConfirmPassword("");
      setOtpSent(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Reset Password</h2>

        <p>
          Enter your email and create a new password.
        </p>

        <form onSubmit={otpSent ? handleResetPassword : handleGetOtp}>
          <label>Email Address</label>

          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={otpSent}
          />

          {!otpSent && (
            <button
              type="submit"
              className="primary-button full"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Get OTP"}
            </button>
          )}

          {otpSent && (
            <>
              <label>Enter OTP</label>

              <input
                type="text"
                required
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />

              <label>New Password</label>

              <input
                type="password"
                required
                minLength="8"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <label>Confirm New Password</label>

              <input
                type="password"
                required
                minLength="8"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <button
                type="submit"
                className="primary-button full"
                disabled={loading}
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </>
          )}
        </form>

        {message && <p>{message}</p>}
        {error && <p className="error">{error}</p>}

        <p>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}*/
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post(
        "/auth/reset-password-direct",
        {
          email,
          newPassword,
          confirmPassword
        }
      );

      setMessage(data.message);

      setEmail("");
      setNewPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h2>Reset Password</h2>

        <p>
          Enter your email and create a new password.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>New Password</label>

          <input
            type="password"
            required
            minLength="8"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(e.target.value)
            }
          />

          <label>Confirm New Password</label>

          <input
            type="password"
            required
            minLength="8"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
          />

          {message && (
            <p className="success">{message}</p>
          )}

          {error && (
            <p className="error">{error}</p>
          )}

          <button
            type="submit"
            className="primary-button full"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Password"}
          </button>

        </form>

        <p>
          <Link to="/login">Back to Login</Link>
        </p>

      </div>

    </div>
  );
}