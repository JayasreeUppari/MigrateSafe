import { useEffect, useState } from 'react';
import { projectService } from '../services/apiServices.js';

// Loads projects and tracks the selected one (remembered across pages).
export default function useProjectScope() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectIdState] = useState(localStorage.getItem('ms_project') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    projectService.list()
      .then((list) => {
        setProjects(list);
        setProjectIdState((cur) => (list.some((p) => p.id === cur) ? cur : list[0]?.id || ''));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const setProjectId = (id) => { localStorage.setItem('ms_project', id); setProjectIdState(id); };
  return { projects, projectId, setProjectId, loading, error };
}
