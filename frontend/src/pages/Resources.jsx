import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Server } from 'lucide-react';
import { resourceService } from '../services/apiServices.js';
import useProjectScope from '../hooks/useProjectScope.js';
import ProjectSelect from '../components/ProjectSelect.jsx';
import ResourceTable from '../components/ResourceTable.jsx';
import ResourceForm from '../components/ResourceForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Loading from '../components/Loading.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Resources() {
  const { projects, projectId, setProjectId, loading: pLoading, error: pError } = useProjectScope();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    if (!projectId) return;
    setLoading(true); setError('');
    resourceService.list(projectId).then(setResources).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, [projectId]);

  const save = async (data) => {
    if (form.id) await resourceService.update(form.id, data); else await resourceService.create({ ...data, projectId });
    setForm(null); load();
  };
  const remove = async () => {
    setBusy(true);
    try { await resourceService.remove(del.id); setDel(null); load(); } catch (e) { setError(e.message); setDel(null); }
    setBusy(false);
  };

  if (pLoading) return <Loading />;
  if (pError) return <div className="alert">{pError}</div>;
  if (!projects.length) return <EmptyState icon={Server} title="Create a project first" text="Resources belong to a project." action={<Link className="btn primary" to="/projects">Go to projects</Link>} />;

  return (
    <>
      <div className="page-head">
        <ProjectSelect projects={projects} value={projectId} onChange={setProjectId} />
        <button className="btn primary" onClick={() => setForm({})}><Plus size={16} /> New resource</button>
      </div>
      {error && <div className="alert">{error} <button className="link" onClick={load}>Try again</button></div>}
      {loading ? <Loading /> : resources.length === 0 && !error ? (
        <EmptyState icon={Server} title="No resources in this project" text="Add the servers, databases and services you plan to migrate." action={<button className="btn primary" onClick={() => setForm({})}>Add a resource</button>} />
      ) : <ResourceTable resources={resources} onEdit={setForm} onDelete={setDel} />}
      {form && <ResourceForm initial={form.id ? form : null} onSubmit={save} onClose={() => setForm(null)} />}
      {del && <ConfirmDialog title="Delete resource" message={`Delete “${del.name}”? Its dependencies are removed too.`} busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />}
    </>
  );
}
