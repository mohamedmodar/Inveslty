import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useUser } from '../context/UserContext';
import logoImage from '../assets/logo.png';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/about-us', label: 'About us' },
  { to: '/community', label: 'Community' },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useUser();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  const linkClass = ({ isActive }) =>
    `relative px-1 py-2 text-[0.95rem] font-medium transition-colors ${
      isActive ? 'text-ink' : 'text-ink-soft hover:text-ink'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
        scrolled ? 'bg-white/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : 'bg-white'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-2 sm:px-8">
        <Link to="/" className="flex items-center" aria-label="Investly home">
          <img src={logoImage} alt="Investly Alexandria" className="h-12 w-auto sm:h-14" />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-brand"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}

          {user ? (
            <div className="flex items-center gap-3 border-l border-line pl-6">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-paper">
                  {user.username.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[10rem] truncate font-medium">{user.username}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-ghost !px-4 !py-2 text-sm">
                Log out
              </button>
            </div>
          ) : (
            <Link to="/signin" className="btn btn-ink !px-5 !py-2.5 text-sm">
              Sign in
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="flex h-11 w-11 items-center justify-center rounded-full md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          <span className="relative block h-3.5 w-6">
            <span
              className={`absolute left-0 h-[2px] w-6 bg-ink transition-transform duration-300 ${
                open ? 'top-1.5 rotate-45' : 'top-0'
              }`}
            />
            <span
              className={`absolute left-0 h-[2px] w-6 bg-ink transition-transform duration-300 ${
                open ? 'top-1.5 -rotate-45' : 'top-3'
              }`}
            />
          </span>
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden border-t border-line bg-white md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-3 text-lg font-medium ${
                      isActive ? 'bg-paper text-ink' : 'text-ink-soft'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <div className="mt-3 border-t border-line pt-4">
                {user ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-paper">
                        {user.username.charAt(0).toUpperCase()}
                      </span>
                      <span className="font-medium">{user.username}</span>
                    </div>
                    <button onClick={handleLogout} className="btn btn-ghost !px-4 !py-2 text-sm">
                      Log out
                    </button>
                  </div>
                ) : (
                  <Link to="/signin" className="btn btn-ink w-full">
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
