
import { useEffect, useState } from 'react';
import {
  HandCoins,
  RefreshCw,
  FileText,
  CalendarDays,
  IndianRupee,
} from 'lucide-react';

import api from '../services/api';

import './Auth.css';

const loanTypes = [
  { value: 'PERSONAL', label: 'Personal Loan', rate: '12.50%' },
  { value: 'HOME', label: 'Home Loan', rate: '8.50%' },
  { value: 'EDUCATION', label: 'Education Loan', rate: '9.00%' },
];

function formatCurrency(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(value) {
  if (!value) return 'Not decided';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function Loans() {
  const [loans, setLoans] = useState([]);

  const [formData, setFormData] = useState({
    loanType: 'PERSONAL',
    loanAmount: '',
    tenureMonths: '12',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/loans/my-loans')
      .then((response) => {
        if (active) {
          setLoans(response.data || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.response?.data?.detail ||
            'Unable to load loan applications.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    const loanAmount = Number(formData.loanAmount);
    const tenureMonths = Number(formData.tenureMonths);

    if (!Number.isFinite(loanAmount) || loanAmount < 10000) {
      setError('Minimum loan amount must be ₹10,000.');
      return;
    }

    if (
      !Number.isInteger(tenureMonths) ||
      tenureMonths < 6 ||
      tenureMonths > 360
    ) {
      setError('Loan tenure must be between 6 and 360 months.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/loans/apply', {
        loanType: formData.loanType,
        loanAmount,
        tenureMonths,
      });

      setSuccess(
        `Loan application #${response.data.id} submitted successfully.`
      );

      setFormData({
        loanType: 'PERSONAL',
        loanAmount: '',
        tenureMonths: '12',
      });

      try {
        const loansResponse = await api.get('/loans/my-loans');
        setLoans(loansResponse.data || []);
      } catch {
        setSuccess(
          `Loan application #${response.data.id} submitted successfully. Refresh the page to update your application list.`
        );
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Loan application failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setError('');

    try {
      const response = await api.get('/loans/my-loans');
      setLoans(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to refresh loan applications.'
      );
    }
  };

  const selectedLoan = loanTypes.find(
    (loan) => loan.value === formData.loanType
  );

  return (
    <div className="dashboard">

      <section className="welcome-section">
        <div>
          <h2>Loan Management</h2>
          <p>Apply for loans and track your application status.</p>
        </div>
      </section>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="security-banner">
          <div>
            <HandCoins size={24} />
            <div>
              <h3>Application Submitted</h3>
              <p>{success}</p>
            </div>
          </div>
        </div>
      )}

      <section className="quick-section">

        <div className="section-heading">
          <div>
            <h3>Apply for a Loan</h3>
            <p>Complete the form to submit your loan application.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <label htmlFor="loanType">Loan Type</label>

          <select
            id="loanType"
            name="loanType"
            value={formData.loanType}
            onChange={handleChange}
            disabled={submitting}
            required
            style={{
              width: '100%',
              maxWidth: '450px',
              padding: '13px',
              margin: '8px 0 18px',
              borderRadius: '9px',
              border: '1px solid #a6c7ed',
            }}
          >
            {loanTypes.map((loan) => (
              <option key={loan.value} value={loan.value}>
                {loan.label} - {loan.rate} interest
              </option>
            ))}
          </select>

          <label htmlFor="loanAmount">Loan Amount (₹)</label>

          <div className="auth-input">
            <IndianRupee size={18} />

            <input
              id="loanAmount"
              name="loanAmount"
              type="number"
              placeholder="Enter loan amount"
              min="10000"
              step="0.01"
              value={formData.loanAmount}
              onChange={handleChange}
              required
            />
          </div>

          <label htmlFor="tenureMonths">
            Loan Tenure (Months)
          </label>

          <div className="auth-input">
            <CalendarDays size={18} />

            <input
              id="tenureMonths"
              name="tenureMonths"
              type="number"
              min="6"
              max="360"
              step="1"
              placeholder="Enter tenure"
              value={formData.tenureMonths}
              onChange={handleChange}
              required
            />
          </div>

          <div className="stat-card" style={{ marginBottom: '20px' }}>
            <div className="stat-header">
              <span>Selected Loan Information</span>
              <HandCoins size={20} />
            </div>

            <h3>{selectedLoan?.label}</h3>
            <p>Annual Interest Rate: {selectedLoan?.rate}</p>
            <p>Minimum Loan: ₹10,000</p>
            <p>Tenure: 6 to 360 months</p>
            <p>Monthly EMI will be calculated by the backend.</p>
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting}
            style={{ maxWidth: '350px' }}
          >
            {submitting ? 'Submitting Application...' : 'Apply for Loan'}
          </button>

        </form>

      </section>

      <section className="transactions-section">

        <div className="section-heading">
          <div>
            <h3>My Loan Applications</h3>
            <p>Track your submitted loan applications.</p>
          </div>

          <button
            className="view-all"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh loan applications"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (

          <p>Loading loan applications...</p>

        ) : loans.length === 0 ? (

          <div style={{ padding: '25px', textAlign: 'center' }}>
            <FileText size={35} />
            <p>No loan applications found.</p>
            <p>Submit your first loan application above.</p>
          </div>

        ) : (

          <div className="transaction-table">

            <div className="table-header">
              <span>LOAN TYPE</span>
              <span>AMOUNT</span>
              <span>EMI</span>
              <span>STATUS</span>
            </div>

            {loans.map((loan) => (
              <div className="transaction-row" key={loan.id}>

                <strong>{loan.loanType}</strong>

                <span>{formatCurrency(loan.loanAmount)}</span>

                <span>{formatCurrency(loan.monthlyEmi)}</span>

                <strong
                  className={
                    loan.status === 'APPROVED'
                      ? 'amount-income'
                      : loan.status === 'REJECTED'
                        ? 'amount-expense'
                        : ''
                  }
                >
                  {loan.status}
                </strong>

                <div style={{ gridColumn: '1 / -1', padding: '8px 0' }}>
                  <small>
                    Application #{loan.id} · {loan.tenureMonths} months ·
                    {` ${loan.interestRate}% interest`}
                  </small>

                  <p>
                    Applied: {formatDate(loan.applicationDate)}
                  </p>

                  <p>
                    Decision: {formatDate(loan.decisionDate)}
                  </p>

                  <p>
                    Remarks: {loan.remarks || 'No remarks'}
                  </p>
                </div>

              </div>
            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default Loans;
