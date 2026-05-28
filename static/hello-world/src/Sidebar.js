import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Overview', route: '/overview' },
  { label: 'Recent Issues', route: '/recent-issues' },
  { label: 'Team', route: '/team' },
];

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav style={{
      width: '220px',
      minHeight: '100vh',
      background: '#fff',
      borderRight: '1px solid #DFE1E6',
      padding: '24px 0',
      flexShrink: 0,
    }}>
      <div style={{ padding: '0 16px 20px', borderBottom: '1px solid #DFE1E6' }}>
        <span style={{ fontWeight: '700', fontSize: '16px', color: '#172B4D' }}>
          Project Hub
        </span>
      </div>
      <ul style={{ listStyle: 'none', padding: '12px 8px', margin: 0 }}>
        {NAV_ITEMS.map(({ label, route }) => {
          const isActive = location.pathname === route;
          return (
            <li key={route} style={{ marginBottom: '4px' }}>
              <button
                onClick={() => navigate(route)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  background: isActive ? '#0052CC' : 'transparent',
                  color: isActive ? '#fff' : '#172B4D',
                  cursor: 'pointer',
                  fontWeight: isActive ? '600' : '400',
                  fontSize: '14px',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = '#EBECF0';
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default Sidebar;
