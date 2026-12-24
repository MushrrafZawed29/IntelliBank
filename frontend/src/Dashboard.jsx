
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  ReceiptText,
  HandCoins,
  ShieldCheck,
  MessageSquare,
  Bot,
  Activity,
  Bell,
  Search,
  Menu,
  X,
  ArrowDownLeft,
  ArrowUpRight,
  Settings,
  LogOut,
  RefreshCw,
  CheckCheck,
  Check,
  User,
  Mail,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';

import { useAuth } from './context/useAuth';
import api from './services/api';

import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';
import Loans from './pages/Loans';
import Kyc from './pages/Kyc';
import Complaints from './pages/Complaints';
import AiAssistant from './pages/AiAssistant';
import WorkflowMonitor from './pages/WorkflowMonitor';

import './App.css';

const EMPTY_TRANSACTIONS = [];

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Accounts', icon: Wallet },
  { name: 'Transfers', icon: ArrowLeftRight },
  { name: 'Transactions', icon: ReceiptText },
  { name: 'Loans', icon: HandCoins },
  { name: 'KYC Verification', icon: ShieldCheck },
  { name: 'Complaints', icon: MessageSquare },
  { name: 'AI Assistant', icon: Bot },
  { name: 'Workflow Monitor', icon: Activity },
];

