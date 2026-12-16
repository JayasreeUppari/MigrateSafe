import { useState } from 'react';
import Modal from './Modal.jsx';
import Field from './Field.jsx';

export const TYPES = ['Compute', 'Database', 'Storage', 'Network', 'Application', 'Queue', 'Other'];
export const ENVS = ['production', 'staging', 'development'];
export const CRIT = ['low', 'medium', 'high', 'critical'];

export default function ResourceForm({ initial, onSubmit, onClose }) {
  const [f, setF] = useState({ name: '', type: 'Compute', environment: 'production', criticality: 'medium', ...initial });
  const [err, setErr] = useState('');
  const [apiError, setApiError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Enter a resource name');
    setErr(''); setBusy(true); setApiError('');
    try { await onSubmit({ ...f, name: f.name.trim() }); } catch (x) { setApiError(x.message); setBusy(false); }
  };

  return (
    <Modal title={initial ? 'Edit resource' : 'New resource'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field label="Name" error={err}><input value={f.name} onChange={set('name')} autoFocus /></Field>
        <div className="row">
          <Field label="Type"><select value={f.type} onChange={set('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Environment"><select value={f.environment} onChange={set('environment')}>{ENVS.map((t) => <option key={t}>{t}</option>)}</select></Field>
        </div>
        <Field label="Criticality"><select value={f.criticality} onChange={set('criticality')}>{CRIT.map((t) => <option key={t}>{t}</option>)}</select></Field>
        {apiError && <div className="alert">{apiError}</div>}
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save resource'}</button>
        </div>
      </form>
    </Modal>
  );
}
