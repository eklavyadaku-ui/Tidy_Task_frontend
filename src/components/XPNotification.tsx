import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface XPNotificationProps {
  amount: number;
  reason: string;
  onComplete?: () => void;
}

export const XPNotification: React.FC<XPNotificationProps> = ({ 
  amount, 
  reason,
  onComplete 
}) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      onComplete?.();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 0, opacity: 1, x: 0 }}
          animate={{ y: -80, opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.5, ease: 'easeOut' }}
          className="fixed top-24 right-6 z-50 pointer-events-none"
        >
          <motion.div
            className="bg-gradient-to-r from-yellow-400 to-orange-400 
                            text-white px-6 py-3 rounded-lg shadow-xl 
                            font-bold text-lg flex items-center gap-3 backdrop-blur-sm border border-yellow-200"
            whileHover={{ scale: 1.05 }}
          >
            <motion.span 
              className="text-2xl"
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.6, repeat: Infinity }}
            >
              ✨
            </motion.span>
            <div>
              <div className="text-xl">+{amount} XP</div>
              <div className="text-sm font-normal opacity-90">{reason}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
