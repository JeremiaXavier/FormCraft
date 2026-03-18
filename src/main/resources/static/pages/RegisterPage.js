/**
 * RegisterPage.js — This page allows new users to create an account.
 */
function RegisterPage() {
  const { login } = useAuth();
  
  // Local state for the registration form fields
  const [form, setForm] = React.useState({ username: '', email: '', password: '' });
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  // Updates form state when the user types
  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  /**
   * HANDLE REGISTRATION SUBMISSION
   */
  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); 
    setLoading(true);
    
    try {
      // 1. Send the new user details to the backend
      const { data } = await api.post('/auth/register', form);
      
      // 2. Automatically log them in after a successful register
      login({ username: data.username, email: data.email }, data.token);
      
      // 3. Send them to their new dashboard
      window.location.hash = '#/dashboard';
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Try a different username/email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-center">
      <div className="card auth-card">
        <div className="logo-mark">✦</div>
        <h2 className="text-center mb-1">Create Account</h2>
        <p className="text-muted text-center mb-3">Start building forms in seconds</p>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Username Input */}
          <div className="form-group">
            <label className="form-label">Username<span className="required">*</span></label>
            <input
              name="username"
              className="form-control"
              placeholder="Pick a username (min 3 chars)"
              value={form.username}
              onChange={handleChange}
              required minLength={3} maxLength={50}
            />
          </div>

          {/* Email Input */}
          <div className="form-group">
            <label className="form-label">Email<span className="required">*</span></label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password Input */}
          <div className="form-group">
            <label className="form-label">Password<span className="required">*</span></label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={handleChange}
              required minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="divider" />
        <p className="text-center text-sm text-muted">
          Already have an account?{' '}
          <a href="#/login" style={{ color: 'var(--accent2)', textDecoration: 'none', fontWeight: 600 }}>
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
