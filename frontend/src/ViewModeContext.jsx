import { createContext, useContext, useState, useEffect } from 'react';

const ViewModeContext = createContext({
  viewMode: 'desktop',
  setViewMode: () => {},
  isMobile: false,
});

function isUserAgentMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function getInitialMode() {
  try {
    const saved = localStorage.getItem('viewMode');
    if (saved === 'mobile' || saved === 'desktop') return saved;
  } catch {}
  return isUserAgentMobile() ? 'mobile' : 'desktop';
}

const initialMode = getInitialMode();

export function ViewModeProvider({ children }) {
  const [viewMode, setViewModeState] = useState(initialMode);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSetViewMode = (mode) => {
    setViewModeState(mode);
    document.documentElement.setAttribute('data-view-mode', mode);
    try { localStorage.setItem('viewMode', mode); } catch {}
  };

  return (
    <ViewModeContext.Provider value={{ viewMode, setViewMode: handleSetViewMode, isMobile }}>
      {children}
    </ViewModeContext.Provider>
  );
}

export const useViewMode = () => useContext(ViewModeContext);
