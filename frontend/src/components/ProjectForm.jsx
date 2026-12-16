import { useState } from 'react';
import Modal from './Modal.jsx';
import Field from './Field.jsx';

const CLOUDS = ['On-premises', 'AWS', 'Azure', 'Google Cloud', 'Other'];
const STATUSES = ['planning', 'in-progress', 'completed'];

export default function ProjectForm({ initial, onSubmit, onClose }) {
  const [f, setF] = useState({ name: '', description: '', sourceEnv: 'On-premises', targetEnv: 'AWS', status: 'planning', ...initial });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Enter a project name';
    if (f.sourceEnv === f.targetEnv) er.targetEnv = 'Target must differ from source';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true); setApiError('');
    try { await onSubmit({ ...f, name: f.name.trim() }); } catch (err) { setApiError(err.message); setBusy(false); }
  };

  return (
    <Modal title={initial ? 'Edit project' : 'New project'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field label="Name" error={errors.name}><input value={f.name} onChange={set('name')} autoFocus /></Field>
        <Field label="Description"><textarea rows="3" value={f.description} onChange={set('description')} /></Field>
        <div className="row">
          <Field label="Migrating from"><select value={f.sourceEnv} onChange={set('sourceEnv')}>{CLOUDS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Migrating to" error={errors.targetEnv}><select value={f.targetEnv} onChange={set('targetEnv')}>{CLOUDS.map((c) => <option key={c}>{c}</option>)}</select></Field>
        </div>
        <Field label="Status"><select value={f.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        {apiError && <div className="alert">{apiError}</div>}
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save project'}</button>
        </div>
      </form>
    </Modal>
  );
}
