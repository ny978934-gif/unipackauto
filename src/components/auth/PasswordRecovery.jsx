import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { API } from "../../spareApi";
import logo from "../../assests/logo.jpeg";
import "../login.css";

const expiredMessage = "Reset link has expired. Please request a new one.";
const requestMessage = "If an account with that email exists, you will receive a reset link shortly.";

export function ForgotPassword({ audience = "customer" }) {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const isAdmin = audience === "admin";
  const isPortal = audience === "portal";
  const loginPath = isAdmin || isPortal ? "/admin/login" : "/login";
  const endpoint = isAdmin ? "/api/auth/forgot-password" : "/api/users/forgot-password";

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not request a reset link.");
      setSuccess(data.message || requestMessage);
    } catch (requestError) {
      setError(requestError.message || "Could not request a reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand"><img src={logo} alt="Unipack Auto logo" /></div>
        <h1>Forgot password?</h1>
        <p className="admin-login-intro">
          Enter your account email. If it is registered, we will send a secure reset link.
        </p>
        <form onSubmit={submit}>
          <div className="admin-login-field">
            <label htmlFor="recovery-email">Email</label>
            <input
              id="recovery-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
              disabled={loading}
            />
          </div>
          {error && <p className="admin-login-error" role="alert">{error}</p>}
          {success && <p className="password-recovery-success" role="status">{success}</p>}
          <button className="admin-login-submit" type="submit" disabled={loading}>
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
        <p className="admin-login-setup-link">
          <Link
            to={loginPath}
            state={isPortal ? { loginType: "user" } : undefined}
          >
            Back to {isAdmin ? "admin" : isPortal ? "portal" : "customer"} login
          </Link>
        </p>
      </section>
    </div>
  );
}

export function ResetPassword({ audience = "customer" }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const isAdmin = audience === "admin";
  const isPortal = audience === "portal";
  const loginPath = isAdmin || isPortal ? "/admin/login" : "/login";
  const forgotPath = isAdmin
    ? "/admin/forgot-password"
    : isPortal
      ? "/admin/portal-forgot-password"
      : "/forgot-password";
  const endpoint = isAdmin ? "/api/auth/reset-password" : "/api/users/reset-password";

  useEffect(() => {
    const fragment = location.hash.slice(1);
    if (!fragment) return;
    setToken(fragment);
    navigate(location.pathname, { replace: true });
  }, [location.hash, location.pathname, navigate]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = window.setTimeout(() => navigate(loginPath, { replace: true }), 1500);
    return () => window.clearTimeout(timer);
  }, [loginPath, navigate, success]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!token) {
      setError(expiredMessage);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 12) {
      setError("Password must be at least 12 characters.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || expiredMessage);
      setSuccess("Password reset successfully. Redirecting to login…");
      setNewPassword("");
      setConfirmPassword("");
    } catch (resetError) {
      setError(resetError.message || "Could not reset the password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand"><img src={logo} alt="Unipack Auto logo" /></div>
        <h1>Reset password</h1>
        <p className="admin-login-intro">
          Choose a new password for your {isAdmin ? "administrator" : "customer"} account.
        </p>
        {!token ? (
          <p className="admin-login-error" role="alert">{expiredMessage}</p>
        ) : (
          <form onSubmit={submit}>
            <div className="admin-login-field">
              <label htmlFor="reset-new-password">New password</label>
              <input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={isAdmin ? 1024 : 72}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
                disabled={loading || Boolean(success)}
              />
            </div>
            <div className="admin-login-field">
              <label htmlFor="reset-confirm-password">Confirm password</label>
              <input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={isAdmin ? 1024 : 72}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                disabled={loading || Boolean(success)}
              />
            </div>
            {error && <p className="admin-login-error" role="alert">{error}</p>}
            {success && <p className="password-recovery-success" role="status">{success}</p>}
            <button className="admin-login-submit" type="submit" disabled={loading || Boolean(success)}>
              {loading ? "Resetting…" : "Reset password"}
            </button>
          </form>
        )}
        {!success && (
          <p className="admin-login-setup-link">
            {(error === expiredMessage || !token) && (
              <>
                <Link to={forgotPath}>Request a new reset link</Link>
                {" · "}
              </>
            )}
            <Link
              to={loginPath}
              state={isPortal ? { loginType: "user" } : undefined}
            >
              Back to {isAdmin ? "admin" : isPortal ? "portal" : "customer"} login
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}
