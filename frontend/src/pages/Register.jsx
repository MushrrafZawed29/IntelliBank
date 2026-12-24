
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  User,
  Mail,
  LockKeyhole,
  Phone,
  MapPin,
  ArrowRight,
} from 'lucide-react';

import { useAuth } from '../context/useAuth';
import './Auth.css';

function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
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

    if (formData.fullName.trim().length < 2) {
      setError('Full name must contain at least 2 characters.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const customerData = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      phone: formData.phone.trim(),
      address: formData.address.trim(),
    };

    try {
      const response = await register(customerData);

      if (response.token) {
        navigate('/dashboard');
      } else {
        setError('Registration token was not received.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Registration failed. Please try again.'
      );
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card register-card">

        <div className="auth-brand">
          <div className="auth-logo">
            <Wallet size={27} />
          </div>
          <h1>IntelliBank</h1>
          <p>SMART BANKING. SMARTER FUTURE.</p>
        </div>

        <div className="auth-heading">
          <h2>Create Your Account</h2>
          <p>Join IntelliBank for smarter digital banking.</p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="fullName">Full Name</label>

          <div className="auth-input">
            <User size={18} />
            <input
              id="fullName"
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
              autoComplete="name"
            />
          </div>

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

          <label htmlFor="phone">Phone Number</label>

          <div className="auth-input">
            <Phone size={18} />
            <input
              id="phone"
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
              autoComplete="tel"
            />
          </div>

          <label htmlFor="address">Address (Optional)</label>

          <div className="auth-input">
            <MapPin size={18} />
            <input
              id="address"
              type="text"
              name="address"
              placeholder="Enter your address"
              value={formData.address}
              onChange={handleChange}
              autoComplete="street-address"
            />
          </div>

          <label htmlFor="password">Password</label>

          <div className="auth-input">
            <LockKeyhole size={18} />
            <input
              id="password"
              type="password"
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              maxLength={100}
              required
              autoComplete="new-password"
            />
          </div>

          <label htmlFor="confirmPassword">Confirm Password</label>

          <div className="auth-input">
            <LockKeyhole size={18} />
            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Login</Link>
        </div>

        <p className="auth-security">
          <LockKeyhole size={13} />
          Secure registration powered by IntelliBank
        </p>

      </div>
    </div>
  );
}

export default Register;
