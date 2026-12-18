import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../config'
import AuthLayout from './AuthLayout';

const SignUpPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    occupation: '',
    investmentType: 'real-estate'
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          username: formData.username,
          occupation: formData.occupation,
          investmentType: formData.investmentType
        }),
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Registration successful! Redirecting to login...');
        // Redirect to login page after 2 seconds
        setTimeout(() => {
          window.location.href = `${import.meta.env.BASE_URL}signin`;
        }, 2000);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (error) {
      setError('An error occurred during registration');
      console.error('Registration error:', error);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      intro="It takes a minute. You can then get advice and price estimates."
      aside={{
        title: 'Property, gold or dollars?',
        body: 'Tell us about your money once, and compare all three against your own goals.',
      }}
    >
      {error && (
        <div className="alert alert-error mb-5" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success mb-5" role="status">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="username" className="field-label">Full name</label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Your full name"
            autoComplete="name"
            required
            className="field"
          />
        </div>

        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="field"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
              required
              className="field"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="field-label">Confirm password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Type it again"
              autoComplete="new-password"
              required
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="occupation" className="field-label">Your job</label>
            <input
              type="text"
              id="occupation"
              name="occupation"
              value={formData.occupation}
              onChange={handleChange}
              placeholder="e.g. Engineer"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="investmentType" className="field-label">Preferred investment</label>
            <select
              id="investmentType"
              name="investmentType"
              value={formData.investmentType}
              onChange={handleChange}
              className="field"
            >
              <option value="real-estate">Real estate</option>
              <option value="gold">Gold</option>
              <option value="dollars">Dollars</option>
              <option value="stocks">Stocks</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Create account
        </button>

        <p className="text-center text-sm text-ink-soft">
          Already have an account?{' '}
          <Link to="/signin" className="font-semibold text-brand-deep hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default SignUpPage;
