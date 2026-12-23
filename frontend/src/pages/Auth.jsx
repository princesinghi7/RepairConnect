import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Auth({ mode }) {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER');
  const [form, setForm] = useState({ name: '', email: '', password: '', businessName: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password });
      else await register({ ...form, role });
      nav('/dashboard');
    } catch (err) {
      setError(err.message || 'We could not sign you in. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-wrap">
      <div className="auth-promo">
        <div className="auth-promo-inner">
          <div className="auth-promo-mark"><Wrench size={25} /></div>
          <div className="eyebrow">YOUR HOME, IN GOOD HANDS</div>
          <h2>Repairs made simpler. <span>Trust built locally.</span></h2>
          <p>Connect with dependable home-service professionals in Vadodara. Compare quotes, manage bookings and get help with confidence.</p>
          <div className="auth-benefits">
            <div><CheckCircle2 size={18} /> Local service professionals</div>
            <div><ShieldCheck size={18} /> Safer, more transparent bookings</div>
            <div><CheckCircle2 size={18} /> One place for every repair</div>
          </div>
          <div className="auth-promo-note"><span className="green-dot" /> Built around your neighbourhood</div>
        </div>
        <div className="auth-decoration"><div className="auth-decoration-ring"><Wrench size={76} /></div></div>
      </div>

      <div className="auth-form-side">
        <form className="auth-card" onSubmit={submit}>
          <div className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</div>
          <h1>{mode === 'login' ? <>Sign in to<br />RepairConnect</> : 'Create your account'}</h1>
          <p>{mode === 'login' ? 'Manage bookings and connect with trusted professionals.' : 'Join your local home-services community.'}</p>
          {mode === 'register' && <>
            <div className="role-switch">
              <button type="button" className={role === 'CUSTOMER' ? 'selected' : ''} onClick={() => setRole('CUSTOMER')}>I need a service</button>
              <button type="button" className={role === 'PROVIDER' ? 'selected' : ''} onClick={() => setRole('PROVIDER')}>I'm a professional</button>
            </div>
            <label>Full name<input required name="name" autoComplete="name" value={form.name} onChange={change} placeholder="Your name" /></label>
            {role === 'PROVIDER' && <label>Business name<input required name="businessName" value={form.businessName} onChange={change} placeholder="Your business name" /></label>}
          </>}
          <label>Email address<input required type="email" name="email" autoComplete="email" value={form.email} onChange={change} placeholder="you@example.com" autoCapitalize="none" spellCheck="false" /></label>
          <label>Password<input required minLength="8" type="password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={change} placeholder="At least 8 characters" /></label>
          {error && <div className="error" role="alert">{error}</div>}
          <button className="btn btn-primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16} /></button>
          <div className="auth-bottom">{mode === 'login' ? 'New to RepairConnect?' : 'Already have an account?'} <Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create an account' : 'Sign in'}</Link></div>
        </form>
      </div>
    </section>
  );
}
