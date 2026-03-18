/**
 * LandingPage.js — This is the "Front Door" of the application.
 * It's what users see before they log in.
 */
function LandingPage() {
  const { user } = useAuth(); // Check if the visitor is already logged in
  
  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', overflow: 'hidden' }}>
      
      {/* --- CUSTOM NAVBAR ---
          The landing page has a special transparent navbar.
      */}
      <nav className="navbar" style={{ background: 'transparent', borderBottom: 'none', position: 'absolute', width: '100%' }}>
        <a href="#/" className="navbar-brand">⚡ FormCraft</a>
        <div className="navbar-actions">
          {user ? (
            <a href="#/dashboard" className="btn btn-outline btn-sm">Go to Dashboard</a>
          ) : (
            <>
              <a href="#/login" className="btn btn-outline btn-sm" style={{ border: 'none' }}>Log in</a>
              <a href="#/register" className="btn btn-primary btn-sm">Get Started</a>
            </>
          )}
        </div>
      </nav>

      {/* --- HERO SECTION ---
          The big "attention-grabbing" part of the page.
      */}
      <header className="hero-section">
        <div className="hero-content">
          <div className="badge badge-success mb-3" style={{ margin: '0 auto', display: 'inline-flex' }}>✨ Free & Simple forever</div>
          <h1 className="hero-title">Build forms that <br /> <span className="gradient-text">people love to fill</span></h1>
          <p className="hero-subtitle">
            Create beautiful, responsive forms in seconds. No coding required. 
            Share a link and start collecting responses instantly—respondents don't even need an account.
          </p>
          <div className="hero-actions">
            <a href={user ? "#/dashboard" : "#/register"} className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
              {user ? "Go to my Forms" : "Start Building for Free"}
            </a>
            {!user && <a href="#/login" className="btn btn-outline" style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>Sign In</a>}
          </div>
        </div>
        
        {/* Decorative background glow (the purple blur) */}
        <div className="hero-glow"></div>
      </header>

      {/* --- FEATURES SECTION ---
          Explains why people should use FormCraft.
      */}
      <section className="features-section container">
        <div className="text-center mb-4">
          <h2 style={{ fontSize: '2rem' }}>Everything you need</h2>
          <p className="text-muted mt-1">Simple tools for powerful data collection</p>
        </div>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Lightning Fast setup</h3>
            <p className="text-muted mt-1">Add fields with a click, reorder them instantly, and publish in seconds.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>Beautiful by default</h3>
            <p className="text-muted mt-1">Your forms look gorgeous on any device. Dark mode is standard.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔗</div>
            <h3>Share anywhere</h3>
            <p className="text-muted mt-1">Get a public URL that anyone can use to submit responses without logging in.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Track Responses</h3>
            <p className="text-muted mt-1">View submissions in real-time in a clean, organized dashboard.</p>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '3rem 0', textAlign: 'center', marginTop: '4rem' }}>
        <p className="text-muted">© 2026 FormCraft. A minimal form builder.</p>
      </footer>
    </div>
  );
}
