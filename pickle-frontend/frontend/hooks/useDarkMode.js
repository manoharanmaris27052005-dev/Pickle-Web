// ============================================================
// FILE: src/hooks/useDarkMode.js
// ============================================================
import { useState, useEffect } from 'react';

export default function useDarkMode() {
  const [dark, setDark] = useState(
    () => localStorage.getItem('theme') === 'dark' ||
          window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  return [dark, setDark];
}


// ============================================================
// FILE: src/components/common/DarkModeToggle.js
// ============================================================
import React from 'react';
import useDarkMode from '../../hooks/useDarkMode';

export default function DarkModeToggle() {
  const [dark, setDark] = useDarkMode();

  return (
    <button
      onClick={() => setDark(v => !v)}
      aria-label="Toggle dark mode"
      style={{
        background: 'rgba(255,255,255,.08)',
        border: '1px solid rgba(255,255,255,.15)',
        borderRadius: '20px',
        padding: '5px 12px',
        color: '#fff',
        fontSize: '1rem',
        cursor: 'pointer',
        transition: 'all .2s',
        lineHeight: 1,
      }}
      title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {dark ? '☀️' : '🌙'}
    </button>
  );
}


// ============================================================
// ADD THIS to src/index.css for dark mode CSS variables:
// ============================================================
/*
[data-theme="dark"] {
  --cream:   #1A0E08;
  --cream2:  #2A1810;
  --cream3:  #3D2418;
  --wht:     #1E1108;
  --dark:    #0A0402;
  --txt:     #F5E8D8;
  --muted:   #B08060;
  --shadow-sm: 0 2px 8px rgba(0,0,0,.4);
  --shadow-md: 0 4px 20px rgba(0,0,0,.5);
  --shadow-lg: 0 8px 40px rgba(0,0,0,.6);
}
*/
