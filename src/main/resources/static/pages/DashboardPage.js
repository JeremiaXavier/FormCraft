/**
 * DashboardPage.js — This is the "Control Center" for logged-in users.
 * It lists all the forms that the user has created.
 */
function DashboardPage() {
  // --- STATE (Memory and data storage for this page) ---
  const [forms, setForms] = React.useState([]); // Stores the list of forms from the database
  const [loading, setLoading] = React.useState(true); // Is the data still loading?
  const [error, setError]   = React.useState(''); // Stores error messages if something goes wrong

  /**
   * LOAD FORMS
   * This function asks the backend for the list of forms belonging to the user.
   */
  const loadForms = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/forms'); // GET request to /api/forms
      setForms(data); // Save the result in our 'forms' state
    } catch {
      setError('Failed to load forms.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * React.useEffect is a Hook that runs when the page first loads.
   * We use it here to trigger the initial data fetch.
   */
  React.useEffect(() => { loadForms(); }, []);

  /**
   * DELETE FORM
   * Removes a form from both the database and our local state.
   */
  const deleteForm = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/forms/${id}`); // Tell the backend to delete it
      setForms(f => f.filter(x => x.id !== id)); // Remove it from the UI immediately
      showToast('Form deleted');
    } catch {
      showToast('Failed to delete form');
    }
  };

  /**
   * COPY LINK
   * Copies the "Shareable Link" to the user's clipboard.
   */
  const copyLink = (publicId) => {
    const url = `${window.location.origin}/#/f/${publicId}`;
    navigator.clipboard.writeText(url).then(() => showToast('Share link copied!'));
  };

  // --- UI (What the user actually sees) ---
  return (
    <main>
      <div className="container">
        {/* Page Header */}
        <div className="dashboard-header">
          <div>
            <h1>My Forms</h1>
            <p className="text-muted mt-1">Create, share, and track your forms</p>
          </div>
          <a href="#/forms/new" className="btn btn-primary">+ New Form</a>
        </div>

        {/* Show Error Alert if any */}
        {error && <div className="alert alert-danger">{error}</div>}

        {/* LOADING STATE */}
        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : forms.length === 0 ? (
          /* EMPTY STATE (No forms found) */
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No forms yet</h3>
            <p className="text-muted mb-3">Create your first form to start collecting responses</p>
            <a href="#/forms/new" className="btn btn-primary">Create a Form</a>
          </div>
        ) : (
          /* MAIN GRID (Shows cards for each form) */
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
                  {/* Status Badge (Active/Closed) */}
                  <span className={`badge ${form.active ? 'badge-success' : 'badge-danger'}`}>
                    {form.active ? 'Active' : 'Closed'}
                  </span>
                </div>
                
                <div className="form-card-meta">
                  <span className="text-muted text-sm">
                    {form.fieldCount} field{form.fieldCount !== 1 ? 's' : ''}
                  </span>
                  <span className="text-muted text-sm">
                    Created: {new Date(form.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Action Buttons for Each Form */}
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