const formatCurrency = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (value) => {
  if (!value) return 'N/A';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('en-IN');
};

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

  const visibleMenuItems = menuItems.filter(
    (item) => item.name !== 'Workflow Monitor' || isAdmin
  );

  const [activePage, setActivePage] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [readNotifications, setReadNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('intellibank_read_notifications') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      return {
        emailNotifications: true,
        transactionAlerts: true,
        loanAlerts: true,
        securityAlerts: true,
        ...JSON.parse(
          localStorage.getItem('intellibank_settings') || '{}'
        ),
      };
    } catch {
      return {
        emailNotifications: true,
        transactionAlerts: true,
        loanAlerts: true,
        securityAlerts: true,
      };
    }
  });

  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    let active = true;

    api.get('/dashboard')
      .then((response) => {
        if (active) setDashboard(response.data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to load dashboard. Please try again.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/dashboard');
      setDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const customerName =
    dashboard?.customerName || user?.fullName || 'Customer';

  const accounts = Array.isArray(dashboard?.accounts)
    ? dashboard.accounts
    : [];

  const transactions = Array.isArray(dashboard?.recentTransactions)
    ? dashboard.recentTransactions
    : EMPTY_TRANSACTIONS;

  const activeAccounts = accounts.filter(
    (account) => account.status?.toUpperCase() === 'ACTIVE'
  ).length;

  const notifications = useMemo(() => {
    return transactions
      .filter((transaction) => {
        const type = (transaction.transactionType || '').toUpperCase();

        if (
          [
            'DEPOSIT',
            'CREDIT',
            'TRANSFER_IN',
            'WITHDRAWAL',
            'DEBIT',
            'TRANSFER_OUT',
          ].includes(type)
        ) {
          return settings.transactionAlerts;
        }

        return true;
      })
      .map((transaction) => ({
        id: String(transaction.id),
        title: `${transaction.transactionType || 'Transaction'} successful`,
        description: `Amount: ${formatCurrency(transaction.amount)} | Account: ${
          transaction.accountNumber || 'N/A'
        }`,
        date: transaction.transactionDate,
        type: (transaction.transactionType || '').toUpperCase(),
      }));
  }, [transactions, settings.transactionAlerts]);

  const unreadCount = notifications.filter(
    (item) => !readNotifications.includes(item.id)
  ).length;

  const markAsRead = (id) => {
    setReadNotifications((previous) => {
      const updated = [...new Set([...previous, id])];

      localStorage.setItem(
        'intellibank_read_notifications',
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((item) => item.id);

    setReadNotifications((previous) => {
      const updated = [...new Set([...previous, ...allIds])];

      localStorage.setItem(
        'intellibank_read_notifications',
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  const clearReadNotifications = () => {
    const unreadIds = notifications
      .filter((item) => !readNotifications.includes(item.id))
      .map((item) => item.id);

    setReadNotifications(unreadIds);

    localStorage.setItem(
      'intellibank_read_notifications',
      JSON.stringify(unreadIds)
    );
  };

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSettingsSaved(false);
  };

  const saveSettings = () => {
    localStorage.setItem(
      'intellibank_settings',
      JSON.stringify(settings)
    );

    setSettingsSaved(true);
  };

  const stats = [
    {
      title: 'Total Balance',
      value: formatCurrency(dashboard?.totalBalance),
      icon: Wallet,
      primary: true,
      note: 'Combined account balance',
    },
    {
      title: 'Total Deposits',
      value: formatCurrency(dashboard?.totalDeposits),
      icon: ArrowDownLeft,
      note: 'Successful deposits',
    },
    {
      title: 'Total Withdrawals',
      value: formatCurrency(dashboard?.totalWithdrawals),
      icon: ArrowUpRight,
      note: 'Successful withdrawals',
    },
    {
      title: 'Total Accounts',
      value: String(dashboard?.totalAccounts ?? 0),
      icon: Wallet,
      note: `${activeAccounts} active accounts`,
    },
  ];

  const changePage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>

        <div className="brand">
          <div className="brand-logo">
            <Wallet size={25} />
          </div>

          <div>
            <h2>IntelliBank</h2>
            <span>SMART BANKING</span>
          </div>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="navigation">
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? 'active' : ''
                }`}
                onClick={() => changePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="support-card">
            <ShieldCheck size={25} />
            <h4>Bank with confidence</h4>
            <p>Your security is our priority.</p>
          </div>

          <button
            className={`bottom-link ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            onClick={() => changePage('Settings')}
          >
            <Settings size={18} />
            Settings
          </button>

          <button className="bottom-link" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>

          <div className="user-profile">
            <div className="avatar">
              {customerName.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{customerName}</strong>
              <small>{user?.role || 'CUSTOMER'}</small>
            </div>
          </div>

        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">

          <div className="header-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="breadcrumb">
                IntelliBank / {activePage}
              </p>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="header-right">

            <div className="search-box">
              <Search size={18} />
              <input placeholder="Search..." />
            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
              onClick={() => changePage('Notifications')}
              title="Open notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="notification-count">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              className="view-all"
              onClick={loadDashboard}
              disabled={loading}
              title="Refresh dashboard"
            >
              <RefreshCw size={18} />
            </button>

          </div>
        </header>

        {activePage === 'Dashboard' && (

          <div className="dashboard">

            <section className="welcome-section">
              <div>
                <h2>Welcome back, {customerName} 👋</h2>
                <p>Your financial overview and account activity.</p>
              </div>

              <div className="demo-badge">
                LIVE ACCOUNT DATA
              </div>
            </section>

            {error && (
              <div className="auth-error" role="alert">
                {error}
                <button onClick={loadDashboard}>Retry</button>
              </div>
            )}

            {loading ? (
              <div className="empty-page">
                <RefreshCw size={30} />
                <h2>Loading Dashboard</h2>
                <p>Fetching your account information...</p>
              </div>
            ) : !error && dashboard ? (
              <>
                <section className="stats-grid">
                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div
                        className={`stat-card ${
                          stat.primary ? 'primary-card' : ''
                        }`}
                        key={stat.title}
                      >
                        <div className="stat-header">
                          <span>{stat.title}</span>
                          <Icon size={21} />
                        </div>

                        <h2>{stat.value}</h2>
                        <p>{stat.note}</p>
                      </div>
                    );
                  })}
                </section>

                <section className="quick-section">
                  <div className="section-heading">
                    <div>
                      <h3>Quick Actions</h3>
                      <p>Manage your banking activities</p>
                    </div>
                  </div>

                  <div className="quick-grid">
                    <button onClick={() => changePage('Transfers')}>
                      <ArrowLeftRight />
                      <span>Transfer Money</span>
                    </button>

                    <button onClick={() => changePage('Accounts')}>
                      <Wallet />
                      <span>My Accounts</span>
                    </button>

                    <button onClick={() => changePage('Loans')}>
                      <HandCoins />
                      <span>Apply for Loan</span>
                    </button>

                    <button onClick={() => changePage('AI Assistant')}>
                      <Bot />
                      <span>AI Assistant</span>
                    </button>
                  </div>
                </section>

                <section className="transactions-section">
                  <div className="section-heading">
                    <div>
                      <h3>My Accounts</h3>
                      <p>Your registered bank accounts</p>
                    </div>

                    <button
                      className="view-all"
                      onClick={() => changePage('Accounts')}
                    >
                      Manage Accounts
                    </button>
                  </div>

                  {accounts.length === 0 ? (
                    <p>No accounts available.</p>
                  ) : (
                    <div className="transaction-table">
                      <div className="table-header">
                        <span>ACCOUNT NUMBER</span>
                        <span>TYPE</span>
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
                          <strong>
                            {formatCurrency(account.balance)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="transactions-section">
                  <div className="section-heading">
                    <div>
                      <h3>Recent Transactions</h3>
                      <p>Your latest account activity.</p>
                    </div>

                    <button
                      className="view-all"
                      onClick={() => changePage('Transactions')}
                    >
                      View all
                    </button>
                  </div>

                  {transactions.length === 0 ? (
                    <p>No transactions available.</p>
                  ) : (
                    <div className="transaction-table">
                      <div className="table-header">
                        <span>TRANSACTION</span>
                        <span>ACCOUNT</span>
                        <span>DATE</span>
                        <span>AMOUNT</span>
                      </div>

                      {transactions.map((transaction) => {
                        const type = (
                          transaction.transactionType || ''
                        ).toUpperCase();

                        const isCredit = [
                          'DEPOSIT',
                          'CREDIT',
                          'TRANSFER_IN',
                        ].includes(type);

                        return (
                          <div
                            className="transaction-row"
                            key={transaction.id}
                          >
                            <strong>
                              {transaction.transactionType}
                            </strong>
                            <span>
                              {transaction.accountNumber || 'N/A'}
                            </span>
                            <span>
                              {formatDate(transaction.transactionDate)}
                            </span>
                            <strong
                              className={
                                isCredit
                                  ? 'amount-income'
                                  : 'amount-expense'
                              }
                            >
                              {isCredit ? '+' : '-'}{' '}
                              {formatCurrency(transaction.amount)}
                            </strong>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="security-banner">
                  <div>
                    <ShieldCheck size={26} />
                    <div>
                      <h3>Your banking security matters</h3>
                      <p>
                        Your dashboard is connected to your authenticated
                        IntelliBank account.
                      </p>
                    </div>
                  </div>
                </section>
              </>
            ) : null}

            <footer className="footer">
              © 2026 IntelliBank. All rights reserved.
            </footer>

          </div>
        )}

        {activePage === 'Notifications' && (
          <section className="transactions-section" style={{ padding: 24 }}>
            <div className="section-heading">
              <div>
                <h3>Notifications</h3>
                <p>{unreadCount} unread notification(s)</p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="view-all" onClick={loadDashboard}>
                  <RefreshCw size={15} /> Refresh
                </button>

                <button className="view-all" onClick={markAllAsRead}>
                  <CheckCheck size={15} /> Mark all read
                </button>

                <button
                  className="view-all"
                  onClick={clearReadNotifications}
                >
                  <Trash2 size={15} /> Clear read
                </button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="empty-page">
                <Bell size={35} />
                <h2>No notifications</h2>
                <p>New transaction activity will appear here.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12, marginTop: 20 }}>
                {notifications.map((item) => {
                  const isRead = readNotifications.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      style={{
                        padding: 18,
                        border: '1px solid #e5e7eb',
                        borderRadius: 12,
                        background: isRead ? '#fff' : '#eff6ff',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <div>
                        <strong>{item.title}</strong>
                        <p style={{ margin: '7px 0', color: '#64748b' }}>
                          {item.description}
                        </p>
                        <small style={{ color: '#64748b' }}>
                          {formatDate(item.date)}
                        </small>
                      </div>

                      {!isRead ? (
                        <button
                          className="view-all"
                          onClick={() => markAsRead(item.id)}
                        >
                          <Check size={16} /> Mark read
                        </button>
                      ) : (
                        <span style={{ color: '#15803d', fontSize: 13 }}>
                          Read
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activePage === 'Settings' && (
          <section className="transactions-section" style={{ padding: 24 }}>
            <div className="section-heading">
              <div>
                <h3>Account Settings</h3>
                <p>Manage your profile and notification preferences.</p>
              </div>
              <SlidersHorizontal size={24} />
            </div>

            <div style={{
              marginTop: 24,
              padding: 22,
              border: '1px solid #e5e7eb',
              borderRadius: 12,
            }}>
              <h3 style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <User size={20} /> Profile Information
              </h3>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 18,
                marginTop: 18,
              }}>
                <div>
                  <small style={{ color: '#64748b' }}>Full Name</small>
                  <p><strong>{customerName}</strong></p>
                </div>

                <div>
                  <small style={{ color: '#64748b' }}>Email Address</small>
                  <p style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                    <Mail size={16} />
                    <strong>{user?.email || 'Not available'}</strong>
                  </p>
                </div>

                <div>
                  <small style={{ color: '#64748b' }}>Account Role</small>
                  <p><strong>{user?.role || 'CUSTOMER'}</strong></p>
                </div>

                <div>
                  <small style={{ color: '#64748b' }}>Customer ID</small>
                  <p><strong>{user?.customerId || 'Not available'}</strong></p>
                </div>
              </div>
            </div>

            <div style={{
              marginTop: 22,
              padding: 22,
              border: '1px solid #e5e7eb',
              borderRadius: 12,
            }}>
              <h3>Notification Preferences</h3>
              <p style={{ color: '#64748b' }}>
                Choose which notification types appear in your dashboard.
              </p>

              {[
                {
                  key: 'transactionAlerts',
                  title: 'Transaction Alerts',
                  description: 'Show deposit, withdrawal and transfer alerts.',
                },
                {
                  key: 'loanAlerts',
                  title: 'Loan Alerts',
                  description: 'Loan application and decision alerts.',
                },
                {
                  key: 'securityAlerts',
                  title: 'Security Alerts',
                  description: 'Important account security notifications.',
                },
                {
                  key: 'emailNotifications',
                  title: 'Email Notifications Preference',
                  description: 'Save your preference for email notifications.',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 15,
                    padding: '16px 0',
                    borderBottom: '1px solid #e5e7eb',
                    cursor: 'pointer',
                  }}
                >
                  <span>
                    <strong>{item.title}</strong>
                    <small style={{
                      display: 'block',
                      color: '#64748b',
                      marginTop: 5,
                    }}>
                      {item.description}
                    </small>
                  </span>

                  <input
                    type="checkbox"
                    checked={Boolean(settings[item.key])}
                    onChange={(event) =>
                      updateSetting(item.key, event.target.checked)
                    }
                  />
                </label>
              ))}

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                marginTop: 22,
                flexWrap: 'wrap',
              }}>
                <button
                  onClick={saveSettings}
                  style={{
                    padding: '11px 20px',
                    border: 0,
                    borderRadius: 8,
                    background: '#172554',
                    color: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  Save Preferences
                </button>

                {settingsSaved && (
                  <span style={{ color: '#15803d', fontWeight: 600 }}>
                    Preferences saved successfully!
                  </span>
                )}
              </div>
            </div>

            <div style={{
              marginTop: 22,
              padding: 20,
              background: '#fff7ed',
              border: '1px solid #fed7aa',
              borderRadius: 12,
            }}>
              <h3>Security Information</h3>
              <p style={{ color: '#9a3412' }}>
                Password changes and sensitive account updates are not
                available in this settings screen yet.
              </p>
            </div>
          </section>
        )}

        {activePage === 'Accounts' && <Accounts />}
        {activePage === 'Transactions' && <Transactions />}
        {activePage === 'Transfers' && <Transactions />}
        {activePage === 'Loans' && <Loans />}
        {activePage === 'KYC Verification' && <Kyc />}
        {activePage === 'Complaints' && <Complaints />}
        {activePage === 'AI Assistant' && <AiAssistant />}

        {activePage === 'Workflow Monitor' && (
          isAdmin ? (
            <WorkflowMonitor />
          ) : (
            <section className="empty-page">
              <h2>Access Denied</h2>
              <p>Only administrators can access Workflow Monitor.</p>
              <button onClick={() => changePage('Dashboard')}>
                Back to Dashboard
              </button>
            </section>
          )
        )}

      </main>
    </div>
  );
}

export default Dashboard;
