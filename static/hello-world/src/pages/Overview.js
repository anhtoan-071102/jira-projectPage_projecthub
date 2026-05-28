import React, { useState, useEffect } from 'react';
import { view, invoke } from '@forge/bridge';

function InfoCard({ title, value, color }) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #DFE1E6',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    }}>
      <div style={{ color: '#6B778C', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
        {title}
      </div>
      <div style={{ fontSize: '28px', fontWeight: '700', color: color || '#172B4D' }}>
        {value}
      </div>
    </div>
  );
}

function Overview() {
  const [project, setProject] = useState(null);
  const [issueCount, setIssueCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        // Get project key/type from Forge context (no API needed)
        const ctx = await view.getContext();
        const proj = ctx.extension.project;
        setProject(proj);

        // Call resolver server-side to count issues
        const result = await invoke('getIssueCount', { projectKey: proj.key });
        if (result.error) {
          setError(`Could not load issue count: ${result.error}`);
        } else {
          setIssueCount(result.total);
        }
      } catch (err) {
        setError('Failed to load project data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 style={headingStyle}>Overview</h1>
      {error && <ErrorBox message={error} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', maxWidth: '720px' }}>
        <InfoCard title="Project Key" value={project?.key || '—'} color="#0052CC" />
        <InfoCard title="Project Type" value={capitalize(project?.type || '—')} />
        <InfoCard title="Total Issues" value={issueCount != null ? issueCount : '—'} color="#36B37E" />
      </div>
    </div>
  );
}

function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ');
}

function Spinner() {
  return <div style={{ padding: '40px', color: '#6B778C' }}>Loading...</div>;
}

function ErrorBox({ message }) {
  return (
    <div style={{ marginBottom: '16px', padding: '12px 16px', background: '#FFEBE6', borderRadius: '4px', color: '#BF2600', fontSize: '14px' }}>
      {message}
    </div>
  );
}

const headingStyle = {
  fontSize: '24px',
  fontWeight: '700',
  color: '#172B4D',
  marginTop: 0,
  marginBottom: '24px',
};

export default Overview;
