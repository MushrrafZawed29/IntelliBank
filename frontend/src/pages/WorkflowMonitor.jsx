
import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Workflow,
} from 'lucide-react';

import api from '../services/api';

const formatDate = (value) => {
  if (!value) return 'Not processed';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('en-IN');
};

function WorkflowMonitor() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWorkflows = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/admin/workflows');

      setWorkflows(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load workflows. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchWorkflows = async () => {
      try {
        const response = await api.get('/admin/workflows');

        if (isMounted) {
          setWorkflows(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Unable to load workflows. Please try again.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWorkflows();

    return () => {
      isMounted = false;
    };
  }, []);

  const completed = workflows.filter(
    (item) => item.status?.toUpperCase() === 'COMPLETED'
  ).length;

  const pending = workflows.filter(
    (item) => item.status?.toUpperCase() === 'PENDING'
  ).length;

  const failed = workflows.filter(
    (item) => item.status?.toUpperCase() === 'FAILED'
  ).length;

  const stats = [
    {
      title: 'Total Workflows',
      value: workflows.length,
      icon: Workflow,
    },
    {
      title: 'Completed',
      value: completed,
      icon: CheckCircle2,
    },
    {
      title: 'Pending',
      value: pending,
      icon: Clock,
    },
    {
      title: 'Failed',
      value: failed,
      icon: AlertCircle,
    },
  ];

  return (
    <div style={{ padding: '24px', width: '100%' }}>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '24px',
      }}>
        <div>
          <h2 style={{ marginBottom: '6px' }}>
            Workflow Automation Monitor
          </h2>

          <p style={{ color: '#777', margin: 0 }}>
            Monitor IntelliBank automated banking processes.
          </p>
        </div>

        <button
          onClick={loadWorkflows}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            border: 'none',
            borderRadius: '8px',
            background: '#172554',
            color: 'white',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: '14px',
            marginBottom: '20px',
            background: '#fee2e2',
            color: '#991b1b',
            borderRadius: '8px',
          }}
        >
          {error}
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '28px',
      }}>
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              style={{
                background: 'white',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                color: '#64748b',
              }}>
                <span>{stat.title}</span>
                <Icon size={21} />
              </div>

              <h2 style={{
                fontSize: '28px',
                margin: '14px 0 0',
              }}>
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div style={{
        background: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        overflowX: 'auto',
      }}>
        <div style={{ padding: '20px' }}>
          <h3 style={{ margin: 0 }}>
            Workflow Execution History
          </h3>

          <p style={{ color: '#777', marginBottom: 0 }}>
            Latest automated workflow records
          </p>
        </div>

        {loading ? (
          <div style={{
            padding: '30px',
            textAlign: 'center',
          }}>
            <RefreshCw size={25} />
            <p>Loading workflow records...</p>
          </div>
        ) : workflows.length === 0 ? (
          <div style={{
            padding: '30px',
            textAlign: 'center',
          }}>
            No workflow records found.
          </div>
        ) : (
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            minWidth: '850px',
            textAlign: 'left',
          }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {[
                  'ID',
                  'WORKFLOW TYPE',
                  'REFERENCE ID',
                  'STATUS',
                  'CREATED AT',
                  'PROCESSED AT',
                ].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      padding: '14px',
                      fontSize: '12px',
                      color: '#64748b',
                      borderBottom: '1px solid #e5e7eb',
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {workflows.map((item) => {
                const status = item.status?.toUpperCase();

                const statusColor =
                  status === 'COMPLETED'
                    ? '#15803d'
                    : status === 'FAILED'
                      ? '#b91c1c'
                      : '#b45309';

                return (
                  <tr key={item.id}>
                    <td style={{ padding: '14px' }}>
                      {item.id}
                    </td>

                    <td style={{ padding: '14px' }}>
                      {item.workflowType}
                    </td>

                    <td style={{ padding: '14px' }}>
                      {item.referenceId ?? 'N/A'}
                    </td>

                    <td style={{ padding: '14px' }}>
                      <span style={{
                        color: statusColor,
                        background: '#f1f5f9',
                        padding: '5px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}>
                        {status || 'UNKNOWN'}
                      </span>
                    </td>

                    <td style={{ padding: '14px' }}>
                      {formatDate(item.createdAt)}
                    </td>

                    <td style={{ padding: '14px' }}>
                      {formatDate(item.processedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default WorkflowMonitor;
