import { useEffect, useState } from 'react';
import { FolderKanban, Plus } from 'lucide-react';
import { projectService } from '../services/apiServices.js';
import ProjectCard from '../components/ProjectCard.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null); // null | {} (new) | project (edit)
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => { setLoading(true); setError(''); projectService.list().then(setProjects).catch((e) => setError(e.message)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const save = async (data) => {
    if (form.id) await projectService.update(form.id, data); else await projectService.create(data);
    setForm(null); load();
  };
  const remove = async () => {
    setBusy(true);
    try { await projectService.remove(del.id); setDel(null); load(); } catch (e) { setError(e.message); setDel(null); }
    setBusy(false);
  };

  return (
    <>
      <div className="page-head">
        <p className="muted">Each project is one migration, from a source environment to a target.</p>
        <button className="btn primary" onClick={() => setForm({})}><Plus size={16} /> New project</button>
      </div>
      {error && <div className="alert">{error} <button className="link" onClick={load}>Try again</button></div>}
      {loading ? <Loading /> : projects.length === 0 && !error ? (
        <EmptyState icon={FolderKanban} title="No projects yet" text="Create a project, then add its resources and dependencies." action={<button className="btn primary" onClick={() => setForm({})}>Create your first project</button>} />
      ) : (
        <div className="grid">{projects.map((p) => <ProjectCard key={p.id} project={p} onEdit={setForm} onDelete={setDel} />)}</div>
      )}
      {form && <ProjectForm initial={form.id ? form : null} onSubmit={save} onClose={() => setForm(null)} />}
      {del && <ConfirmDialog title="Delete project" message={`Delete “${del.name}” along with its resources and dependencies? This cannot be undone.`} busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />}
    </>
  );
}
