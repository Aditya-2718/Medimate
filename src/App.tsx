/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  HeartPulse, 
  Bell, 
  CircleCheck, 
  Menu, 
  Clock, 
  FileText, 
  AlertCircle,
  LogOut,
  User as UserIcon,
  LayoutDashboard
} from "lucide-react";
import { auth, loginWithGoogle, logout } from "./lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

// --- Auth Context ---
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  handleLogout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Components ---

const Navbar = ({ onGoLanding }: { onGoLanding: () => void }) => {
  const { user, login, handleLogout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-outline-variant bg-surface-container-lowest shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-10">
        <div 
          onClick={onGoLanding}
          className="flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
        >
          <HeartPulse className="h-8 w-8 text-primary shadow-sm fill-secondary/20" />
          <span className="text-xl font-bold tracking-tight text-primary">MediMate</span>
        </div>
        
        <nav className="hidden space-x-8 md:flex">
          {["Features", "How it Works", "Testimonials"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
              className="text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary"
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full bg-surface-container-high px-3 py-1.5">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ""} className="h-6 w-6 rounded-full" />
                ) : (
                  <UserIcon className="h-5 w-5 text-on-surface-variant" />
                )}
                <span className="hidden text-sm font-medium text-primary sm:block">{user.displayName?.split(' ')[0]}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="rounded-lg p-2 text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={login}
              className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-low md:block"
            >
              Login
            </button>
          )}
          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <Menu className="h-6 w-6 text-on-surface" />
          </button>
        </div>
      </div>
    </header>
  );
};

