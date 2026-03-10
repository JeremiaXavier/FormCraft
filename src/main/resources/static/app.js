// ── app.js — Root Router & Auth Context ──────────────────────────────────────
const { useState, useEffect, useContext, createContext, useCallback } = React;

// Auth Context
const AuthContext = createContext(null);
window.useAuth = () => useContext(AuthContext);

// Axios base URL + auth interceptor
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('fb_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
window.api = api;

// Toast helper
window.showToast = function(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3100);
};

// Simple hash router
function getCurrentRoute() {
  const hash = window.location.hash || '#/';
  return hash.slice(1) || '/';
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('fb_user');
    return raw ? JSON.parse(raw) : null;
  });

  const login = useCallback((userData, token) => {
    localStorage.setItem('fb_token', token);
    localStorage.setItem('fb_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('fb_token');
    localStorage.removeItem('fb_user');
    setUser(null);
    window.location.hash = '#/login';
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function Router() {
  const { user } = useAuth();
  const [route, setRoute] = useState(getCurrentRoute);

  useEffect(() => {
    const handler = () => setRoute(getCurrentRoute());
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  // Redirect unauthenticated users — render the target immediately (no black flash)
  if (!user && !route.startsWith('/login') && !route.startsWith('/register') && !route.startsWith('/f/') && route !== '/') {
    window.location.hash = '#/login';
    return <LoginPage />;
  }
  // Redirect authenticated users away from auth pages — render target immediately
  if (user && (route === '/login' || route === '/register')) {
    window.location.hash = '#/dashboard';
    return <DashboardPage />;
  }

  if (route === '/')                          return <LandingPage />;
  if (route === '/login')                     return <LoginPage />;
  if (route === '/register')                  return <RegisterPage />;
  if (route === '/dashboard')                 return <DashboardPage />;
  if (route === '/forms/new')                 return <FormBuilderPage />;
  if (route.startsWith('/forms/') && route.endsWith('/edit')) {
    const id = route.split('/')[2];
    return <FormBuilderPage formId={id} />;
  }
  if (route.startsWith('/forms/') && route.endsWith('/responses')) {
    const id = route.split('/')[2];
    return <FormResponsesPage formId={id} />;
  }
  if (route.startsWith('/f/')) {
    const publicId = route.split('/f/')[1];
    return <FormViewPage publicId={publicId} />;
  }

  return (
    <div className="page-center">
      <div className="text-center">
        <h2>404 — Page not found</h2>
        <button className="btn btn-primary mt-2" onClick={() => window.location.hash='#/dashboard'}>Go Home</button>
      </div>
    </div>
  );
}

function Navbar() {
  const { user, logout } = useAuth();
  
  // Do not show the default navbar on the landing page
  if (getCurrentRoute() === '/') return null;
  // If not logged in and not on landing page, no navbar either
  if (!user) return null;
  return (
    <nav className="navbar">
      <a href="#/dashboard" className="navbar-brand">⚡ FormCraft</a>
      <div className="navbar-actions">
        <span className="text-muted text-sm">Hi, {user.username}</span>
        <button className="btn btn-outline btn-sm" onClick={logout}>Sign out</button>
      </div>
    </nav>
  );
}

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Router />
    </AuthProvider>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
