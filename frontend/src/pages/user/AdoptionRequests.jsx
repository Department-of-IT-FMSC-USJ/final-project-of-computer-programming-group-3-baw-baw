import { useEffect, useMemo, useState } from 'react';
import { Calendar, Mail, MapPin, Phone, User, Check, X } from 'lucide-react';

import { api } from '../../lib/api';

const statusStyle = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-700',
};

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const AdoptionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actioningId, setActioningId] = useState(null);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.ownerAdoptionInbox();
      setRequests(response || []);
    } catch (err) {
      setError(err.message || 'Failed to load adoption requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const grouped = useMemo(() => {
    const pending = requests.filter((item) => item.status === 'pending');
    const resolved = requests.filter((item) => item.status !== 'pending');
    return { pending, resolved };
  }, [requests]);

  const handleStatusUpdate = async (requestId, nextStatus) => {
    try {
      setActioningId(requestId);
      setError('');
      await api.updateAdoptionStatus(requestId, nextStatus);
      await loadRequests();
    } catch (err) {
      setError(err.message || 'Failed to update request');
    } finally {
      setActioningId(null);
    }
  };

  const renderCard = (item) => (
    <div key={item.id} className="glass-card p-5 flex flex-col gap-4 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-text-main">{item.dog?.name}</h3>
          <p className="text-sm text-text-muted">{item.dog?.breed} • {item.dog?.district}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusStyle[item.status] || 'bg-gray-100 text-gray-700'}`}>
          {item.status}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-text-muted">
        <p className="flex items-center gap-2"><User size={16} className="text-primary" /> {item.requester?.name}</p>
        <p className="flex items-center gap-2"><Mail size={16} className="text-secondary" /> {item.requester?.email}</p>
        <p className="flex items-center gap-2"><Phone size={16} className="text-primary" /> {item.requester?.phone || 'No phone'}</p>
        <p className="flex items-center gap-2"><MapPin size={16} className="text-secondary" /> {item.requester?.district || 'No district'}</p>
      </div>

      {item.message && (
        <div className="bg-white/70 border border-white/60 rounded-xl p-3 text-sm text-text-main">
          {item.message}
        </div>
      )}

      <p className="text-xs text-text-muted flex items-center gap-2">
        <Calendar size={14} /> Requested on {formatDate(item.created_at)}
      </p>

      {item.status === 'pending' && (
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={() => handleStatusUpdate(item.id, 'approved')}
            disabled={actioningId === item.id}
            className="px-4 py-2 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Check size={16} /> {actioningId === item.id ? 'Saving...' : 'Approve'}
          </button>
          <button
            onClick={() => handleStatusUpdate(item.id, 'rejected')}
            disabled={actioningId === item.id}
            className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <X size={16} /> {actioningId === item.id ? 'Saving...' : 'Reject'}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-primary-dark tracking-tight">Adoption Requests</h1>
        <p className="text-text-muted">Review requests from users who want to adopt your listed dogs.</p>
      </div>

      {loading && <p className="text-text-muted">Loading requests...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && grouped.pending.length === 0 && grouped.resolved.length === 0 && (
        <div className="border-2 border-dashed border-gray-200 rounded-3xl p-10 text-center text-text-muted">
          No adoption requests yet.
        </div>
      )}

      {grouped.pending.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-text-main">Pending</h2>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {grouped.pending.map(renderCard)}
          </div>
        </section>
      )}

      {grouped.resolved.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-text-main">Resolved</h2>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {grouped.resolved.map(renderCard)}
          </div>
        </section>
      )}
    </div>
  );
};

export default AdoptionRequests;
