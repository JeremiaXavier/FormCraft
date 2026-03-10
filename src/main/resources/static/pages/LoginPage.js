// ── LoginPage.js ──────────────────────────────────────────────────────────────
function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = React.useState({ usernameOrEmail: '', password: '' });
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login({ username: data.username, email: data.email }, data.token);
      window.location.hash = '#/dashboard';
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-center">
      <div className="card auth-card">
        <div className="logo-mark">⚡</div>
        <h2 className="text-center mb-1">Welcome back</h2>
        <p className="text-muted text-center mb-3">Sign in to your FormCraft account</p>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username or Email</label>
            <input
              name="usernameOrEmail"
              className="form-control"
              placeholder="Enter username or email"
              value={form.usernameOrEmail}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="divider" />
        <p className="text-center text-sm text-muted">
          Don't have an account?{' '}
          <a href="#/register" style={{ color: 'var(--accent2)', textDecoration: 'none', fontWeight: 600 }}>
            Create one
          </a>
        </p>
      </div>
    </div>
  );
}
