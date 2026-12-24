
import { useEffect, useState } from 'react';

import {
  MessageSquare,
  RefreshCw,
  CheckCircle,
  FileText,
} from 'lucide-react';

import api from '../services/api';
import './Auth.css';

const categories = [
  'ACCOUNT',
  'TRANSACTION',
  'CARD',
  'LOAN',
  'KYC',
  'OTHER',
];

function formatDate(value) {
  if (!value) return 'Not resolved';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('en-IN');
}

function Complaints() {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: 'ACCOUNT',
  });

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/complaints/my-complaints')
      .then((response) => {
        if (active) {
          setComplaints(response.data || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.response?.data?.detail ||
            'Unable to load complaints.'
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

    if (!formData.subject.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (formData.subject.trim().length > 150) {
      setError('Subject cannot exceed 150 characters.');
      return;
    }

    if (formData.description.trim().length > 2000) {
      setError('Description cannot exceed 2000 characters.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/complaints/submit', {
        subject: formData.subject.trim(),
        description: formData.description.trim(),
        category: formData.category,
      });

      setSuccess(
        `Complaint #${response.data.id} submitted successfully.`
      );

      setFormData({
        subject: '',
        description: '',
        category: 'ACCOUNT',
      });

      try {
        const complaintsResponse = await api.get(
          '/complaints/my-complaints'
        );

        setComplaints(complaintsResponse.data || []);
      } catch {
        setSuccess(
          `Complaint #${response.data.id} submitted successfully. Refresh to update your complaint list.`
        );
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Complaint submission failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setError('');

    try {
      const response = await api.get('/complaints/my-complaints');
      setComplaints(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to refresh complaints.'
      );
    }
  };

  const statusClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'RESOLVED':
        return 'amount-income';
      case 'REJECTED':
        return 'amount-expense';
      default:
        return '';
    }
  };

  return (
    <div className="dashboard">

      <section className="welcome-section">
        <div>
          <h2>Customer Support</h2>
          <p>Submit complaints and track their resolution status.</p>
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
            <CheckCircle size={23} />
            <div>
              <h3>Complaint Submitted</h3>
              <p>{success}</p>
            </div>
          </div>
        </div>
      )}

      <section className="quick-section">

        <div className="section-heading">
          <div>
            <h3>Submit a Complaint</h3>
            <p>Tell us about your banking issue.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <label htmlFor="category">
            Complaint Category
          </label>

          <select
            id="category"
            name="category"
            value={formData.category}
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
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <label htmlFor="subject">
            Complaint Subject
          </label>

          <div className="auth-input">
            <FileText size={18} />

            <input
              id="subject"
              name="subject"
              type="text"
              placeholder="Enter complaint subject"
              maxLength={150}
              value={formData.subject}
              onChange={handleChange}
              required
            />
          </div>

          <label htmlFor="description">
            Complaint Description
          </label>

          <div style={{ marginTop: '8px', marginBottom: '20px' }}>
            <textarea
              id="description"
              name="description"
              placeholder="Describe your banking issue..."
              rows={5}
              maxLength={2000}
              value={formData.description}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '9px',
                border: '1px solid #a6c7ed',
                resize: 'vertical',
                font: 'inherit',
              }}
            />
            <small>
              {formData.description.length}/2000 characters
            </small>
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting}
            style={{ maxWidth: '350px' }}
          >
            <MessageSquare size={18} />
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>

        </form>

      </section>

      <section className="transactions-section">

        <div className="section-heading">
          <div>
            <h3>My Complaints</h3>
            <p>Track your submitted complaints.</p>
          </div>

          <button
            className="view-all"
            onClick={handleRefresh}
            title="Refresh complaints"
            disabled={loading}
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (

          <p>Loading complaints...</p>

        ) : complaints.length === 0 ? (

          <div style={{ padding: '25px', textAlign: 'center' }}>
            <MessageSquare size={35} />
            <p>No complaints found.</p>
            <p>Submit your first complaint above.</p>
          </div>

        ) : (

          <div className="transaction-table">

            <div className="table-header">
              <span>SUBJECT</span>
              <span>CATEGORY</span>
              <span>STATUS</span>
              <span>PRIORITY</span>
            </div>

            {complaints.map((complaint) => (
              <div
                className="transaction-row"
                key={complaint.id}
              >
                <strong>{complaint.subject}</strong>

                <span>{complaint.category}</span>

                <strong className={statusClass(complaint.status)}>
                  {complaint.status}
                </strong>

                <span>{complaint.priority}</span>

                <div style={{ gridColumn: '1 / -1', padding: '8px 0' }}>
                  <small>
                    Complaint #{complaint.id}
                  </small>

                  <p>{complaint.description}</p>

                  <p>
                    Submitted: {formatDate(complaint.submittedAt)}
                  </p>

                  <p>
                    Resolved: {formatDate(complaint.resolvedAt)}
                  </p>

                  <p>
                    Remarks: {complaint.remarks || 'No remarks'}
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

export default Complaints;
