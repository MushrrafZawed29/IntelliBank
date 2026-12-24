
import { useEffect, useState } from 'react';

import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  RefreshCw,
  ReceiptText,
} from 'lucide-react';

import api from '../services/api';
import './Auth.css';

function Transactions() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [destinationAccount, setDestinationAccount] = useState('');
  const [history, setHistory] = useState([]);

  const [mode, setMode] = useState('DEPOSIT');
  const [amount, setAmount] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load customer accounts
  useEffect(() => {
    let active = true;

    api.get('/dashboard')
      .then((response) => {
        if (!active) return;

        const customerAccounts = response.data.accounts || [];

        setAccounts(customerAccounts);

        if (customerAccounts.length > 0) {
          setSelectedAccount(String(customerAccounts[0].id));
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

  // Load transaction history when account changes
  useEffect(() => {
    if (!selectedAccount) {
      return;
    }

    let active = true;

    api.get(`/transactions/history/${selectedAccount}`)
      .then((response) => {
        if (active) {
          setHistory(response.data || []);
        }
      })
      .catch((err) => {
        if (active) {
          setHistory([]);
          setError(
            err.response?.data?.message ||
            'Unable to load transaction history.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, [selectedAccount]);

  // Perform transaction
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    const numericAmount = Number(amount);

    if (!currentAccount) {
      setError('Please select an account.');
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid amount greater than zero.');
      return;
    }

    if (
      mode === 'TRANSFER' &&
      (!destinationAccount ||
        destinationAccount === currentAccount.accountNumber)
    ) {
      setError('Please select a different destination account.');
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'DEPOSIT') {
        await api.post(
          `/transactions/deposit/${currentAccount.accountNumber}`,
          null,
          {
            params: { amount: numericAmount },
          }
        );
      }

      if (mode === 'WITHDRAWAL') {
        await api.post(
          `/transactions/withdraw/${currentAccount.accountNumber}`,
          null,
          {
            params: { amount: numericAmount },
          }
        );
      }

      if (mode === 'TRANSFER') {
        await api.post('/transactions/transfer', null, {
          params: {
            fromAccount: currentAccount.accountNumber,
            toAccount: destinationAccount,
            amount: numericAmount,
          },
        });
      }

      setSuccess(`${mode} completed successfully!`);
      setAmount('');

      const [dashboardResponse, historyResponse] = await Promise.all([
        api.get('/dashboard'),
        api.get(`/transactions/history/${selectedAccount}`),
      ]);

      setAccounts(dashboardResponse.data.accounts || []);
      setHistory(historyResponse.data || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Transaction failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const currentAccount = accounts.find(
    (account) => String(account.id) === selectedAccount
  );

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    });

  const formatDate = (value) => {
    if (!value) return 'N/A';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString('en-IN');
  };

  if (loading) {
    return (
      <div className="dashboard">
        Loading accounts...
      </div>
    );
  }

  return (
    <div className="dashboard">

      <section className="welcome-section">
        <div>
          <h2>Transaction Center</h2>
          <p>Deposit, withdraw and transfer money.</p>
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
            <ReceiptText size={22} />
            <div>
              <h3>Transaction Successful</h3>
              <p>{success}</p>
            </div>
          </div>
        </div>
      )}

      {accounts.length === 0 ? (

        <section className="empty-page">
          <h2>No Bank Accounts</h2>
          <p>Create a bank account before making transactions.</p>
        </section>

      ) : (

        <>

          <section className="quick-section">

            <div className="section-heading">
              <div>
                <h3>Select Your Account</h3>
                <p>Choose the account for your transaction.</p>
              </div>
            </div>

            <select
              value={selectedAccount}
              onChange={(event) => setSelectedAccount(event.target.value)}
              className="transaction-select"
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.accountNumber} - {account.accountType}
                </option>
              ))}
            </select>

            {currentAccount && (
              <div className="stat-card" style={{ marginTop: 20 }}>
                <div className="stat-header">
                  <span>Available Balance</span>
                  <RefreshCw size={20} />
                </div>

                <h2>{formatCurrency(currentAccount.balance)}</h2>
                <p>{currentAccount.accountNumber}</p>
              </div>
            )}

          </section>

          <section className="quick-section">

            <div className="section-heading">
              <div>
                <h3>New Transaction</h3>
                <p>Select the transaction you want to perform.</p>
              </div>
            </div>

            <div className="transaction-actions">

              <button
                type="button"
                className={mode === 'DEPOSIT' ? 'active' : ''}
                onClick={() => {
                  setMode('DEPOSIT');
                  setError('');
                  setSuccess('');
                }}
              >
                <ArrowDownLeft size={19} />
                Deposit
              </button>

              <button
                type="button"
                className={mode === 'WITHDRAWAL' ? 'active' : ''}
                onClick={() => {
                  setMode('WITHDRAWAL');
                  setError('');
                  setSuccess('');
                }}
              >
                <ArrowUpRight size={19} />
                Withdraw
              </button>

              <button
                type="button"
                className={mode === 'TRANSFER' ? 'active' : ''}
                onClick={() => {
                  setMode('TRANSFER');
                  setError('');
                  setSuccess('');
                }}
              >
                <ArrowLeftRight size={19} />
                Transfer
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              {mode === 'TRANSFER' && (
                <>
                  <label htmlFor="destinationAccount">
                    Destination Account
                  </label>

                  <select
                    id="destinationAccount"
                    value={destinationAccount}
                    onChange={(event) =>
                      setDestinationAccount(event.target.value)
                    }
                    className="transaction-select"
                    required
                  >
                    <option value="">Select destination account</option>

                    {accounts
                      .filter(
                        (account) =>
                          account.accountNumber !==
                          currentAccount?.accountNumber
                      )
                      .map((account) => (
                        <option
                          key={account.id}
                          value={account.accountNumber}
                        >
                          {account.accountNumber} - {account.accountType}
                        </option>
                      ))}
                  </select>
                </>
              )}

              <label htmlFor="amount">
                Amount (₹)
              </label>

              <div className="auth-input">
                <input
                  id="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                />
              </div>

              <button
                className="auth-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Processing...' : `Confirm ${mode}`}
              </button>

            </form>

          </section>

          <section className="transactions-section">

            <div className="section-heading">
              <div>
                <h3>Transaction History</h3>
                <p>Account transaction records.</p>
              </div>
            </div>

            {history.length === 0 ? (

              <p>No transactions available for this account.</p>

            ) : (

              <div className="transaction-table">

                <div className="table-header">
                  <span>TYPE</span>
                  <span>AMOUNT</span>
                  <span>STATUS</span>
                  <span>DATE</span>
                </div>

                {history.map((transaction) => (
                  <div
                    className="transaction-row"
                    key={transaction.id}
                  >
                    <strong>{transaction.transactionType}</strong>
                    <span>{formatCurrency(transaction.amount)}</span>
                    <span>{transaction.status}</span>
                    <span>{formatDate(transaction.transactionDate)}</span>
                  </div>
                ))}

              </div>

            )}

          </section>

        </>
      )}

    </div>
  );
}

export default Transactions;
