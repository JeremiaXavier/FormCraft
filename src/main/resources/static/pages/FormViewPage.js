// ── FormViewPage.js — Public form fill page (no auth required) ────────────────
function FormViewPage({ publicId }) {
  const [form, setForm]       = React.useState(null);
  const [answers, setAnswers] = React.useState({});
  const [email, setEmail]     = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted]   = React.useState(false);
  const [error, setError]     = React.useState('');

  React.useEffect(() => {
    api.get(`/public/forms/${publicId}`)
      .then(({ data }) => { setForm(data); setLoading(false); })
      .catch(err => {
        const msg = err.response?.status === 410
          ? 'This form is no longer accepting responses.'
          : 'Form not found.';
        setError(msg);
        setLoading(false);
      });
  }, [publicId]);

  const handleAnswer = (fieldId, value) => {
    setAnswers(a => ({ ...a, [fieldId]: value }));
  };

  const handleCheckbox = (fieldId, option, checked) => {
    setAnswers(a => {
      const current = a[fieldId] ? a[fieldId].split(',').filter(Boolean) : [];
      const next = checked ? [...current, option] : current.filter(o => o !== option);
      return { ...a, [fieldId]: next.join(',') };
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    // Validate required fields
    for (const field of form.fields) {
      if (field.required && !answers[field.id]) {
        setError(`"${field.label}" is required.`);
        return;
      }
    }
    setError(''); setSubmitting(true);
    try {
      const numericAnswers = {};
      Object.entries(answers).forEach(([k, v]) => { numericAnswers[Number(k)] = v; });
      await api.post(`/public/forms/${publicId}/submit`, {
        respondentEmail: email || null,
        answers: numericAnswers
      });
      setSubmitted(true);
    } catch {
      setError('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  if (error && !form) return (
    <div className="page-center">
      <div className="card auth-card text-center">
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>😔</div>
        <h3>{error}</h3>
      </div>
    </div>
  );

  if (submitted) return (
    <div className="page-center">
      <div className="card auth-card text-center">
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
        <h2 className="gradient-text mb-1">Thank you!</h2>
        <p className="text-muted">Your response has been recorded.</p>
      </div>
    </div>
  );

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* Header banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(124,109,250,0.2) 0%, transparent 60%)',
        borderBottom: '1px solid var(--border)',
        padding: '2.5rem 1.5rem'
      }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <span className="badge badge-success mb-2">Open</span>
          <h1 style={{ fontWeight: 800, marginBottom: '0.5rem' }}>{form.title}</h1>
          {form.description && <p className="text-muted">{form.description}</p>}
        </div>
      </div>

      <div className="form-view-wrapper">
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Optional email */}
          <div className="form-view-field">
            <span className="field-label text-muted">Your Email (optional)</span>
            <input
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          {form.fields.map(field => {
            const options = field.optionsJson
              ? field.optionsJson.split(',').map(s => s.trim()).filter(Boolean)
              : [];
            const currentValue = answers[field.id] || '';

            return (
              <div key={field.id} className="form-view-field">
                <span className="field-label">
                  {field.label}
                  {field.required && <span className="required" style={{ color: 'var(--danger)', marginLeft: 3 }}>*</span>}
                </span>

                {field.fieldType === 'TEXT' && (
                  <input className="form-control" placeholder="Your answer"
                    value={currentValue}
                    onChange={e => handleAnswer(field.id, e.target.value)} />
                )}
                {field.fieldType === 'TEXTAREA' && (
                  <textarea className="form-control" placeholder="Your answer" rows={4}
                    value={currentValue}
                    onChange={e => handleAnswer(field.id, e.target.value)} />
                )}
                {field.fieldType === 'NUMBER' && (
                  <input type="number" className="form-control" placeholder="0"
                    value={currentValue}
                    onChange={e => handleAnswer(field.id, e.target.value)} />
                )}
                {field.fieldType === 'EMAIL' && (
                  <input type="email" className="form-control" placeholder="email@example.com"
                    value={currentValue}
                    onChange={e => handleAnswer(field.id, e.target.value)} />
                )}
                {field.fieldType === 'DATE' && (
                  <input type="date" className="form-control"
                    value={currentValue}
                    onChange={e => handleAnswer(field.id, e.target.value)} />
                )}
                {field.fieldType === 'SELECT' && (
                  <select className="form-control"
                    value={currentValue}
                    onChange={e => handleAnswer(field.id, e.target.value)}>
                    <option value="">— Select an option —</option>
                    {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                )}
                {field.fieldType === 'RADIO' && (
                  <div className="radio-group">
                    {options.map(opt => (
                      <label key={opt} className="radio-option">
                        <input type="radio" name={`field-${field.id}`}
                          value={opt}
                          checked={currentValue === opt}
                          onChange={() => handleAnswer(field.id, opt)}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
                {field.fieldType === 'CHECKBOX' && (
                  <div className="checkbox-group">
                    {options.map(opt => {
                      const selected = currentValue.split(',').includes(opt);
                      return (
                        <label key={opt} className="checkbox-option">
                          <input type="checkbox"
                            checked={selected}
                            onChange={e => handleCheckbox(field.id, opt, e.target.checked)}
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <button type="submit" className="btn btn-primary" disabled={submitting}
            style={{ minWidth: 160 }}>
            {submitting ? 'Submitting…' : 'Submit Response'}
          </button>
        </form>
      </div>
    </div>
  );
}
