import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useUser } from '../context/UserContext';
import { API_BASE_URL } from '../config';

const InvestmentPage = () => {
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/signin');
    }
  }, [user, navigate]);

  const [formData, setFormData] = useState({
    investment_goal: 'grow',
    risk_tolerance: 'medium',
    time_horizon: 'medium',
    liquidity: 'moderate',
    investment_capital: 5000000,
    priority: 'return',
    experience: 'little',
    return_type: 'variable',
    additional_requests: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Hardcoded options from the provided CSV and backend logic
  const districts = [
    "Abu talat", "Al asafra", "Bakoos", "Bolekly", "Borg el arab", "Camp cesar", "Chatby",
    "Cleopatra", "El amreya", "El hanouvel", "El mamoura", "El mandara", "Fleming", "Ganaklis",
    "Glim", "Kafr-abdo", "King maryot", "Lauren", "Mansheya", "Miami",
    "Moharram bey", "Montazah", "Roshdy", "Saba basha", "San stefano", "Sidi bishr", "Sidi gaber", "Smouha",
    "Sporting", "Stanley", "Zezenia"
  ];
  const finishTypes = ["Super Lux", "Lux", "Not Finished"];
  const viewTypes = ["Sea View", "Street View", "Garden View"];

  const investment_questions = {
    investment_goal: {
      question: "What is your investment goal?",
      options: ["preserve", "grow", "maximize", "income"]
    },
    risk_tolerance: {
      question: "What is your risk tolerance?",
      options: ["low", "medium", "high"]
    },
    time_horizon: {
      question: "What is your time horizon?",
      options: ["short", "medium", "long"]
    },
    liquidity: {
      question: "How much liquidity do you need?",
      options: ["high", "moderate", "low"]
    },
    investment_capital: {
      question: "What is your investment capital (in EGP)?",
      options: []
    },
    priority: {
      question: "What's your top investment priority?",
      options: ["return", "protection", "income", "tangible"]
    },
    experience: {
      question: "Have you invested before?",
      options: ["yes", "little", "no"]
    },
    return_type: {
      question: "Do you prefer fixed or variable returns?",
      options: ["fixed", "variable"]
    },
    additional_requests: {
      question: "Enter any additional requests:",
      options: []
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation: investment_capital must be above 200,000
   /* if (Number(formData.investment_capital) <= 200000) {
      setError('Investment capital must be greater than 200,000 EGP.');
      setLoading(false);
      return;
    } */

    const payload = {
      ...formData,
      investment_capital: Number(formData.investment_capital),
    };

    try {
      const response = await fetch(`${API_BASE_URL}/investment-advice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for sending cookies
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to get investment advice.');
      }

      const result = await response.json();
      navigate('/investment-result', { state: { advice: result } });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-grow px-5 py-12 sm:px-8 lg:py-16">
        <header className="max-w-2xl">
          <h1 className="display text-4xl sm:text-5xl">Your investment profile</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">
            Answer nine questions. We compare Alexandria property, gold and US dollars against your
            answers and recommend the best fit.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mt-10">
          <div className="panel divide-y divide-line">
            {Object.entries(investment_questions).map(([key, value], idx) => (
              <fieldset key={key} aria-labelledby={`q-${key}`} className="grid gap-4 px-6 py-6 sm:px-8 md:grid-cols-[2.5rem_1fr_1.3fr] md:items-center">
                <span className="num hidden text-sm font-semibold text-ink-soft md:block" aria-hidden="true">
                  {idx + 1}
                </span>
                <span id={`q-${key}`} className="font-semibold md:pr-6">{value.question}</span>
                {value.options.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {value.options.map((opt) => {
                      const checked = formData[key] === opt;
                      return (
                        <label
                          key={opt}
                          className={`cursor-pointer select-none rounded-full px-4 py-2 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                            checked
                              ? 'bg-ink text-paper'
                              : 'bg-paper text-ink ring-1 ring-line hover:ring-ink-soft'
                          }`}
                        >
                          <input
                            type="radio"
                            name={key}
                            value={opt}
                            checked={checked}
                            onChange={handleChange}
                            className="sr-only"
                          />
                          {capitalize(opt)}
                        </label>
                      );
                    })}
                  </div>
                ) : key === 'investment_capital' ? (
                  <div className="relative">
                    <input
                      type="number"
                      name={key}
                      id={key}
                      value={formData[key]}
                      onChange={handleChange}
                      className="field num pr-16 text-lg font-semibold"
                      aria-label={value.question}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-soft">
                      EGP
                    </span>
                  </div>
                ) : (
                  <input
                    type="text"
                    name={key}
                    id={key}
                    value={formData[key]}
                    onChange={handleChange}
                    className="field"
                    aria-label={value.question}
                    placeholder="e.g. I prefer properties in a specific neighbourhood"
                  />
                )}
              </fieldset>
            ))}
          </div>

          {error && (
            <div className="alert alert-error mt-6" role="alert">
              <p className="font-semibold">We couldn’t get your advice.</p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <button type="submit" className="btn btn-primary min-w-[16rem]" disabled={loading}>
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Analysing your profile…
                </>
              ) : (
                'Get investment advice'
              )}
            </button>
            {loading && (
              <p className="text-sm text-ink-soft">This can take up to a minute.</p>
            )}
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
};

export default InvestmentPage;
