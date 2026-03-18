/**
 * app.js — This is the "General Manager" of our frontend.
 * It handles login state, decides which page to show (Routing), 
 * and sets up our shared data library (Axios).
 */

const { useState, useEffect, useContext, createContext, useCallback } = React;

/**
 * AUTH CONTEXT
 * This is like a "Global Bulletin Board" that stores whether a user is logged in.
 * Any page in the app can check this board.
 */
const AuthContext = createContext(null);
window.useAuth = () => useContext(AuthContext);

/**
 * AXIOS SETUP
 * Axios is our "Messenger" that sends requests to the Java Backend.
 * We add a "Security Card" (JWT Token) to every request here.
 */
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('fb_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`; // Attaching the token
  return cfg;
});
window.api = api;

/**
 * TOAST HELPER
 * A small function to show "Pop-up messages" (like "Saved successfully!").
 */
window.showToast = function(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3100); // Remove after 3 seconds
};

/**
 * ROUTING LOGIC
 * Since this is a "Single Page App", we don't actually reload the page.
 * We just change the "hash" (#) in the URL and show a different component.
 */
function getCurrentRoute() {
  const hash = window.location.hash || '#/';
  return hash.slice(1) || '/';
}

/**
 * AUTH PROVIDER
 * This component wraps the whole app and manages the login/logout functions.
 */
function AuthProvider({ children }) {
  // Try to load the user from the browser's "Long term memory" (localStorage)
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

/**
 * THE ROUTER
 * This component looks at the URL and decides which "Page" to render.
 */
function Router() {
  const { user } = useAuth();
  const [route, setRoute] = useState(getCurrentRoute);

  useEffect(() => {
    // Listen for when the user clicks "Back" or "Forward" in the browser
    const handler = () => setRoute(getCurrentRoute());
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  // SECURITY: Redirect users to login if they try to access a private page
  if (!user && !route.startsWith('/login') && !route.startsWith('/register') && !route.startsWith('/f/') && route !== '/') {
    window.location.hash = '#/login';
    return <LoginPage />;
  }
  
  // REDIRECT: If already logged in, don't show the login page
  if (user && (route === '/login' || route === '/register')) {
    window.location.hash = '#/dashboard';
    return <DashboardPage />;
  }

  // Which page matches the current URL?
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

  // Default: Show 404 if no page matches
  return (
    <div className="page-center">
      <div className="text-center">
        <h2>404 — Page not found</h2>
        <button className="btn btn-primary mt-2" onClick={() => window.location.hash='#/dashboard'}>Go Home</button>
      </div>
    </div>
  );
}

/**
 * THE NAVBAR
 * The header at the top of the screen.
 */
function Navbar() {
  const { user, logout } = useAuth();
  
  if (getCurrentRoute() === '/') return null;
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

/**
 * MAIN APP COMPONENT
 */
function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Router />
    </AuthProvider>
  );
}

// Build the app inside the 'root' div on the HTML page
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
