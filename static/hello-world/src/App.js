import React, { useState, useEffect, useRef } from 'react';
import { Router, Routes, Route, Navigate } from 'react-router-dom';
import { view, invoke } from '@forge/bridge';
import Sidebar from './Sidebar';
import Overview from './pages/Overview';
import RecentIssues from './pages/RecentIssues';
import Team from './pages/Team';

function App() {
  const [historyState, setHistoryState] = useState(null);
  const [navigator, setNavigator] = useState(null);
  const [initError, setInitError] = useState(null);
  const [pingResult, setPingResult] = useState(null);
  const unsubscribeRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        // Step 1: Test resolver connectivity
        const pong = await invoke('ping');
        console.log('[App] ping result:', pong);
        setPingResult(pong);

        // Step 2: Create Forge history for routing
        const history = await view.createHistory();
        console.log('[App] history created, action:', history.action, 'pathname:', history.location?.pathname);
        setNavigator(history);
        setHistoryState({
          action: history.action,
          location: history.location,
        });

        const unsubscribe = history.listen((location, action) => {
          setHistoryState({ action, location });
        });
        unsubscribeRef.current = unsubscribe;
      } catch (err) {
        console.error('[App] init error:', err);
        setInitError(String(err));
      }
    })();

    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, []);

  // Show init error prominently for debugging
  if (initError) {
    return (
      <div style={{ padding: '32px', fontFamily: 'monospace' }}>
        <h2 style={{ color: '#BF2600' }}>App Init Error</h2>
        <pre style={{ background: '#FFEBE6', padding: '16px', borderRadius: '4px', fontSize: '13px', whiteSpace: 'pre-wrap' }}>
          {initError}
        </pre>
        {pingResult && (
          <p style={{ color: '#006644' }}>✓ Resolver ping OK: {JSON.stringify(pingResult)}</p>
        )}
      </div>
    );
  }

  if (!navigator || !historyState) {
    return (
      <div style={{ padding: '32px', fontFamily: 'sans-serif', color: '#6B778C' }}>
        <p>Initializing...</p>
        {pingResult && (
          <p style={{ color: '#006644', fontSize: '13px' }}>✓ Resolver reachable (ping: {pingResult.ts})</p>
        )}
      </div>
    );
  }

  return (
    <Router
      navigator={navigator}
      navigationType={historyState.action}
      location={historyState.location}
    >
      <div style={{ display: 'flex', minHeight: '100vh', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
        <Sidebar />
        <main style={{ flex: 1, padding: '32px', background: '#F4F5F7', overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<Overview />} />
            <Route path="/recent-issues" element={<RecentIssues />} />
            <Route path="/team" element={<Team />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
