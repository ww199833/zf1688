import { useViewMode } from '../ViewModeContext';

export default function MobileToggle() {
  const { viewMode, setViewMode } = useViewMode();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        left: 20,
        zIndex: 9999,
        display: 'flex',
        background: '#fff',
        borderRadius: 999,
        boxShadow: '0 4px 20px rgba(0,0,0,0.18)',
        border: '1px solid var(--border)',
        overflow: 'hidden',
      }}
    >
      <button
        onClick={() => setViewMode('desktop')}
        title="電腦版"
        style={{
          padding: '8px 14px',
          fontSize: 12,
          fontWeight: 700,
          border: 'none',
          cursor: 'pointer',
          background: viewMode === 'desktop' ? 'var(--primary)' : '#fff',
          color: viewMode === 'desktop' ? '#fff' : 'var(--text-light)',
          transition: 'all 0.2s',
          letterSpacing: 0.5,
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
          <line x1="8" y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
        電腦版
      </button>
      <button
        onClick={() => setViewMode('mobile')}
        title="手機版"
        style={{
          padding: '8px 14px',
          fontSize: 12,
          fontWeight: 700,
          border: 'none',
          cursor: 'pointer',
          background: viewMode === 'mobile' ? 'var(--primary)' : '#fff',
          color: viewMode === 'mobile' ? '#fff' : 'var(--text-light)',
          transition: 'all 0.2s',
          letterSpacing: 0.5,
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
          <line x1="12" y1="18" x2="12.01" y2="18"/>
        </svg>
        手機版
      </button>
    </div>
  );
}
