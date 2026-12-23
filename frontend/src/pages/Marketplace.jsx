import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Star, ShieldCheck, MapPin, SlidersHorizontal, Wrench,
  Zap, Droplets, Wind, Refrigerator, Hammer, Paintbrush, Sparkles,
  Home, Waves, Bug, RotateCcw, X,
} from 'lucide-react';
import api from '../services/api';

const VADODARA = { lat: 22.3072, lng: 73.1812 };
const CATEGORY_ICONS = {
  electrician: Zap,
  plumber: Droplets,
  'ac repair': Wind,
  'appliance repair': Refrigerator,
  carpenter: Hammer,
  painter: Paintbrush,
  cleaning: Sparkles,
  'ro & water purifier': Waves,
  'pest control': Bug,
  'home maintenance': Home,
};

export default function Marketplace() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const location = 'Vadodara, Gujarat';
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/categories')
      .then((response) => {
        if (active) setCategories(Array.isArray(response.data) ? response.data : []);
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setCategoryLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.get('/providers', {
      params: {
        q: q.trim() || undefined,
        category: category || undefined,
        lat: VADODARA.lat,
        lng: VADODARA.lng,
        radius: 30000,
        page: 1,
        limit: 30,
      },
    })
      .then((response) => {
        if (active) setItems(Array.isArray(response.data?.items) ? response.data.items : []);
      })
      .catch((err) => { if (active) { setItems([]); setError(err.message); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [q, category]);

  const selectedCategoryName = useMemo(
    () => categories.find((item) => item._id === category)?.name || '',
    [categories, category],
  );

  const clearFilters = () => { setQ(''); setCategory(''); };

  return (
    <section className="page-section marketplace-page">
      <div className="eyebrow"><span /> LOCAL EXPERTS, ONE PLACE</div>
      <h1>Find the right professional.</h1>
      <p className="lead">Discover trusted home-service professionals around your neighbourhood.</p>

      <div className="marketplace-location">
        <MapPin size={17} />
        <span>Your location</span>
        <strong>Vadodara, Gujarat</strong>
        <span className="location-default">Showing professionals within 30 km</span>
      </div>

      <div className="marketplace-search">
        <div className="market-search-input"><Search size={19} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search electrician, plumber, business…" /></div>

      </div>

      <div className="marketplace-section-head">
        <div><h2>Browse by category</h2><p>Choose the service you need</p></div>
        {category && <button className="clear-filter" onClick={() => setCategory('')}><X size={14} /> Clear filter</button>}
      </div>
      {categoryLoading ? <p className="marketplace-muted">Loading service categories…</p> : categories.length === 0 ? (
        <div className="marketplace-note">Service categories are not available right now. Please check that the backend is running.</div>
      ) : (
        <div className="market-category-grid">
          {categories.map((item) => {
            const Icon = CATEGORY_ICONS[item.name?.toLowerCase()] || Wrench;
            const active = category === item._id;
            return <button type="button" key={item._id} className={`market-category ${active ? 'active' : ''}`} onClick={() => setCategory(active ? '' : item._id)} aria-pressed={active}>
              <span className="market-category-icon"><Icon size={20} /></span>
              <span>{item.name}</span>
            </button>;
          })}
        </div>
      )}

      <div className="marketplace-section-head professionals-heading">
        <div><h2>{selectedCategoryName || 'Professionals near you'}</h2><p>Approved service providers serving {location || 'Vadodara, Gujarat'}</p></div>
        <span className="result-count">{loading ? 'Searching…' : `${items.length} found`}</span>
      </div>

      {error && <div className="error marketplace-error">{error}</div>}
      {loading ? <div className="marketplace-loading">Finding professionals near Vadodara…</div> : items.length === 0 ? (
        <div className="marketplace-empty-state">
          <div className="marketplace-empty-icon"><Wrench size={25} /></div>
          <div className="eyebrow">{selectedCategoryName ? 'SERVICE SELECTED' : 'LOCAL MARKETPLACE'}</div>
          <h3>{selectedCategoryName ? `No approved ${selectedCategoryName} professionals nearby yet` : q ? 'No professionals match your search' : 'No approved professionals nearby yet'}</h3>
          <p>{selectedCategoryName
            ? `We don't have an available ${selectedCategoryName.toLowerCase()} professional listed within 30 km of Vadodara right now. You can explore other services or check back as local professionals join.`
            : 'Professionals will appear here after they register, complete their service profile and pass approval.'}</p>
          <div className="marketplace-empty-actions">
            {(category || q) && <button type="button" className="btn btn-primary" onClick={clearFilters}>Browse all professionals</button>}
            <Link to="/register?role=PROVIDER" className="btn btn-light">Join as a professional</Link>
          </div>
          <div className="marketplace-empty-foot"><ShieldCheck size={15}/> Only approved professionals are shown. We never display unverified or sample listings.</div>
        </div>
      ) : (
        <div className="provider-grid">
          {items.map((provider) => <article className="provider-card" key={provider._id}>
            <div className="provider-card-top"><div className="provider-avatar">{provider.photoUrl ? <img src={provider.photoUrl} alt={provider.businessName} /> : (provider.businessName || 'P').slice(0, 1).toUpperCase()}</div><span className="verified"><ShieldCheck size={14} /> Approved</span></div>
            <div className="provider-meta"><span><Star size={14} fill="currentColor" /> {provider.averageRating > 0 ? provider.averageRating.toFixed(1) : 'New'} ({provider.reviewCount || 0} reviews)</span></div>
            <h3>{provider.businessName}</h3>
            <p>{provider.bio || 'Local service professional serving Vadodara.'}</p>
            <div className="provider-tags">{provider.categories?.map((item) => <span key={item._id}>{item.name}</span>)}</div>
            <div className="provider-bottom"><span>From ₹{Math.round((provider.startingPricePaise || 0) / 100)}</span><span>{provider.experienceYears || 0} yrs experience</span></div>
            <Link to={`/provider/${provider._id}`} className="textlink">View professional <span aria-hidden="true">→</span></Link>
          </article>)}
        </div>
      )}
    </section>
  );
}
