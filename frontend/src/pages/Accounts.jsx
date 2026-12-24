
import { useEffect, useState } from 'react';
import {
  Wallet,
  Plus,
  RefreshCw,
  CheckCircle,
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/useAuth';

function Accounts() {
  const { user } = useAuth();

  const [accounts, setAccounts] = useState([]);
  const [accountType, setAccountType] = useState('SAVINGS');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/dashboard')
      .then((response) => {
        if (active) {
          setAccounts(response.data.accounts || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to load accounts.'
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

  const handleCreateAccount = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!user?.customerId) {
      setError('Customer ID not found. Please login again.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post(
        `/accounts/customer/${user.customerId}`,
        null,
        {
          params: {
            accountType: accountType,
          },
        }
      );

      const response = await api.get('/dashboard');

      setAccounts(response.data.accounts || []);

      setSuccess(`${accountType} account created successfully!`);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Unable to create account. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    });

  return (
    <div className="dashboard">

      <section className="welcome-section">
        <div>
          <h2>My Bank Accounts</h2>
          <p>Manage your IntelliBank savings and current accounts.</p>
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
            <CheckCircle size={22} />
            <div>
              <h3>Account Created Successfully</h3>
              <p>{success}</p>
            </div>
          </div>
        </div>
      )}

      <section className="quick-section">

        <div className="section-heading">
          <div>
            <h3>Open New Bank Account</h3>
            <p>Choose the type of account you want to create.</p>
          </div>
        </div>

        <form onSubmit={handleCreateAccount}>

          <label htmlFor="accountType">
            Select Account Type
          </label>

          <select
            id="accountType"
            value={accountType}
            onChange={(event) => setAccountType(event.target.value)}
            disabled={submitting}
            required
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '13px',
              marginTop: '10px',
              marginBottom: '20px',
              borderRadius: '9px',
              border: '1px solid #a6c7ed',
              background: '#dbeafe',
              color: '#172b4d',
            }}
          >
            <option value="SAVINGS">Savings Account</option>
            <option value="CURRENT">Current Account</option>
          </select>

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting}
            style={{ maxWidth: '300px' }}
          >
            <Plus size={18} />
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

      </section>

      <section className="transactions-section">

        <div className="section-heading">
          <div>
            <h3>My Accounts</h3>
            <p>Your registered IntelliBank accounts.</p>
          </div>

          <button
            className="view-all"
            onClick={() => {
              setLoading(true);
              setError('');

              api.get('/dashboard')
                .then((response) => {
                  setAccounts(response.data.accounts || []);
                })
                .catch(() => {
                  setError('Unable to refresh accounts.');
                })
                .finally(() => setLoading(false));
            }}
            disabled={loading}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (

          <p>Loading accounts...</p>

        ) : accounts.length === 0 ? (

          <div style={{ padding: '25px', textAlign: 'center' }}>
            <Wallet size={35} />
            <p>No bank accounts found.</p>
            <p>Create your first account above.</p>
          </div>

        ) : (

          <div className="transaction-table">

            <div className="table-header">
              <span>ACCOUNT NUMBER</span>
              <span>ACCOUNT TYPE</span>
              <span>STATUS</span>
              <span>BALANCE</span>
            </div>

            {accounts.map((account) => (
              <div
                className="transaction-row"
                key={account.id}
              >
                <strong>{account.accountNumber}</strong>
                <span>{account.accountType}</span>
                <span>{account.status}</span>
                <strong>{formatCurrency(account.balance)}</strong>
              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default Accounts;
