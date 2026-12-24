
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  LockKeyhole,
  Mail,
  ArrowRight,
} from 'lucide-react';

import { useAuth } from '../context/useAuth';

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      const response = await login(formData);

      if (response.token) {
        navigate('/dashboard');
      } else {
        setError('Login failed. Token was not received.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid email or password.'
      );
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="auth-logo">
            <Wallet size={27} />
          </div>

          <h1>IntelliBank</h1>
          <p>SMART BANKING. SMARTER FUTURE.</p>
        </div>

        <div className="auth-heading">
          <h2>Welcome Back!</h2>
          <p>Login to access your banking dashboard.</p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label htmlFor="email">Email Address</label>

          <div className="auth-input">
            <Mail size={18} />

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <label htmlFor="password">Password</label>

          <div className="auth-input">
            <LockKeyhole size={18} />

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login to Account'}

            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register">Create Account</Link>
        </div>

        <p className="auth-security">
          <LockKeyhole size={13} />
          Secure authentication powered by IntelliBank
        </p>

      </div>
    </div>
  );
}

export default Login;
