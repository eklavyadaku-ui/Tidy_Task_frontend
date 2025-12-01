import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Settings, X } from 'lucide-react';

interface AccessibilitySettings {
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  fontFamily: 'default' | 'dyslexia-friendly';
  theme: 'light' | 'dark' | 'high-contrast';
  focusMode: boolean;
}

export function AccessibilityPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<AccessibilitySettings>({
    fontSize: 'medium',
    fontFamily: 'default',
    theme: 'light',
    focusMode: false
  });

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('a11ySettings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('a11ySettings', JSON.stringify(settings));
    applyAccessibilitySettings(settings);
  }, [settings]);

  const applyAccessibilitySettings = (config: AccessibilitySettings) => {
    const root = document.documentElement;
    
    // Apply font size
    const fontSizeMap = {
      'small': '14px',
      'medium': '16px',
      'large': '18px',
      'extra-large': '20px'
    };
    root.style.fontSize = fontSizeMap[config.fontSize];

    // Apply font family
    if (config.fontFamily === 'dyslexia-friendly') {
      root.style.fontFamily = 'OpenDyslexic, sans-serif';
    } else {
      root.style.fontFamily = 'inherit';
    }

    // Apply theme
    if (config.theme === 'dark') {
      document.body.classList.add('dark-theme');
      document.body.classList.remove('high-contrast-theme');
    } else if (config.theme === 'high-contrast') {
      document.body.classList.add('high-contrast-theme');
      document.body.classList.remove('dark-theme');
    } else {
      document.body.classList.remove('dark-theme', 'high-contrast-theme');
    }

    // Apply focus mode
    if (config.focusMode) {
      document.body.classList.add('focus-mode');
    } else {
      document.body.classList.remove('focus-mode');
    }
  };

  const handleFontSizeChange = (size: 'small' | 'medium' | 'large' | 'extra-large') => {
    setSettings({ ...settings, fontSize: size });
  };

  const handleFontFamilyChange = (family: 'default' | 'dyslexia-friendly') => {
    setSettings({ ...settings, fontFamily: family });
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'high-contrast') => {
    setSettings({ ...settings, theme });
  };

  const handleFocusModeChange = (enabled: boolean) => {
    setSettings({ ...settings, focusMode: enabled });
  };

  return (
    <>
      {/* Accessibility Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 left-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition z-30"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="Accessibility Settings"
      >
        <Settings size={24} />
      </motion.button>

      {/* Accessibility Panel */}
      {isOpen && (
        <motion.div
          className="fixed bottom-24 left-8 bg-white rounded-2xl shadow-2xl p-6 w-80 z-40 border border-blue-200"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Accessibility</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Font Size */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Font Size
            </label>
            <div className="space-y-2">
              {['small', 'medium', 'large', 'extra-large'].map((size) => (
                <motion.button
                  key={size}
                  onClick={() => handleFontSizeChange(size as any)}
                  className={`w-full px-4 py-2 rounded-lg transition font-medium ${
                    settings.fontSize === size
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {size.charAt(0).toUpperCase() + size.slice(1)}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Font Family */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Font Type
            </label>
            <div className="space-y-2">
              <motion.button
                onClick={() => handleFontFamilyChange('default')}
                className={`w-full px-4 py-2 rounded-lg transition font-medium ${
                  settings.fontFamily === 'default'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Default
              </motion.button>
              <motion.button
                onClick={() => handleFontFamilyChange('dyslexia-friendly')}
                className={`w-full px-4 py-2 rounded-lg transition font-medium` + (settings.fontFamily === 'dyslexia-friendly' ? ' bg-blue-600 text-white' : ' bg-gray-100 text-gray-700 hover:bg-gray-200')}
                style={settings.fontFamily === 'dyslexia-friendly' ? {} : { fontFamily: 'OpenDyslexic, sans-serif' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Dyslexia-Friendly
              </motion.button>
            </div>
          </div>

          {/* Theme */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Theme
            </label>
            <div className="space-y-2">
              {['light', 'dark', 'high-contrast'].map((theme) => (
                <motion.button
                  key={theme}
                  onClick={() => handleThemeChange(theme as any)}
                  className={`w-full px-4 py-2 rounded-lg transition font-medium ${
                    settings.theme === theme
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {theme.charAt(0).toUpperCase() + theme.slice(1).replace('-', ' ')}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Focus Mode */}
          <div className="mb-4">
            <label className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-gray-100 transition">
              <input
                type="checkbox"
                checked={settings.focusMode}
                onChange={(e) => handleFocusModeChange(e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded cursor-pointer"
              />
              <span className="font-semibold text-gray-800">Focus Mode</span>
            </label>
          </div>
        </motion.div>
      )}
    </>
  );
}
