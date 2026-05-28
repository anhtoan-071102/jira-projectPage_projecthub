import React, { useState, useEffect } from 'react';
import { view, invoke } from '@forge/bridge';

const STATUS_COLORS = {
  'To Do':       { bg: '#DFE1E6', text: '#172B4D' },
  'In Progress': { bg: '#DEEBFF', text: '#0052CC' },
  'Done':        { bg: '#E3FCEF', text: '#006644' },
};

function StatusBadge({ name }) {
  const c = STATUS_COLORS[name] || { bg: '#DFE1E6', text: '#172B4D' };
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '10px',
      fontSize: '11px',
      fontWeight: '600',
      background: c.bg,
      color: c.text,
    }}>
      {name}
    </span>
  );
}

function RecentIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const ctx = await view.getContext();
        const projectKey = ctx.extension.project.key;

        const result = await invoke('getRecentIssues', { projectKey });
        if (result.error) {
          setError(`Could not load issues: ${result.error}`);
        } else {
          setIssues(result.issues || []);
        }
      } catch (err) {
        setError('Failed to load recent issues.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div style={{ padding: '40px', color: '#6B778C' }}>Loading...</div>;

  return (
    <div>
      <h1 style={headingStyle}>Recent Issues</h1>
      {error && (
        <div style={{ marginBottom: '16px', padding: '12px 16px', background: '#FFEBE6', borderRadius: '4px', color: '#BF2600', fontSize: '14px' }}>
          {error}
        </div>
      )}
      {issues.length === 0 && !error ? (
        <p style={{ color: '#6B778C' }}>No issues found in this project.</p>
      ) : issues.length > 0 && (
        <div style={{ background: '#fff', border: '1px solid #DFE1E6', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #DFE1E6', background: '#F4F5F7' }}>
                {['Key', 'Summary', 'Status', 'Priority', 'Assignee', 'Created'].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {issues.map((issue, idx) => (
                <tr key={issue.id} style={{ borderBottom: idx < issues.length - 1 ? '1px solid #DFE1E6' : 'none' }}>
                  <td style={tdStyle}>
                    <span style={{ fontWeight: '600', color: '#0052CC', fontSize: '13px' }}>{issue.key}</span>
                  </td>
                  <td style={{ ...tdStyle, maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {issue.summary}
                  </td>
                  <td style={tdStyle}>
                    <StatusBadge name={issue.status || '—'} />
                  </td>
                  <td style={tdStyle}>{issue.priority || '—'}</td>
                  <td style={tdStyle}>{issue.assignee || 'Unassigned'}</td>
                  <td style={tdStyle}>{formatDate(issue.created)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

const headingStyle = {
  fontSize: '24px', fontWeight: '700', color: '#172B4D', marginTop: 0, marginBottom: '24px',
};
const thStyle = {
  padding: '10px 16px', textAlign: 'left', color: '#6B778C',
  fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px',
};
const tdStyle = { padding: '12px 16px', color: '#172B4D', fontSize: '14px' };

export default RecentIssues;
