import React, { useState, useEffect } from 'react';
import { view, invoke } from '@forge/bridge';

function Avatar({ member }) {
  const initial = (member.displayName || '?').charAt(0).toUpperCase();

  if (member.avatarUrl) {
    return (
      <img
        src={member.avatarUrl}
        alt={member.displayName}
        style={{ width: 48, height: 48, borderRadius: '50%', flexShrink: 0 }}
      />
    );
  }
  return (
    <div style={{
      width: 48, height: 48, borderRadius: '50%',
      background: '#0052CC', color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '18px', fontWeight: '700', flexShrink: 0,
    }}>
      {initial}
    </div>
  );
}

function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const ctx = await view.getContext();
        const projectKey = ctx.extension.project.key;

        const result = await invoke('getTeamMembers', { projectKey });
        if (result.error) {
          setError(`Could not load team: ${result.error}`);
        } else {
          setMembers(result.members || []);
        }
      } catch (err) {
        setError('Failed to load team data.');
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
      <h1 style={headingStyle}>Team</h1>
      <p style={{ color: '#6B778C', fontSize: '14px', marginTop: -16, marginBottom: '24px' }}>
        Project members with assigned issues
      </p>
      {error && (
        <div style={{ padding: '12px 16px', background: '#FFEBE6', borderRadius: '4px', color: '#BF2600', fontSize: '14px', marginBottom: '16px' }}>
          {error}
        </div>
      )}
      {members.length === 0 && !error && (
        <p style={{ color: '#6B778C' }}>No active assignees found in the last 7 days.</p>
      )}
      {members.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
          {members.map(member => (
            <div key={member.accountId} style={{
              display: 'flex', alignItems: 'center', gap: '14px',
              padding: '16px',
              background: '#fff', border: '1px solid #DFE1E6',
              borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            }}>
              <Avatar member={member} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: '600', color: '#172B4D', fontSize: '14px', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {member.displayName}
                </div>
                {member.emailAddress && (
                  <div style={{ color: '#6B778C', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {member.emailAddress}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const headingStyle = {
  fontSize: '24px', fontWeight: '700', color: '#172B4D', marginTop: 0, marginBottom: '8px',
};

export default Team;
