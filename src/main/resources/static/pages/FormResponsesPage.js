// ── FormResponsesPage.js ──────────────────────────────────────────────────────
function FormResponsesPage({ formId }) {
  const [formTitle, setFormTitle]   = React.useState('');
  const [responses, setResponses]   = React.useState([]);
  const [fields, setFields]         = React.useState([]);
  const [loading, setLoading]       = React.useState(true);
  const [error, setError]           = React.useState('');

  React.useEffect(() => {
    Promise.all([
      api.get(`/forms/${formId}`),
      api.get(`/forms/${formId}/responses`)
    ])
      .then(([formRes, respRes]) => {
        setFormTitle(formRes.data.title);
        setFields(formRes.data.fields);
        setResponses(respRes.data);
      })
      .catch(() => setError('Failed to load responses.'))
      .finally(() => setLoading(false));
  }, [formId]);

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <main>
      <div className="container responses-wrapper">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div>
            <h2 className="mb-1">Responses</h2>
            <p className="text-muted text-sm">
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>{formTitle}</span>
              {' — '}{responses.length} response{responses.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex gap-sm">
            <a href={`#/forms/${formId}/edit`} className="btn btn-outline btn-sm">✏️ Edit Form</a>
            <a href="#/dashboard" className="btn btn-outline btn-sm">← Dashboard</a>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {responses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No responses yet</h3>
            <p className="text-muted mb-3">Share the form link and responses will appear here</p>
          </div>
        ) : (
          <div>
            {responses.map((response, rIdx) => (
              <div key={response.id} className="card mb-2" style={{ padding: '1.25rem 1.5rem' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm fw-bold">
                    Response #{responses.length - rIdx}
                  </span>
                  <div className="flex gap-sm items-center">
                    {response.respondentEmail && (
                      <span className="text-muted text-sm">{response.respondentEmail}</span>
                    )}
                    <span className="text-muted text-sm">
                      {new Date(response.submittedAt).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="divider" style={{ margin: '0.75rem 0' }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.85rem' }}>
                  {fields.map(field => {
                    const ans = response.answers.find(a => a.fieldId === field.id);
                    return (
                      <div key={field.id}>
                        <div className="text-muted text-sm" style={{ marginBottom: '2px' }}>{field.label}</div>
                        <div style={{ fontWeight: 500, wordBreak: 'break-word' }}>
                          {ans?.answerValue || <span style={{ color: 'var(--muted)', fontStyle: 'italic' }}>—</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
