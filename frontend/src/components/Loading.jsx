import { Loader2 } from 'lucide-react';
export default function Loading({ label = 'Loading…' }) {
  return <div className="state" role="status"><Loader2 className="spin" size={22} /> {label}</div>;
}
