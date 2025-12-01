import { useState, useEffect } from 'react';

interface AccessibilitySettings {
  fontSize: 'small' | 'medium' | 'large';
  font: 'default' | 'dyslexia';
  theme: 'light' | 'calm' | 'highcontrast';
  focusMode: boolean;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontSize: 'medium',
  font: 'default',
  theme: 'light',
  focusMode: false,
};

export function useAccessibilitySettings() {
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('a11y-settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load accessibility settings:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('a11y-settings', JSON.stringify(settings));
      applySettings(settings);
    }
  }, [settings, isLoaded]);

  const applySettings = (s: AccessibilitySettings) => {
    const root = document.documentElement;

    // Apply font size
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px',
    };
    root.style.fontSize = fontSizeMap[s.fontSize];

    // Apply font family
    if (s.font === 'dyslexia') {
      // Add OpenDyslexic font from CDN
      if (!document.querySelector('link[href*="opendyslexic"]')) {
        const link = document.createElement('link');
        link.href = 'https://fonts.googleapis.com/css2?family=OpenDyslexic:wght@400;700&display=swap';
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      root.style.fontFamily = '"OpenDyslexic", sans-serif';
    } else {
      root.style.fontFamily = 'inherit';
    }

    // Apply theme
    const themeMap = {
      light: {
        '--bg-primary': '#ffffff',
        '--bg-secondary': '#f8fafc',
        '--text-primary': '#1e293b',
        '--text-secondary': '#64748b',
        '--border': '#e2e8f0',
      },
      calm: {
        '--bg-primary': '#f0f9ff',
        '--bg-secondary': '#e0f2fe',
        '--text-primary': '#0c2d4d',
        '--text-secondary': '#475569',
        '--border': '#bae6fd',
      },
      highcontrast: {
        '--bg-primary': '#ffffff',
        '--bg-secondary': '#f5f5f5',
        '--text-primary': '#000000',
        '--text-secondary': '#333333',
        '--border': '#000000',
      },
    };

    const colors = themeMap[s.theme];
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(key, value as string);
    });

    // Apply focus mode
    if (s.focusMode) {
      root.classList.add('focus-mode');
    } else {
      root.classList.remove('focus-mode');
    }
  };

  return { settings, setSettings };
}
