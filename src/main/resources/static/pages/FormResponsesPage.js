/**
 * FormResponsesPage.js — This page shows all the answers collected by a form.
 * It's only accessible to the creator of the form.
 */
function FormResponsesPage({ formId }) {
  // --- STATE ---
  const [formTitle, setFormTitle]   = React.useState(''); // The name of the form
  const [responses, setResponses]   = React.useState([]); // The list of user submissions
  const [fields, setFields]         = React.useState([]); // The original questions (needed to show labels)
  const [loading, setLoading]       = React.useState(true);
  const [error, setError]           = React.useState('');

  /**
   * LOAD DATA
   * We need both the Form definition (for labels) and the Responses (for values).
   * Promise.all runs both requests at the same time for speed.
   */
  React.useEffect(() => {
    Promise.all([
      api.get(`/forms/${formId}`), // Request 1: Get form details
      api.get(`/forms/${formId}/responses`) // Request 2: Get submissions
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
        {/* Header Section */}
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

        {/* EMPTY STATE */}
        {responses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No responses yet</h3>
            <p className="text-muted mb-3">Share the form link and responses will appear here</p>
          </div>
        ) : (
          /* LIST OF RESPONSE CARDS */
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
                
                {/* Horizontal Divider */}
                <div className="divider" style={{ margin: '0.75rem 0' }} />
                
                {/* Answers Grid: We map through the QUESTIONS and find the matching ANSWER */}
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
