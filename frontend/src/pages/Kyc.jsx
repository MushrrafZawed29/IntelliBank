
import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  FileText,
  CheckCircle,
} from 'lucide-react';

import api from '../services/api';
import './Auth.css';

const documentTypes = [
  'AADHAAR',
  'PAN',
  'PASSPORT',
  'VOTER_ID',
];

function formatDate(value) {
  if (!value) return 'Not verified';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('en-IN');
}

function Kyc() {
  const [documentType, setDocumentType] = useState('PAN');
  const [documentNumber, setDocumentNumber] = useState('');
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/kyc/my-kyc')
      .then((response) => {
        if (active) {
          setApplications(response.data || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            'Unable to load KYC applications.'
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    const cleanedNumber = documentNumber.trim();

    if (cleanedNumber.length < 4 || cleanedNumber.length > 30) {
      setError('Document number must contain 4 to 30 characters.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post('/kyc/submit', {
        documentType,
        documentNumber: cleanedNumber,
      });

      setSuccess(
        `KYC application #${response.data.id} submitted successfully.`
      );

      setDocumentNumber('');

      try {
        const applicationsResponse = await api.get('/kyc/my-kyc');
        setApplications(applicationsResponse.data || []);
      } catch {
        setSuccess(
          `KYC application #${response.data.id} submitted successfully. Refresh to update your application list.`
        );
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'KYC submission failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setError('');

    try {
      const response = await api.get('/kyc/my-kyc');
      setApplications(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to refresh KYC applications.'
      );
    }
  };

  const statusClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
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
          <h2>KYC Verification</h2>
          <p>
            Submit your identity details and track verification status.
          </p>
        </div>
      </section>

      <div className="auth-error">
        Demo KYC only: no actual document image is uploaded or verified.
        Use dummy document numbers for testing, never real identity numbers.
      </div>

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
              <h3>KYC Submitted</h3>
              <p>{success}</p>
            </div>
          </div>
        </div>
      )}

      <section className="quick-section">

        <div className="section-heading">
          <div>
            <h3>Submit KYC Application</h3>
            <p>
              Choose a document type and enter a demo document number.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <label htmlFor="documentType">
            Document Type
          </label>

          <select
            id="documentType"
            value={documentType}
            onChange={(event) => setDocumentType(event.target.value)}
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
            {documentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <label htmlFor="documentNumber">
            Demo Document Number
          </label>

          <div className="auth-input">
            <FileText size={18} />

            <input
              id="documentNumber"
              type="text"
              placeholder="Enter dummy document number"
              value={documentNumber}
              onChange={(event) => setDocumentNumber(event.target.value)}
              minLength={4}
              maxLength={30}
              required
            />
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting}
            style={{ maxWidth: '350px' }}
          >
            {submitting ? 'Submitting...' : 'Submit KYC'}
          </button>

        </form>

      </section>

      <section className="transactions-section">

        <div className="section-heading">
          <div>
            <h3>My KYC Applications</h3>
            <p>Track your identity verification applications.</p>
          </div>

          <button
            className="view-all"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh KYC applications"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {loading ? (

          <p>Loading KYC applications...</p>

        ) : applications.length === 0 ? (

          <div style={{ padding: '25px', textAlign: 'center' }}>
            <ShieldCheck size={35} />
            <p>No KYC applications found.</p>
          </div>

        ) : (

          <div className="transaction-table">

            <div className="table-header">
              <span>DOCUMENT TYPE</span>
              <span>STATUS</span>
              <span>SUBMITTED</span>
              <span>VERIFIED</span>
            </div>

            {applications.map((application) => (
              <div
                className="transaction-row"
                key={application.id}
              >
                <strong>{application.documentType}</strong>

                <strong className={statusClass(application.status)}>
                  {application.status}
                </strong>

                <span>{formatDate(application.submissionDate)}</span>

                <span>{formatDate(application.verificationDate)}</span>

                <div style={{ gridColumn: '1 / -1', padding: '8px 0' }}>
                  <small>Application #{application.id}</small>
                  <p>
                    Remarks: {application.remarks || 'No remarks'}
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

export default Kyc;
