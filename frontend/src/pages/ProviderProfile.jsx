import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, ShieldCheck, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const localDateTime = () => {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

export default function ProviderProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [provider, setProvider] = useState(null);
  const [category, setCategory] = useState('');
  const [scheduledAt, setScheduledAt] = useState(localDateTime());
  const [address, setAddress] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    api.get(`/providers/${id}`)
      .then((response) => {
        if (!active) return;
        const item = response.data?.provider;
        setProvider(item || null);
        setCategory(item?.categories?.[0]?._id || '');
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const selectedCategory = useMemo(() => provider?.categories?.find((item) => item._id === category), [provider, category]);

  const submit = async (event) => {
    event.preventDefault();
    setError(''); setSuccess('');
    if (!user) { window.location.href = `/login?next=/provider/${id}`; return; }
    if (user.role !== 'CUSTOMER') { setError('Only customer accounts can send a service request.'); return; }
    setSending(true);
    try {
      await api.post('/bookings', {
        providerId: provider._id,
        category,
        scheduledAt: new Date(scheduledAt).toISOString(),
        address,
        problemDescription,
      });
      setSuccess('Request sent! The professional can now accept or reject it. Track the update in your dashboard.');
      setAddress(''); setProblemDescription('');
    } catch (err) {
      setError(err.message || 'Could not send your request. Please try again.');
    } finally { setSending(false); }
  };

  if (loading) return <section className="page-section"><p>Loading professional profile…</p></section>;
  if (!provider) return <section className="page-section"><div className="empty"><h2>Professional not available</h2><p>{error || 'This profile may be unapproved or unavailable.'}</p><Link to="/find" className="btn btn-primary">Back to professionals</Link></div></section>;

  return <section className="page-section provider-profile-page">
    <Link to="/find" className="textlink"><ArrowLeft size={16}/> Back to professionals</Link>
    <div className="profile-panel">
      <div className="provider-card-top"><div className="provider-avatar profile-avatar">{provider.photoUrl ? <img src={provider.photoUrl} alt={provider.businessName}/> : provider.businessName?.slice(0,1).toUpperCase()}</div><span className="verified"><ShieldCheck size={14}/> Approved professional</span></div>
      <h1>{provider.businessName}</h1>
      <p className="lead">{provider.bio || 'Local home-service professional serving Vadodara.'}</p>
      <div className="provider-meta"><span><Star size={14} fill="currentColor"/> {provider.averageRating > 0 ? provider.averageRating.toFixed(1) : 'New'} ({provider.reviewCount || 0} reviews)</span><span><MapPin size={14}/> Vadodara, Gujarat</span></div>
      <div className="provider-tags">{provider.categories?.map((item) => <span key={item._id}>{item.name}</span>)}</div>
      <div className="provider-bottom"><span>Starting from ₹{Math.round((provider.startingPricePaise || 0) / 100)}</span><span>{provider.experienceYears || 0} years experience</span></div>
    </div>

    <div className="request-panel">
      <div className="eyebrow"><span/> NEXT STEP</div>
      <h2>Send a service request</h2>
      <p>The professional will review your details and accept or reject the request. Your booking is not confirmed until it is accepted.</p>
      {user?.role === 'PROVIDER' && <div className="marketplace-note">You are signed in as a professional. Use a customer account to request a service.</div>}
      {!user && <p className="marketplace-note">Please sign in as a customer before sending your request.</p>}
      <form className="request-form" onSubmit={submit}>
        <label>Service category<select required value={category} onChange={(e) => setCategory(e.target.value)}>{provider.categories?.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
        <label>Preferred date & time<div className="input-with-icon"><CalendarDays size={17}/><input required type="datetime-local" min={localDateTime()} value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)}/></div></label>
        <label>Service address<textarea required rows="2" maxLength="500" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House/flat, street, area, Vadodara"/></label>
        <label>Describe the problem<textarea required rows="4" maxLength="2000" value={problemDescription} onChange={(e) => setProblemDescription(e.target.value)} placeholder="Tell the professional what needs to be repaired…"/></label>
        {error && <div className="error" role="alert">{error}</div>}
        {success && <div className="success-message" role="status">{success}<div><Link to="/dashboard" className="textlink">Go to dashboard →</Link></div></div>}
        <button className="btn btn-primary full" disabled={sending || !category}>{sending ? 'Sending request…' : 'Send service request'}</button>
      </form>
    </div>
  </section>;
}
