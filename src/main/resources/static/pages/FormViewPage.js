/**
 * FormViewPage.js — This is the public page!
 * This is what respondents see when they click a form link.
 * Since anyone can access it, no login is required here.
 */
function FormViewPage({ publicId }) {
  // --- STATE ---
  const [form, setForm]       = React.useState(null); // The form structure (title, questions)
  const [answers, setAnswers] = React.useState({}); // Stores the respondent's answers
  const [email, setEmail]     = React.useState(''); // Optional email of the respondent
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted]   = React.useState(false); // Shows "Thank You" message if true
  const [error, setError]     = React.useState('');

  /**
   * LOAD THE PUBLIC FORM
   * Note: We use a different API endpoint (/public/forms) that doesn't 
   * require a security token.
   */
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

  // Helper to record a single answer
  const handleAnswer = (fieldId, value) => {
    setAnswers(a => ({ ...a, [fieldId]: value }));
  };

  // Special helper for checkboxes since they can have multiple values
  const handleCheckbox = (fieldId, option, checked) => {
    setAnswers(a => {
      const current = a[fieldId] ? a[fieldId].split(',').filter(Boolean) : [];
      const next = checked ? [...current, option] : current.filter(o => o !== option);
      return { ...a, [fieldId]: next.join(',') }; // Store as a comma-separated string
    });
  };

  /**
   * SUBMIT THE FORM
   */
  const handleSubmit = async e => {
    e.preventDefault();
    
    // Check if all "Required" fields have an answer
    for (const field of form.fields) {
      if (field.required && !answers[field.id]) {
        setError(`"${field.label}" is required.`);
        return;
      }
    }
    
    setError(''); 
    setSubmitting(true);
    
    try {
      // The backend expects field IDs to be numbers, so we convert them here
      const numericAnswers = {};
      Object.entries(answers).forEach(([k, v]) => { numericAnswers[Number(k)] = v; });
      
      await api.post(`/public/forms/${publicId}/submit`, {
        respondentEmail: email || null,
        answers: numericAnswers
      });
      
      setSubmitted(true); // Success! Hide the form and show the "Thank You" screen
    } catch {
      setError('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  // ERROR STATE: If the form is closed or doesn't exist
  if (error && !form) return (
    <div className="page-center">
      <div className="card auth-card text-center">
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>😔</div>
        <h3>{error}</h3>
      </div>
    </div>
  );

  // SUCCESS STATE: Shown after the user clicks submit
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
      
      {/* Banner / Header */}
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
          {/* Optional Email Input */}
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

          {/* DYNAMIC FIELD RENDERING
              We loop through each question and show the correct input type (text, radio, etc.)
          */}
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

                {/* --- INPUT TYPES --- */}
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
