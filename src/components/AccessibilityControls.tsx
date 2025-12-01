import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Settings, X } from 'lucide-react';

interface AccessibilitySettings {
  fontSize: 'small' | 'medium' | 'large';
  font: 'default' | 'dyslexia';
  theme: 'light' | 'calm' | 'highcontrast';
  focusMode: boolean;
}

interface AccessibilityControlsProps {
  settings: AccessibilitySettings;
  onSettingsChange: (settings: AccessibilitySettings) => void;
}

export function AccessibilityControls({ settings, onSettingsChange }: AccessibilityControlsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleFontSizeChange = (size: 'small' | 'medium' | 'large') => {
    onSettingsChange({ ...settings, fontSize: size });
  };

  const handleFontChange = (font: 'default' | 'dyslexia') => {
    onSettingsChange({ ...settings, font });
  };

  const handleThemeChange = (theme: 'light' | 'calm' | 'highcontrast') => {
    onSettingsChange({ ...settings, theme });
  };

  const handleFocusModeToggle = () => {
    onSettingsChange({ ...settings, focusMode: !settings.focusMode });
  };

  const getThemeDescription = {
    light: 'Standard light theme',
    calm: 'Soft, relaxing colors',
    highcontrast: 'High contrast for better visibility'
  };

  const getFontDescription = {
    default: 'Standard font',
    dyslexia: 'OpenDyslexic - designed for dyslexia'
  };

  return (
    <>
      {/* Accessibility Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg z-30 flex items-center justify-center hover:shadow-xl transition"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="Accessibility Settings"
      >
        <Settings size={24} />
      </motion.button>

      {/* Accessibility Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Panel */}
            <motion.div
              className="fixed bottom-24 right-8 bg-white rounded-2xl shadow-2xl p-8 w-96 z-50 border border-gray-200"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Accessibility Settings</h3>
                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700 transition"
                  whileHover={{ scale: 1.1 }}
                >
                  <X size={20} />
                </motion.button>
              </div>

              {/* Font Size Control */}
              <motion.div className="mb-6 pb-6 border-b border-gray-200">
                <label className="block text-sm font-semibold text-gray-800 mb-3">Font Size</label>
                <div className="flex gap-2">
                  {['small', 'medium', 'large'].map((size) => (
                    <motion.button
                      key={size}
                      onClick={() => handleFontSizeChange(size as 'small' | 'medium' | 'large')}
                      className={`flex-1 py-2 px-3 rounded-lg font-medium transition ${
                        settings.fontSize === size
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <span className={size === 'small' ? 'text-sm' : size === 'large' ? 'text-lg' : 'text-base'}>
                        {size.charAt(0).toUpperCase() + size.slice(1)}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Font Type Control */}
              <motion.div className="mb-6 pb-6 border-b border-gray-200">
                <label className="block text-sm font-semibold text-gray-800 mb-3">Font Type</label>
                <div className="space-y-2">
                  {(['default', 'dyslexia'] as const).map((font) => (
                    <motion.button
                      key={font}
                      onClick={() => handleFontChange(font)}
                      className={`w-full p-3 rounded-lg text-left transition border-2 ${
                        settings.font === font
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className={`font-semibold ${font === 'dyslexia' ? 'font-mono' : ''}`}>
                        {font === 'default' ? 'Standard Font' : 'OpenDyslexic'}
                      </div>
                      <div className="text-xs text-gray-600">
                        {getFontDescription[font]}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Theme Control */}
              <motion.div className="mb-6 pb-6 border-b border-gray-200">
                <label className="block text-sm font-semibold text-gray-800 mb-3">Theme</label>
                <div className="space-y-2">
                  {(['light', 'calm', 'highcontrast'] as const).map((theme) => (
                    <motion.button
                      key={theme}
                      onClick={() => handleThemeChange(theme)}
                      className={`w-full p-3 rounded-lg text-left transition border-2 flex items-center gap-3 ${
                        settings.theme === theme
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div
                        className={`w-8 h-8 rounded-full border-2 ${
                          theme === 'light'
                            ? 'bg-gray-50 border-gray-300'
                            : theme === 'calm'
                            ? 'bg-blue-100 border-blue-300'
                            : 'bg-gray-900 border-gray-900'
                        }`}
                      />
                      <div>
                        <div className="font-semibold">
                          {theme.charAt(0).toUpperCase() + theme.slice(1)}
                        </div>
                        <div className="text-xs text-gray-600">
                          {getThemeDescription[theme]}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>

              {/* Focus Mode Toggle */}
              <motion.div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-semibold text-gray-800">Focus Mode</label>
                  <p className="text-xs text-gray-600 mt-1">Hide distractions, focus on tasks</p>
                </div>
                <motion.button
                  onClick={handleFocusModeToggle}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
                    settings.focusMode ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.span
                    className="inline-block h-6 w-6 transform rounded-full bg-white shadow-lg"
                    animate={{ x: settings.focusMode ? 28 : 4 }}
                    transition={{ type: 'spring', damping: 20 }}
                  />
                </motion.button>
              </motion.div>

              {/* Save Indicator */}
              <motion.div
                className="mt-6 p-3 bg-green-50 border border-green-200 rounded-lg text-center text-sm text-green-700 font-medium"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                ✓ Settings saved to your profile
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
