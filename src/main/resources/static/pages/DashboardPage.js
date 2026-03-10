// ── DashboardPage.js ──────────────────────────────────────────────────────────
function DashboardPage() {
  const [forms, setForms] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError]   = React.useState('');

  const loadForms = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/forms');
      setForms(data);
    } catch {
      setError('Failed to load forms.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { loadForms(); }, []);

  const deleteForm = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/forms/${id}`);
      setForms(f => f.filter(x => x.id !== id));
      showToast('Form deleted');
    } catch {
      showToast('Failed to delete form');
    }
  };

  const copyLink = (publicId) => {
    const url = `${window.location.origin}/#/f/${publicId}`;
    navigator.clipboard.writeText(url).then(() => showToast('Share link copied!'));
  };

  return (
    <main>
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>My Forms</h1>
            <p className="text-muted mt-1">Create, share, and track your forms</p>
          </div>
          <a href="#/forms/new" className="btn btn-primary">+ New Form</a>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : forms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No forms yet</h3>
            <p className="text-muted mb-3">Create your first form to start collecting responses</p>
            <a href="#/forms/new" className="btn btn-primary">Create a Form</a>
          </div>
        ) : (
          <div className="forms-grid">
            {forms.map(form => (
              <div key={form.id} className="card form-card" style={{ cursor: 'default' }}>
                <div className="form-card-header">
                  <div style={{ flex: 1 }}>
                    <div className="form-card-title">{form.title}</div>
                    {form.description && (
                      <div className="form-card-desc">{form.description}</div>
                    )}
                  </div>
                  <span className={`badge ${form.active ? 'badge-success' : 'badge-danger'}`}>
                    {form.active ? 'Active' : 'Closed'}
                  </span>
                </div>
                <div className="form-card-meta">
                  <span className="text-muted text-sm">
                    {form.fieldCount} field{form.fieldCount !== 1 ? 's' : ''}
                  </span>
                  <span className="text-muted text-sm">
                    {new Date(form.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="form-card-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => copyLink(form.publicId)}>
                    🔗 Share
                  </button>
                  <a href={`#/forms/${form.id}/edit`} className="btn btn-outline btn-sm">
                    ✏️ Edit
                  </a>
                  <a href={`#/forms/${form.id}/responses`} className="btn btn-outline btn-sm">
                    📊 Responses
                  </a>
                  <button
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => deleteForm(form.id, form.title)}
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
