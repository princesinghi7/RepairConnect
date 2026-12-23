import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CalendarDays, ClipboardList, Clock, CheckCircle2, ArrowUpRight, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const refresh = useCallback(async () => {
    try { const response = await api.get('/bookings'); setBookings(response.data?.bookings || []); setError(''); }
    catch (err) { setError(err.message); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const updateBooking = async (id, status) => {
    setBusyId(id); setError('');
    try { await api.patch(`/bookings/${id}/status`, { status }); await refresh(); }
    catch (err) { setError(err.message || 'Could not update this request.'); }
    finally { setBusyId(''); }
  };

  const counts = [
    ['Total requests', bookings.length, ClipboardList],
    ['Pending', bookings.filter((b) => b.status === 'PENDING').length, Clock],
    ['In progress', bookings.filter((b) => ['IN_PROGRESS', 'PROVIDER_ON_THE_WAY'].includes(b.status)).length, CalendarDays],
    ['Completed', bookings.filter((b) => b.status === 'COMPLETED').length, CheckCircle2],
  ];
  const statusLabel = (status) => status?.replaceAll('_', ' ') || 'PENDING';

  return <section className="page-section dashboard">
    <div className="eyebrow">{user?.role} WORKSPACE</div>
    <h1>Good to see you, {user?.name?.split(' ')[0]}.</h1>
    <p className="lead">{user?.role === 'PROVIDER' ? 'Review incoming service requests and manage your work.' : 'Track your service requests and booking updates.'}</p>
    <div className="metric-grid">{counts.map(([label, value, Icon]) => <div className="metric" key={label}><Icon/><span>{label}</span><b>{value}</b></div>)}</div>
    <div className="dash-head"><h2>{user?.role === 'PROVIDER' ? 'Incoming service requests' : 'Your service requests'}</h2><Link to="/find" className="textlink">Find a professional <ArrowUpRight size={16}/></Link></div>
    {error && <div className="error">{error}</div>}
    {bookings.length === 0 ? <div className="empty"><CalendarDays size={30}/><h3>No service requests yet</h3><p>{user?.role === 'PROVIDER' ? 'New customer requests will appear here.' : 'Choose a category, open a professional profile and send your first request.'}</p><Link to="/find" className="btn btn-primary">{user?.role === 'PROVIDER' ? 'Explore marketplace' : 'Find a professional'}</Link></div> :
      <div className="booking-list">{bookings.map((booking) => {
        const otherName = user?.role === 'PROVIDER' ? booking.customer?.name : booking.provider?.businessName || booking.provider?.user?.name;
        const pendingForProvider = user?.role === 'PROVIDER' && booking.status === 'PENDING';
        return <article className="booking-row booking-row-expanded" key={booking._id}>
          <div className="booking-main"><b>{booking.category?.name || 'Home service'}</b><small>{user?.role === 'PROVIDER' ? 'Customer' : 'Professional'}: {otherName || 'RepairConnect user'}</small><small>{new Date(booking.scheduledAt).toLocaleString()} · {booking.address}</small><p>{booking.problemDescription}</p></div>
          <div className="booking-actions"><span className={`status status-${booking.status.toLowerCase()}`}>{statusLabel(booking.status)}</span>
            {pendingForProvider && <div className="booking-action-buttons"><button className="btn btn-primary" disabled={busyId === booking._id} onClick={() => updateBooking(booking._id, 'ACCEPTED')}><Check size={15}/> Accept</button><button className="btn btn-light" disabled={busyId === booking._id} onClick={() => updateBooking(booking._id, 'REJECTED')}><X size={15}/> Reject</button></div>}
          </div>
        </article>;
      })}</div>}
  </section>;
}
