/**
 * LoginPage.js — This page allows existing users to log in.
 */
function LoginPage() {
  const { login } = useAuth(); // Access the 'login' function from our App context
  
  // Local state to keep track of what the user types
  const [form, setForm] = React.useState({ usernameOrEmail: '', password: '' });
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  // Update state whenever an input changes
  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  /**
   * HANDLE LOGIN SUBMISSION
   */
  const handleSubmit = async e => {
    e.preventDefault(); // Stop the page from reloading
    setError(''); 
    setLoading(true);

    try {
      // 1. Send form data to the backend
      const { data } = await api.post('/auth/login', form);
      
      // 2. If successful, tell our Auth Context to store the user & token
      login({ username: data.username, email: data.email }, data.token);
      
      // 3. Move the user to the Dashboard
      window.location.hash = '#/dashboard';
    } catch (err) {
      // If the backend says "No", show the error message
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
          {/* Username Input */}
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

          {/* Password Input */}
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
