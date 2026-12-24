import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import Portfolio from './Portfolio.jsx';
import Admin from './Admin.jsx';
import { defaultPortfolio } from './defaultPortfolio.js';
import { fetchPortfolio } from './services/api.js';
import './App.css';

const THEME_KEY = 'portfolio_theme_mode';

const isAdminRoute = () =>
  window.location.pathname === '/admin' || window.location.hash === '#admin';

function initialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [admin, setAdmin] = useState(isAdminRoute);
  const [theme, setTheme] = useState(initialTheme);
  const [data, setData] = useState(null);

  const refresh = useCallback(async () => setData(await fetchPortfolio()), []);

  useEffect(() => {
    fetchPortfolio().then(setData, () => {}); // the bundled content stays on screen if this fails
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const sync = () => setAdmin(isAdminRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  // The content renders after the browser has looked for the #section, so scroll to it here.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    setTheme(next);
  };

  const themeButton = (
    <button
      type="button"
      className="icon-button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
    >
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );

  return admin ? (
    <Admin data={data} refresh={refresh} themeButton={themeButton} />
  ) : (
    <Portfolio data={data ?? defaultPortfolio} themeButton={themeButton} />
  );
}