const Hero = ({ onGoToDashboard }: { onGoToDashboard: () => void }) => {
  const { user, login } = useAuth();

  const handleAction = () => {
    if (user) {
      onGoToDashboard();
    } else {
      login();
    }
  };

  return (
    <section className="mx-auto flex max-w-7xl flex-col items-center gap-12 px-5 py-16 md:flex-row md:px-10 md:py-24">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col gap-6 md:w-1/2"
      >
        <h1 className="text-4xl font-bold tracking-tight text-primary md:text-5xl lg:text-6xl">
          Never Miss a <br /> Medicine Again
        </h1>
        <p className="text-lg leading-relaxed text-on-surface-variant md:text-xl">
          Empower yourself and your loved ones with smart reminders, secure digital prescription storage, and real-time caregiver support. MediMate simplifies healthcare management with empathetic precision.
        </p>
        
        <div className="mt-4 flex flex-col gap-4 sm:flex-row">
          <button 
            onClick={handleAction}
            className="flex h-12 items-center justify-center rounded-lg bg-primary px-8 text-sm font-bold text-on-primary transition-all hover:bg-primary-container active:scale-95 shadow-md"
          >
            {user ? "Go to Dashboard" : "Get Started"}
          </button>
          <button 
            onClick={handleAction}
            className="flex h-12 items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest px-8 text-sm font-bold text-primary shadow-sm transition-all hover:bg-surface-container-low active:scale-95"
          >
            View Dashboard
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6 text-sm font-medium text-on-surface-variant">
          <span className="flex items-center gap-2">
            <CircleCheck className="h-5 w-5 text-secondary" />
            HIPAA Compliant
          </span>
          <span className="flex items-center gap-2">
            <CircleCheck className="h-5 w-5 text-secondary" />
            24/7 Support
          </span>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="w-full md:w-1/2"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-xl">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfKD_QKpTX2XEOhq5qKDVts1U9buoJRJlMFxQaq4odgstkTtap4Rn0fm3rkuoPfwmZYWh6xE3zVxL5zNQM6aiv6Vp0691VZYjq5k46qpsG1ZUOjbmvnCTRAxT2oHhn02qtAAMb0iztjv6n_Y81dAmP-7haFzNK82YHDGs3aKhVYyiICOVE-XhTySl-0wGEGM_VM5mWjGST5CcowSlsecFzpGc3i7g7MYYf8jhuDfKvQXlv9-hbwDfYYaFIUKp8eNKWa5NhRwtS-HI"
            alt="MediMate Dashboard Mockup"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-surface-container-lowest/90 to-transparent p-6">
            <div className="flex w-full items-center justify-between rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-lg">
              <div>
                <p className="text-sm font-bold text-primary">Daily Adherence</p>
                <p className="text-sm text-on-surface-variant">You're on track today.</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-secondary-container text-sm font-bold text-secondary">
                95%
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

const Features = () => {
  const items = [
    {
      title: "Smart Reminders",
      description: "Context-aware alerts that adapt to your routine, ensuring medications are taken exactly when needed.",
      icon: <Clock className="h-6 w-6" />,
      color: "bg-primary-container text-on-primary-container"
    },
    {
      title: "Digital Prescription",
      description: "Securely store, organize, and access all your prescriptions in one centralized, encrypted vault.",
      icon: <FileText className="h-6 w-6" />,
      color: "bg-secondary-container text-on-secondary-container"
    },
    {
      title: "Missed Dose Alerts",
      description: "Immediate notifications sent to you and connected caregivers if a critical dose is overlooked.",
      icon: <AlertCircle className="h-6 w-6" />,
      color: "bg-error-container text-on-error-container"
    }
  ];

  return (
    <section id="features" className="bg-surface-container-low py-20 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-primary md:text-4xl">
            Empathetic Design for Complex Care
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-on-surface-variant">
            Core features designed to reduce cognitive load and ensure precise medical compliance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {items.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group rounded-2xl border border-outline-variant bg-surface-container-lowest p-8 shadow-sm transition-all hover:shadow-md hover:border-outline"
            >
              <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-xl transition-transform group-hover:scale-110 ${item.color}`}>
                {item.icon}
              </div>
              <h3 className="mb-3 text-xl font-bold text-primary">{item.title}</h3>
              <p className="leading-relaxed text-on-surface-variant">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="border-t border-outline-variant bg-surface-container-low py-12">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 md:flex-row md:px-10">
      <div className="flex flex-col items-center gap-2 md:items-start text-center md:text-left">
        <div className="flex items-center gap-2">
          <HeartPulse className="h-6 w-6 text-primary fill-secondary/10" />
          <span className="text-xl font-bold text-primary tracking-tight">MediMate</span>
        </div>
        <p className="text-sm text-on-surface-variant">
          &copy; {new Date().getFullYear()} MediMate. All rights reserved.
        </p>
      </div>

      <nav className="flex flex-wrap justify-center gap-x-8 gap-y-4">
        {["Contact", "Privacy Policy", "Terms of Service", "Accessibility"].map((item) => (
          <a
            key={item}
            href="#"
            className="text-sm text-on-surface transition-colors hover:text-primary"
          >
            {item}
          </a>
        ))}
      </nav>
    </div>
  </footer>
);

const Dashboard = () => {
  const { user } = useAuth();
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-10">
      <div className="rounded-2xl bg-surface-container-low p-8 shadow-inner border border-outline-variant">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-primary p-3 rounded-xl">
             <LayoutDashboard className="text-on-primary h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-primary">Welcome back, {user?.displayName}!</h2>
            <p className="text-on-surface-variant">Manage your prescriptions and reminders here.</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
            <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-secondary" />
              Prescriptions
            </h3>
            <p className="text-on-surface-variant text-sm mb-6">You have no active prescriptions. Add one to get started.</p>
            <button className="text-sm font-bold text-primary flex items-center gap-2 hover:underline">
              + Add Prescription
            </button>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
            <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Today's Reminders
            </h3>
            <p className="text-on-surface-variant text-sm mb-6">No reminders for today. Stay healthy!</p>
            <button className="text-sm font-bold text-primary flex items-center gap-2 hover:underline">
              View Schedule
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default function App() {
  const [view, setView] = useState<"landing" | "dashboard">("landing");

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar onGoLanding={() => setView("landing")} />
        <main className="flex-grow">
          <AnimatePresence mode="wait">
            {view === "landing" ? (
              <motion.div
                key="landing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Hero onGoToDashboard={() => setView("dashboard")} />
                <Features />
              </motion.div>
            ) : (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Dashboard />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}

