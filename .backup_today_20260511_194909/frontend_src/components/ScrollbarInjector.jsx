import { useEffect, useState } from 'react';
import { api } from '../api';

export default function ScrollbarInjector() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    api.getScrollbar()
      .then(data => setConfig(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!config) return;

    const width = config.width || 4;
    const trackBg = config.track_bg || 'transparent';
    const thumbBg = config.thumb_bg || '#7B2FFF';
    const thumbHover = config.thumb_hover || '#9B5FFF';
    const borderRadius = config.border_radius || 2;

    const root = document.documentElement;
    root.style.setProperty('--scrollbar-width', `${width}px`);
    root.style.setProperty('--scrollbar-track-bg', trackBg);
    root.style.setProperty('--scrollbar-thumb-bg', thumbBg);
    root.style.setProperty('--scrollbar-thumb-hover', thumbHover);
    root.style.setProperty('--scrollbar-radius', `${borderRadius}px`);

    return () => {
      root.style.setProperty('--scrollbar-width', '4px');
      root.style.setProperty('--scrollbar-track-bg', 'transparent');
      root.style.setProperty('--scrollbar-thumb-bg', '#7B2FFF');
      root.style.setProperty('--scrollbar-thumb-hover', '#9B5FFF');
      root.style.setProperty('--scrollbar-radius', '2px');
    };
  }, [config]);

  if (!config || !config.enabled) return null;

  let items = [];
  try {
    items = typeof config.content === 'string'
      ? JSON.parse(config.content)
      : (Array.isArray(config.content) ? config.content : []);
  } catch { items = []; }

  if (!items.length) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        width: '100%',
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', overflowX: 'auto', scrollbarWidth: 'none' }}>
        <style>{`
          .scrollbar-ticker::-webkit-scrollbar { display: none; }
          .scrollbar-ticker { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
        <div className="scrollbar-ticker">
          {items.map((item, i) => {
            const content = (
              <span
                key={i}
                style={{
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  padding: '9px 24px',
                  display: 'inline-block',
                }}
              >
                {item.icon ? `${item.icon}  ` : ''}{item.text}
              </span>
            );
            if (item.url) {
              return (
                <a
                  key={i}
                  href={item.url}
                  style={{
                    textDecoration: 'none',
                    background: 'linear-gradient(135deg, #7B2FFF, #9B5FFF)',
                    display: 'inline-block',
                    pointerEvents: 'auto',
                  }}
                >
                  {content}
                </a>
              );
            }
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  background: 'linear-gradient(135deg, #7B2FFF, #9B5FFF)',
                }}
              >
                {content}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
