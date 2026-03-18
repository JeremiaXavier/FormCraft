/**
 * FormBuilderPage.js — This is where the magic happens!
 * This page allows users to drag-and-drop (figuratively) questions to build a form.
 */

const FIELD_TYPES = [
  { value: 'TEXT',      label: 'Short Text' },
  { value: 'TEXTAREA',  label: 'Long Text' },
  { value: 'NUMBER',    label: 'Number' },
  { value: 'EMAIL',     label: 'Email' },
  { value: 'DATE',      label: 'Date' },
  { value: 'SELECT',    label: 'Dropdown' },
  { value: 'RADIO',     label: 'Multiple Choice' },
  { value: 'CHECKBOX',  label: 'Checkboxes' },
];

// These field types need the user to provide "Options" (like Red, Blue, Green)
const OPTION_TYPES = ['SELECT', 'RADIO', 'CHECKBOX'];

/**
 * FIELD EDITOR COMPONENT
 * This represents a single question in the "New Form" list.
 */
function FieldEditor({ field, index, onChange, onRemove, onMoveUp, onMoveDown, isFirst, isLast }) {
  const [optionInput, setOptionInput] = React.useState('');

  // Helper to update a property of this specific field
  const update = (key, val) => onChange({ ...field, [key]: val });
  
  const needsOptions = OPTION_TYPES.includes(field.fieldType);

  // Convert the comma-separated options string into an array for the UI chips
  const currentOptions = field.optionsJson
    ? field.optionsJson.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const addOption = () => {
    const val = optionInput.trim();
    if (!val) return;
    const next = [...currentOptions, val].join(',');
    update('optionsJson', next);
    setOptionInput('');
  };

  const removeOption = (opt) => {
    const next = currentOptions.filter(o => o !== opt).join(',');
    update('optionsJson', next);
  };

  return (
    <div className="field-block">
      {/* Field Header: Shows the number and move/remove buttons */}
      <div className="field-block-header">
        <span className="field-index">Field {index + 1}</span>
        <div className="flex gap-sm">
          {!isFirst && (
            <button className="btn btn-outline btn-icon btn-sm" onClick={onMoveUp} title="Move up">↑</button>
          )}
          {!isLast && (
            <button className="btn btn-outline btn-icon btn-sm" onClick={onMoveDown} title="Move down">↓</button>
          )}
          <button className="btn btn-danger-outline btn-icon btn-sm" onClick={onRemove} title="Remove">✕</button>
        </div>
      </div>

      {/* Field Label Input */}
      <div className="form-group">
        <label className="form-label">Field Label<span className="required">*</span></label>
        <input
          className="form-control"
          placeholder="e.g. Your full name"
          value={field.label}
          onChange={e => update('label', e.target.value)}
        />
      </div>

      {/* Field Type Select & Required Checkbox */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Field Type</label>
          <select
            className="form-control"
            value={field.fieldType}
            onChange={e => update('fieldType', e.target.value)}
          >
            {FIELD_TYPES.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'flex-end' }}>
          <label className="form-check" style={{ paddingBottom: '0.5rem' }}>
            <input
              type="checkbox"
              checked={field.required}
              onChange={e => update('required', e.target.checked)}
            />
            <span className="text-sm">Required</span>
          </label>
        </div>
      </div>

      {/* Options Section (Only shows if type is Dropdown, Radio, or Checkbox) */}
      {needsOptions && (
        <div className="options-input mt-2">
          <label className="form-label">Options</label>
          <div className="flex gap-sm">
            <input
              className="form-control"
              placeholder="Type option and press Add"
              value={optionInput}
              onChange={e => setOptionInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addOption())}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={addOption} style={{ whiteSpace: 'nowrap' }}>
              Add
            </button>
          </div>
          {currentOptions.length > 0 && (
            <div className="options-chips mt-1">
              {currentOptions.map(opt => (
                <span key={opt} className="chip">
                  {opt}
                  <span className="chip-remove" onClick={() => removeOption(opt)}>✕</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * MAIN FORM BUILDER PAGE
 */
function FormBuilderPage({ formId }) {
  const isEdit = Boolean(formId);
  const [title, setTitle]       = React.useState('');
  const [description, setDesc]  = React.useState('');
  const [active, setActive]     = React.useState(true);
  const [fields, setFields]     = React.useState([]);
  const [loading, setLoading]   = React.useState(isEdit);
  const [saving, setSaving]     = React.useState(false);
  const [error, setError]       = React.useState('');
  const [success, setSuccess]   = React.useState('');

  /**
   * LOAD DATA (if editing)
   */
  React.useEffect(() => {
    if (!isEdit) return;
    api.get(`/forms/${formId}`)
      .then(({ data }) => {
        setTitle(data.title);
        setDesc(data.description || '');
        setActive(data.active);
        setFields(data.fields.map(f => ({ ...f })));
      })
      .catch(() => setError('Failed to load form'))
      .finally(() => setLoading(false));
  }, [formId]);

  // Adds a blank question to the end of the list
  const addField = () => {
    setFields(f => [...f, {
      label: '', fieldType: 'TEXT', optionsJson: '', required: false, orderIndex: f.length
    }]);
  };

  const updateField = (index, updated) => {
    setFields(f => f.map((x, i) => i === index ? updated : x));
  };

  const removeField = (index) => {
    setFields(f => f.filter((_, i) => i !== index));
  };

  const moveField = (index, dir) => {
    setFields(f => {
      const next = [...f];
      const swap = index + dir;
      [next[index], next[swap]] = [next[swap], next[index]];
      return next;
    });
  };

  /**
   * SAVE FORM
   * Sends everything (title, desc, questions) to the Java Backend.
   */
  const handleSubmit = async e => {
    e.preventDefault();
    if (!title.trim()) { setError('Form title is required'); return; }
    setError(''); setSuccess(''); setSaving(true);

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      active,
      fields: fields.map((f, i) => ({ ...f, orderIndex: i })) // Ensure order is correct
    };

    try {
      if (isEdit) {
        await api.put(`/forms/${formId}`, payload);
        setSuccess('Form updated!');
      } else {
        const { data } = await api.post('/forms', payload);
        setSuccess('Form created!');
        // Redirect to edit mode after 1 second so user can continue editing or see the link
        setTimeout(() => window.location.hash = `#/forms/${data.id}/edit`, 1000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <main>
      <div className="container">
        <form onSubmit={handleSubmit}>
          <div className="builder-layout">
            
            {/* LEFT SIDE: The list of questions */}
            <div className="builder-main">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
                <h2>{isEdit ? 'Edit Form' : 'New Form'}</h2>
                <a href="#/dashboard" className="btn btn-outline btn-sm">← Dashboard</a>
              </div>

              {error   && <div className="alert alert-danger">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              {fields.map((field, index) => (
                <FieldEditor
                  key={index}
                  field={field}
                  index={index}
                  onChange={updated => updateField(index, updated)}
                  onRemove={() => removeField(index)}
                  onMoveUp={() => moveField(index, -1)}
                  onMoveDown={() => moveField(index, 1)}
                  isFirst={index === 0}
                  isLast={index === fields.length - 1}
                />
              ))}

              <button type="button" className="btn btn-outline" onClick={addField}>
                + Add Field
              </button>
            </div>

            {/* RIGHT SIDE: Title, Description, and Save button */}
            <div>
              <div className="card" style={{ position: 'sticky', top: '76px' }}>
                <h3 className="mb-2">Form Settings</h3>
                <div className="form-group">
                  <label className="form-label">Title<span className="required">*</span></label>
                  <input
                    className="form-control"
                    placeholder="My Awesome Form"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    placeholder="Describe the purpose of this form…"
                    value={description}
                    onChange={e => setDesc(e.target.value)}
                    rows={3}
                  />
                </div>
                {isEdit && (
                  <div className="form-group">
                    <label className="form-check">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={e => setActive(e.target.checked)}
                      />
                      <span className="text-sm">Form is active (accepting responses)</span>
                    </label>
                  </div>
                )}
                <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
                  {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Form'}
                </button>
                {isEdit && (
                  <a
                    href={`#/forms/${formId}/responses`}
                    className="btn btn-outline btn-block mt-1"
                  >
                    📊 View Responses
                  </a>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
