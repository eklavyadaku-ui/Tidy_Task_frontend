import { useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";

// ✅ OPTIMIZED: Lazy load pages for better initial load time (using named exports)
const LandingPage = lazy(() => import("./components/pages/LandingPage").then(m => ({ default: m.LandingPage })));
const FeaturesPage = lazy(() => import("./components/pages/FeaturesPage").then(m => ({ default: m.FeaturesPage })));
const AboutPage = lazy(() => import("./components/pages/AboutPage").then(m => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import("./components/pages/ContactPage").then(m => ({ default: m.ContactPage })));
const DashboardPage = lazy(() => import("./components/pages/DashboardPage").then(m => ({ default: m.DashboardPage })));

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    // Check if user has a token in localStorage
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      console.log('[Auth] Initial token check:', token ? 'Token found' : 'No token');
      return !!token;
    }
    return false;
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Initial loading animation
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // 20-25 second timer to redirect to login page (only if not logged in)
  useEffect(() => {
    if (isLoggedIn) {
      console.log('[Auth] User already logged in, skipping login page redirect timer');
      return;
    }

    const randomDelay = 20000 + Math.random() * 5000; // 20-25 seconds
    console.log(`[Auth] Timer started - login page will show in ${(randomDelay / 1000).toFixed(1)}s`);
    
    const loginTimer = setTimeout(() => {
      console.log('[Auth] 20-25 second timer reached, redirecting to login page');
      window.location.href = '/loginpage/login.html';
    }, randomDelay);

    return () => clearTimeout(loginTimer);
  }, [isLoggedIn]);

  // ✅ OPTIMIZED: Throttle mouse tracking for better performance (every 16ms = 60fps)
  useEffect(() => {
    let lastUpdate = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastUpdate < 16) return; // Throttle to 60fps
      lastUpdate = now;
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handlePageChange = (newPage: string) => {
    if (newPage === currentPage) return;

    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentPage(newPage);
      setIsTransitioning(false);
    }, 300);
  };

  // ✅ OPTIMIZED: Loading fallback component for lazy pages
  const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full"
      />
    </div>
  );

  const renderPage = () => {
    // If trying to access dashboard without login, redirect to login page
    if (!isLoggedIn && currentPage === 'dashboard') {
      console.log('[Auth] Unauthorized dashboard access attempt, redirecting to login page');
      setCurrentPage('home');
      window.location.href = '/loginpage/login.html';
      return (
        <Suspense fallback={<PageLoader />}>
          <LandingPage onNavigate={handlePageChange} />
        </Suspense>
      );
    }

    switch (currentPage) {
      case "home":
        return (
          <Suspense fallback={<PageLoader />}>
            <LandingPage onNavigate={handlePageChange} />
          </Suspense>
        );
      case "features":
        return (
          <Suspense fallback={<PageLoader />}>
            <FeaturesPage />
          </Suspense>
        );
      case "about":
        return (
          <Suspense fallback={<PageLoader />}>
            <AboutPage />
          </Suspense>
        );
      case "contact":
        return (
          <Suspense fallback={<PageLoader />}>
            <ContactPage />
          </Suspense>
        );
      case "dashboard":
        return isLoggedIn ? (
          <Suspense fallback={<PageLoader />}>
            <DashboardPage />
          </Suspense>
        ) : (
          <Suspense fallback={<PageLoader />}>
            <LandingPage onNavigate={handlePageChange} />
          </Suspense>
        );
      default:
        return (
          <Suspense fallback={<PageLoader />}>
            <LandingPage onNavigate={handlePageChange} />
          </Suspense>
        );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('[Auth] User logged out');
    setIsLoggedIn(false);
    setCurrentPage('home');
  };

  const pageVariants = {
    initial: {
      opacity: 0,
      scale: 0.95,
      y: 50,
      filter: "blur(10px)",
    },
    in: {
      opacity: 1,
      scale: 1,
      y: 0,
      filter: "blur(0px)",
    },
    out: {
      opacity: 0,
      scale: 1.05,
      y: -50,
      filter: "blur(5px)",
    },
  };

  const pageTransition = {
    type: "spring",
    stiffness: 100,
    damping: 15,
    duration: 0.6,
  };

  if (isLoading) {
    return (
      <motion.div
        className="fixed inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 flex items-center justify-center z-50"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center">
          {/* Animated Logo */}
          <motion.div
            className="relative mb-8"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 15,
              delay: 0.2,
            }}
          >
            <motion.div
              className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl mx-auto flex items-center justify-center text-3xl text-white shadow-2xl"
              animate={{
                rotateY: [0, 360],
                boxShadow: [
                  "0 10px 30px rgba(59, 130, 246, 0.3)",
                  "0 20px 60px rgba(147, 51, 234, 0.4)",
                  "0 10px 30px rgba(59, 130, 246, 0.3)",
                ],
              }}
              transition={{
                rotateY: {
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                },
                boxShadow: {
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }}
            >
              T
            </motion.div>

            {/* Floating particles around logo */}
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-purple-400 rounded-full"
                style={{
                  left: `${50 + Math.cos((i * 60 * Math.PI) / 180) * 60}%`,
                  top: `${50 + Math.sin((i * 60 * Math.PI) / 180) * 60}%`,
                }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut",
                }}
              />
            ))}
          </motion.div>

          {/* Brand Name */}
          <motion.h1
            className="text-4xl font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            <motion.span
              className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
              animate={{
                backgroundPosition: [
                  "0% 50%",
                  "100% 50%",
                  "0% 50%",
                ],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{
                backgroundSize: "200% 200%",
              }}
            >
              TidyTask
            </motion.span>
          </motion.h1>

          {/* Loading text */}
          <motion.p
            className="text-gray-600 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            Organizing your perfect study experience...
          </motion.p>

          {/* Progress bar */}
          <motion.div
            className="w-64 h-1 bg-gray-200 rounded-full mx-auto overflow-hidden"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 }}
          >
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{
                duration: 1.8,
                delay: 1,
                ease: "easeInOut",
              }}
            />
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="min-h-screen flex flex-col relative overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background Gradient Animation */}
      <motion.div
        className="fixed inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-cyan-50/50 -z-10"
        animate={{
          background: [
            "linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 50%, rgba(6, 182, 212, 0.05) 100%)",
            "linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(59, 130, 246, 0.05) 50%, rgba(147, 51, 234, 0.05) 100%)",
            "linear-gradient(135deg, rgba(147, 51, 234, 0.05) 0%, rgba(6, 182, 212, 0.05) 50%, rgba(59, 130, 246, 0.05) 100%)",
          ],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Custom Cursor Follower - Green Circle */}
      <motion.div
        className="fixed w-6 h-6 rounded-full pointer-events-none z-50 mix-blend-screen"
        style={{
          left: mousePosition.x - 12,
          top: mousePosition.y - 12,
          background: 'radial-gradient(circle, rgba(34, 197, 94, 0.8) 0%, rgba(59, 130, 246, 0.6) 100%)',
        }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.6, 0.9, 0.6]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Floating Background Elements - OPTIMIZED: Reduced particle count from 8 to 3 */}
      <div className="fixed inset-0 pointer-events-none -z-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-32 h-32 bg-gradient-to-br from-blue-200/10 to-purple-200/10 rounded-full blur-xl"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              x: [0, 100, -100, 0],
              y: [0, -100, 100, 0],
              scale: [1, 1.2, 0.8, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 2,
            }}
          />
        ))}
      </div>

      {/* Page Transition Overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            className="fixed inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-cyan-500/20 backdrop-blur-sm z-40 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Navbar - Hidden on Dashboard */}
      {currentPage !== "dashboard" && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 15,
            delay: 0.2,
          }}
        >
          <Navbar
            currentPage={currentPage}
            onNavigate={handlePageChange}
            onLogin={handleLogout}
            isLoggedIn={isLoggedIn}
          />
        </motion.div>
      )}

      {/* Main Content with Enhanced Transitions */}
      <main className="flex-1 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="min-h-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Enhanced Footer */}
      {currentPage !== "dashboard" && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 15,
            delay: 0.4,
          }}
        >
          <Footer />
        </motion.div>
      )}

      {/* Scroll to top button */}
      <motion.button
        className="fixed bottom-8 right-8 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg z-30 flex items-center justify-center"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1 }}
        whileHover={{
          scale: 1.1,
          boxShadow: "0 10px 30px rgba(147, 51, 234, 0.4)",
        }}
        whileTap={{ scale: 0.9 }}
        onClick={() =>
          window.scrollTo({ top: 0, behavior: "smooth" })
        }
      >
        <motion.span
          animate={{ y: [0, -2, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          ↑
        </motion.span>
      </motion.button>
    </motion.div>
  );
}