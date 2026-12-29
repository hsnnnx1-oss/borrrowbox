import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownUp, ArrowLeft, ArrowRight, Bell, Check, ChevronDown, CircleHelp,
  Clock3, Compass, Heart, ImagePlus, KeyRound, LogOut, Mail, MapPin,
  Package, Plus, Search, ShieldCheck, SlidersHorizontal, Sparkles, Star, UserRound,
  X, Eye, EyeOff, ShoppingBag, HandHeart, Repeat2, Layers3, CheckCircle2, LoaderCircle,
} from 'lucide-react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from './services/api.js';
import { demoProfiles } from './data/demoData.js';

const categories = ['All categories', 'Home & living', 'Electronics', 'Tools & DIY', 'Outdoor', 'Fashion', 'Books', 'Furniture', 'Sports'];
const isDemoMode = import.meta.env.VITE_USE_DEMO_DATA === 'true';
const tabs = [
  { id: 'rent', label: 'RENT', icon: Repeat2, title: 'Good things, on your terms.', subtitle: 'Find something lovely to borrow for a little while.' },
  { id: 'borrow', label: 'BORROW', icon: HandHeart, title: 'Sharing feels good.', subtitle: 'Borrow what you need, right from your community.' },
  { id: 'buy', label: 'BUY', icon: ShoppingBag, title: 'A second life starts here.', subtitle: 'Find pre-loved pieces ready for their next chapter.' },
  { id: 'thrift', label: 'THRIFT', icon: Sparkles, title: 'Find your kind of treasure.', subtitle: 'Thoughtful finds, with a story already to tell.' },
  { id: 'box', label: 'MY BOX', icon: Package, title: 'Your BorrowBox.', subtitle: 'All your exchanges, together in one place.' },
  { id: 'page', label: 'MY PAGE', icon: UserRound, title: 'Your corner of BorrowBox.', subtitle: 'A little home for your profile and listings.' },
];

function App() {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const token = session?.access_token || null;
  const user = session?.user || null;
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const unsubscribe = api.onAuthStateChange((nextSession, event) => {
      if (active) {
        if (event === 'INITIAL_SESSION') return;
        if (event === 'SIGNED_OUT') {
          setSession(null);
          setSessionError('');
          setSessionLoading(false);
          return;
        }
        if (nextSession) {
          setSession(nextSession);
          setSessionError('');
          setSessionLoading(false);
        }
      }
    });
    api.getSession().then((storedSession) => {
      if (active) setSession(storedSession);
    }).catch((error) => {
      if (active) {
        setSession(null);
        setSessionError(error.message);
      }
    }).finally(() => {
      if (active) setSessionLoading(false);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const authenticate = (result) => {
    if (!result?.session) throw new Error('Please confirm your email address, then sign in.');
    setSession(result.session);
    setSessionError('');
    navigate('/app/rent');
  };

  const signOut = async () => {
    try {
      await api.logout();
      setSession(null);
      navigate('/login');
    } catch (error) {
      setSessionError(error.message);
    }
  };

  if (sessionLoading) return <LoadingScreen label="Checking your session…" />;

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/app/rent" replace /> : <AuthPage mode="login" onAuthenticate={authenticate} notice={sessionError} />} />
      <Route path="/signup" element={token ? <Navigate to="/app/rent" replace /> : <AuthPage mode="signup" onAuthenticate={authenticate} />} />
      <Route path="/app" element={token ? <Navigate to="/app/rent" replace /> : <Navigate to="/login" state={{ from: location }} replace />} />
      <Route path="/app/:section" element={
        sessionLoading ? <LoadingScreen label="Opening your BorrowBox…" /> :
          !token ? <Navigate to="/login" state={{ from: location }} replace /> :
            <AppShell token={token} user={user} onSignOut={signOut} authError={sessionError} />
      } />
      <Route path="/items/:id" element={
        sessionLoading ? <LoadingScreen label="Loading item…" /> :
          !token ? <Navigate to="/login" replace /> :
            <AppShell token={token} user={user} onSignOut={signOut} authError={sessionError} detail />
      } />
      <Route path="*" element={<Navigate to={token ? '/app/rent' : '/login'} replace />} />
    </Routes>
  );
}

function AuthPage({ mode, onAuthenticate, notice = '' }) {
  const isSignup = mode === 'signup';
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState(notice);
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const update = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setError('');
    setSuccess('');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (isSignup && form.name.trim().length < 2) return setError('Please enter your full name.');
    if (isSignup && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Enter a valid email address.');
    if (!isSignup && !form.email.trim()) return setError('Enter your email address.');
    if (form.password.length < 8) return setError('Your password must be at least 8 characters.');
    setLoading(true);
    setError('');
    try {
      if (isSignup) {
        const result = await api.register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
        if (result.session) onAuthenticate(result);
        else setSuccess(result?.message || 'Your account has been created. Sign in to continue.');
      } else {
        onAuthenticate(await api.login({ email: form.email.trim(), password: form.password }));
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async () => {
    if (oauthLoading) return;
    setOauthLoading(true);
    setError('');
    try {
      await api.googleLogin();
    } catch (requestError) {
      setError(requestError.message);
      setOauthLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="About BorrowBox">
        <Link className="brand brand-light" to="/login" aria-label="BorrowBox home"><span className="brand-mark">b.</span><span>BORROWBOX</span></Link>
        <div className="story-copy">
          <span className="eyebrow light-eyebrow"><span /> THE JOY OF SHARING</span>
          <h1>More using.<br /><em>Less owning.</em></h1>
          <p>A considered little corner for the things we share, pass on and find again.</p>
        </div>
        <div className="story-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-card"><Package size={43} strokeWidth={1.15} /><span>A little more<br />community.</span></div>
          <div className="art-stamp">BORROW<br />BETTER</div>
          <div className="art-sparkle">✳</div>
        </div>
        <div className="story-foot"><span>GOOD THINGS GO AROUND.</span><span>01 — 06</span></div>
      </section>

      <section className="auth-panel">
        <div className="auth-top"><span>{isSignup ? 'Already have an account?' : 'New to sharing?'}</span><Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'} <ArrowRight size={14} /></Link></div>
        <div className="auth-form-wrap">
          <div className="auth-heading">
            <span className="eyebrow"><span /> YOUR NEXT CHAPTER</span>
            <h2>{isSignup ? 'Make room for good.' : 'Welcome back.'}</h2>
            <p>{isSignup ? 'Create your account and start sharing.' : 'Sign in to see what’s going around.'}</p>
          </div>
          <form className="auth-form" onSubmit={submit} noValidate>
            {isSignup && <label className="field-label">Full name<div className="input-wrap"><UserRound size={17} /><input name="name" value={form.name} onChange={update} placeholder="Your name" autoComplete="name" required /></div></label>}
            <label className="field-label">Email address<div className="input-wrap"><Mail size={17} /><input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required /></div></label>
            <label className="field-label">Password<div className="input-wrap"><KeyRound size={17} /><input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} autoComplete={isSignup ? 'new-password' : 'current-password'} required /><button className="icon-button password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {!isSignup && <div className="form-options"><span className="check-label">Sessions are securely remembered on this device.</span><button type="button" className="text-button" onClick={() => setError('Password reset is not set up for this app yet.')}>Forgot password?</button></div>}
            {error && <div className="form-alert" role="alert"><CircleHelp size={16} />{error}</div>}
            {success && <div className="form-success" role="status"><CheckCircle2 size={16} />{success}<Link to="/login">Sign in <ArrowRight size={13} /></Link></div>}
            <button className="button-primary auth-submit" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17} /> {isSignup ? 'Creating account…' : 'Signing in…'}</> : <>{isSignup ? 'Create account' : 'Sign in'} <ArrowRight size={16} /></>}</button>
            <div className="auth-divider"><span />or continue with<span /></div>
            <button className="button-google" type="button" disabled={oauthLoading} onClick={googleLogin}><span className="google-g">G</span>{oauthLoading ? 'Opening Google…' : 'Continue with Google'}</button>
          </form>
          <p className="auth-legal">By continuing, you agree to our <button type="button" className="text-button" onClick={() => setError('Terms of service will be available soon.')}>Terms</button> and <button type="button" className="text-button" onClick={() => setError('Privacy information will be available soon.')}>Privacy Policy</button>.</p>
        </div>
        <div className="auth-panel-foot"><span>© BORROWBOX</span><span>MADE TO GO AROUND <span className="foot-flower">✳</span></span></div>
      </section>
    </main>
  );
}

function AppShell({ token, user, onSignOut, authError = '', detail = false }) {
  const { section = 'rent' } = useParams();
  const [search, setSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationError, setNotificationError] = useState('');
  const navigate = useNavigate();
  const activeTab = tabs.find((tab) => tab.id === section) || tabs[0];
  const openListingForm = () => {
    if (!detail && section === 'page') window.dispatchEvent(new CustomEvent('borrowbox-open-listing'));
    else navigate('/app/page?listItem=true');
  };

  useEffect(() => {
    const clearSearch = () => setSearch('');
    window.addEventListener('borrowbox-clear-search', clearSearch);
    return () => window.removeEventListener('borrowbox-clear-search', clearSearch);
  }, []);

  useEffect(() => {
    let active = true;
    api.notifications(token).then((result) => {
      if (active) {
        setNotificationCount(Array.isArray(result) ? result.filter((item) => !item.read).length : 0);
        setNotificationError('');
      }
    }).catch((error) => {
      if (active) {
        setNotificationCount(0);
        setNotificationError(error.message);
      }
    });
    return () => { active = false; };
  }, [token]);

  return (
    <div className="app-page">
      <header className="site-header">
        <Link to="/app/rent" className="brand" aria-label="BorrowBox home"><span className="brand-mark">b.</span><span>BORROWBOX</span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {tabs.map((tab) => <Link key={tab.id} to={`/app/${tab.id}`} className={`nav-link ${!detail && section === tab.id ? 'active' : ''}`}>{tab.label}</Link>)}
        </nav>
        <div className="header-actions">
          <label className="header-search"><Search size={17} /><input aria-label="Search listings" placeholder="Search anything…" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd></label>
          <div className="notification-holder">
            <button className="header-icon" type="button" aria-label={notificationError ? `Notifications. ${notificationError}` : 'Notifications'} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} />{notificationCount > 0 && <span className="notification-dot" />}</button>
            {notificationsOpen && <NotificationPanel token={token} onClose={() => setNotificationsOpen(false)} />}
          </div>
          <Link to="/app/page" className="user-avatar" aria-label="My page">{user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <UserRound size={18} />}</Link>
        </div>
      </header>
      <nav className="mobile-nav" aria-label="Main navigation">
        {tabs.map((tab) => <Link key={tab.id} to={`/app/${tab.id}`} className={`mobile-nav-link ${!detail && section === tab.id ? 'active' : ''}`}><tab.icon size={17} /><span>{tab.label}</span></Link>)}
      </nav>
      <main className="main-content">
        {authError && <div className="form-alert" role="alert"><CircleHelp size={16} />{authError}</div>}
        {detail ? <ItemDetail token={token} /> : (
          <>
            <div className="page-heading">
              <div><div className="breadcrumb"><span>THE BORROWBOX COMMUNITY</span><span className="crumb-sep">/</span><span>{activeTab.label}</span></div><h1>{activeTab.title}</h1><p>{activeTab.subtitle}</p></div>
              <button className="button-outline list-cta" type="button" onClick={openListingForm}><Plus size={16} /> List an item</button>
            </div>
            {section === 'box' ? <MyBox token={token} /> : section === 'page' ? <MyPage token={token} user={user} /> : <Marketplace token={token} mode={section} search={search} />}
          </>
        )}
      </main>
      <footer className="site-footer"><Link className="brand footer-brand" to="/app/rent"><span className="brand-mark">b.</span><span>BORROWBOX</span></Link><span>Good things go around.</span><div><span className="footer-service-note">Community support</span><button type="button" onClick={onSignOut}>Sign out <LogOut size={14} /></button></div></footer>
    </div>
  );
}

function Marketplace({ token, mode, search }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All categories');
  const [condition, setCondition] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState('newest');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.items(token, {
        mode, search, category: category === 'All categories' ? '' : category,
        condition, maxPrice, sort,
      });
      setItems(Array.isArray(result) ? result : result?.items || []);
    } catch (requestError) {
      setItems([]);
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [token, mode, search, category, condition, maxPrice, sort]);

  useEffect(() => { refresh(); }, [refresh]);
  const sectionIntro = useMemo(() => ({
    rent: ['A GOOD THING, FOR A LITTLE WHILE.', 'RENT SOMETHING YOU NEED'],
    borrow: ['NEIGHBOURS HELPING NEIGHBOURS.', 'BORROW, THEN PASS IT ON'],
    buy: ['PRE-LOVED. READY FOR YOU.', 'GIVE IT A NEW HOME'],
    thrift: ['THE THRILL IS IN THE FIND.', 'THOUGHTFUL FINDS, ONLY'],
  }[mode] || ['A LITTLE OF EVERYTHING.', 'FIND YOUR NEXT GOOD THING']), [mode]);

  return (
    <section className="market-section">
      <div className="section-kicker"><span>{sectionIntro[0]}</span><span>{sectionIntro[1]} <ArrowDownUp size={13} /></span></div>
      <div className="market-toolbar">
        <div className="category-scroller" role="group" aria-label="Categories">
          {categories.map((value) => <button key={value} type="button" aria-pressed={category === value} className={`category-chip ${category === value ? 'selected' : ''}`} onClick={() => setCategory(value)}>{value}</button>)}
        </div>
        <div className="toolbar-actions">
          <button className={`filter-button ${filtersOpen ? 'selected' : ''}`} type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={15} /> Filters {(condition || maxPrice) && <span className="filter-count">•</span>}</button>
          <label className="sort-select"><span className="sr-only">Sort listings</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={14} /></label>
        </div>
      </div>
      {filtersOpen && <div className="filter-panel">
        <label>Condition<select value={condition} onChange={(event) => setCondition(event.target.value)}><option value="">Any condition</option><option value="new">Like new</option><option value="good">Good</option><option value="fair">Fair</option></select></label>
        <label>Maximum price<input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="No limit" /></label>
        <button className="text-button" type="button" onClick={() => { setCondition(''); setMaxPrice(''); }}>Clear filters</button>
      </div>}
      {loading ? <LoadingScreen label="Finding good things…" compact /> : error ? <ErrorState message={error} onRetry={refresh} /> :
        items.length ? <div className="product-grid">{items.map((item) => <ProductCard key={item.id} item={item} mode={mode} token={token} />)}</div> :
          <EmptyState icon={mode === 'borrow' ? HandHeart : mode === 'rent' ? Compass : Sparkles} title={search ? 'No matches just yet.' : 'A little space for good things.'} message={search ? 'Try a different search or clear a filter to discover more.' : 'There are no listings to show here yet. Check back soon, or be the first to share something with your community.'} action={search ? <button className="text-button" type="button" onClick={() => window.dispatchEvent(new CustomEvent('borrowbox-clear-search'))}>Clear your search</button> : <Link className="button-outline" to="/app/page?listItem=true"><Plus size={15} /> List an item</Link>} />}
      <div className="market-footer"><span>GOOD THINGS GO AROUND <span className="foot-flower">✳</span></span><span>Showing {items.length} {items.length === 1 ? 'find' : 'finds'}</span></div>
    </section>
  );
}

function SafeImage({ src, alt, className = '' }) {
  const [status, setStatus] = useState(src ? 'loading' : 'error');
  useEffect(() => setStatus(src ? 'loading' : 'error'), [src]);
  return <span className={`safe-image ${className} ${status}`}>
    {status !== 'error' && <img src={src} alt={alt} loading="lazy" onLoad={() => setStatus('loaded')} onError={() => setStatus('error')} />}
    {status === 'loading' && <span className="image-loading" aria-label="Loading image"><LoaderCircle className="spin" size={18} /></span>}
    {status === 'error' && <span className="image-placeholder" role="img" aria-label={`${alt} image unavailable`}><Package size={28} strokeWidth={1} /><span>PHOTO UNAVAILABLE</span></span>}
  </span>;
}

function ProductCard({ item, mode, token }) {
  const [saved, setSaved] = useState(Boolean(item.saved));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const amount = item.price ?? item.rentalPrice;
  const free = mode === 'borrow' || item.mode === 'borrow';
  const toggleSaved = async () => {
    setSaving(true);
    setSaveError('');
    try {
      if (saved) await api.unsaveItem(token, item.id);
      else await api.saveItem(token, item.id);
      setSaved((value) => !value);
    } catch (requestError) {
      setSaveError(requestError.message);
    } finally { setSaving(false); }
  };
  return (
    <article className="product-card">
      <Link to={`/items/${encodeURIComponent(item.id)}`} className="product-image">
        <SafeImage src={item.imageUrl} alt={item.name || 'Listed item'} />
        <span className="item-category">{item.category || 'COMMUNITY FIND'}</span>
      </Link>
      <button type="button" className={`save-button ${saved ? 'saved' : ''}`} aria-label={saved ? 'Remove from saved items' : 'Save item'} aria-pressed={saved} disabled={saving} onClick={toggleSaved}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
      {saveError && <span className="save-error" role="status">{saveError}</span>}
      <div className="product-info">
        <div className="product-title-row"><Link to={`/items/${encodeURIComponent(item.id)}`} className="product-name">{item.name || 'Untitled listing'}</Link><span className="product-condition">{item.condition || 'CONDITION NOT LISTED'}</span></div>
        <p className="product-owner">{[item.owner?.name || item.ownerName, item.location || item.owner?.location].filter(Boolean).join(' · ') || 'Owner details not shared'}</p>
        <p className="product-availability">{item.availability || 'Availability not specified'}</p>
        <div className="product-bottom"><span className="product-price">{free ? 'FREE TO BORROW' : amount != null ? `${item.currency ? `${item.currency} ` : ''}${amount}${mode === 'rent' && item.priceUnit ? ` / ${item.priceUnit}` : ''}` : 'ASK FOR DETAILS'}</span><Link to={`/items/${encodeURIComponent(item.id)}`} className="product-arrow" aria-label={`View ${item.name || 'item'}`}><ArrowRight size={16} /></Link></div>
      </div>
    </article>
  );
}

function ItemDetail({ token }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [feedback, setFeedback] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.item(token, id);
      setItem(result?.item || result);
      setError('');
    }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [token, id]);
  useEffect(() => { load(); }, [load]);
  const sendRequest = async () => {
    if (['rent', 'borrow'].includes(item?.mode) && (!startDate || !endDate || endDate < startDate)) {
      setFeedback('Choose a valid start and end date for your request.');
      return;
    }
    setSending(true);
    setFeedback('');
    try {
      await api.requestItem(token, id, {
        message,
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      });
      setFeedback('Your request has been sent.');
    } catch (requestError) { setFeedback(requestError.message); }
    finally { setSending(false); }
  };

  if (loading) return <LoadingScreen label="Opening this listing…" />;
  if (error || !item) return <div className="detail-page"><button type="button" className="back-link" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to browsing</button><ErrorState message={error || 'This listing could not be found.'} onRetry={load} /></div>;
  return <div className="detail-page">
    <button type="button" className="back-link" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to browsing</button>
    <div className="detail-grid">
      <div className="detail-image"><SafeImage src={item.imageUrl} alt={item.name} /></div>
      <div className="detail-copy"><span className="eyebrow"><span /> {item.category || 'COMMUNITY FIND'}</span><h1>{item.name}</h1><p className="detail-condition">{item.condition || 'CONDITION NOT LISTED'} <span>·</span> {item.availability || 'Availability not specified'}</p><p className="detail-description">{item.description || 'The owner has not added a description yet.'}</p>
        <div className="detail-price">{item.mode === 'borrow' ? 'FREE TO BORROW' : item.price != null ? `${item.currency ? `${item.currency} ` : ''}${item.price}${item.mode === 'rent' && item.priceUnit ? ` / ${item.priceUnit}` : ''}` : 'Ask for details'}</div>
        {item.owner && <div className="owner-card"><div className="owner-avatar">{item.owner.avatarUrl ? <img src={item.owner.avatarUrl} alt="" /> : <UserRound size={18} />}</div><div><strong>{item.owner.name || 'Community member'}</strong><span><MapPin size={13} />{item.owner.location || 'Location not shared'}</span></div>{item.owner.verified && <ShieldCheck size={18} className="owner-shield" />}</div>}
        {['rent', 'borrow'].includes(item.mode) && <div className="request-dates"><label className="field-label">{item.mode === 'rent' ? 'Rental starts' : 'Borrow from'}<input type="date" min={new Date().toISOString().slice(0, 10)} value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label className="field-label">{item.mode === 'rent' ? 'Rental ends' : 'Return by'}<input type="date" min={startDate || new Date().toISOString().slice(0, 10)} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label></div>}
        <label className="field-label request-label">Add a note to your request<textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Say hello and share a little about what you need…" rows="3" /></label>
        {feedback && <p className={`inline-feedback ${feedback.includes('sent') ? 'success' : ''}`} role="status">{feedback}</p>}
        <button className="button-primary request-button" type="button" onClick={sendRequest} disabled={sending}>{sending ? <><LoaderCircle className="spin" size={16} /> Sending…</> : <>Send a request <ArrowRight size={16} /></>}</button>
      </div>
    </div>
  </div>;
}

function MyBox({ token }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.transactions(token);
      setTransactions(Array.isArray(result) ? result : result?.transactions || []);
      setError('');
    } catch (requestError) { setError(requestError.message); setTransactions([]); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { load(); }, [load]);
  const sections = [
    ['buy', 'Items bought'],
    ['rent', 'Items rented'],
    ['borrow', 'Items borrowed'],
    ['thrift', 'Items thrifted'],
  ];
  return <section className="box-section">
    <div className="section-intro-row"><div><span className="eyebrow"><span /> YOUR HISTORY</span><h2>Every good thing, in one place.</h2></div><div className="box-count"><Layers3 size={16} /> {transactions.length} exchanges</div></div>
    {isDemoMode && <p className="demo-label">SAMPLE HISTORY · Demo transactions only; no payments or actual exchanges.</p>}
    {loading ? <LoadingScreen label="Gathering your history…" compact /> : error ? <ErrorState message={error} onRetry={load} /> : transactions.length ? sections.map(([type, title]) => {
      const entries = transactions.filter((transaction) => transaction.type === type);
      return entries.length ? <div className="history-section" key={type}><h3>{title}</h3><div className="transaction-list">{entries.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} />)}</div></div> : null;
    }) :
      <EmptyState icon={Clock3} title="Your story starts here." message="Your buys, rentals, borrows and thrifted treasures will find a home here when your first exchange is underway." />}
  </section>;
}

function TransactionRow({ transaction }) {
  const type = transaction.type || 'exchange';
  return <article className="transaction-row"><div className="transaction-thumb">{transaction.item?.imageUrl ? <SafeImage src={transaction.item.imageUrl} alt={transaction.item?.name || 'Transaction item'} /> : <Package size={19} />}</div><div className="transaction-main"><strong>{transaction.item?.name || transaction.itemName || 'Item'}</strong><span>{type.toUpperCase()} {transaction.date ? `· ${new Date(transaction.date).toLocaleDateString()}` : ''}{transaction.duration ? ` · ${transaction.duration}` : ''}</span><small>{transaction.owner ? `Owner: ${transaction.owner}` : ''}</small></div><span className={`status-pill ${String(transaction.status || '').toLowerCase()}`}>{transaction.status || 'Status not provided'}</span><span className="transaction-price">{transaction.amount != null ? `${transaction.currency ? `${transaction.currency} ` : ''}${transaction.amount}` : '—'}</span></article>;
}

function MyPage({ token, user }) {
  const [profile, setProfile] = useState(user || null);
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState(false);
  const [listingForm, setListingForm] = useState(new URLSearchParams(window.location.search).get('listItem') === 'true');
  const [profileFeedback, setProfileFeedback] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [editingUpload, setEditingUpload] = useState(null);
  const [listingSaving, setListingSaving] = useState(false);
  const [uploadSaving, setUploadSaving] = useState(false);
  const [selectedDemoUser, setSelectedDemoUser] = useState(demoProfiles[0].id);
  useEffect(() => {
    const openListingForm = () => setListingForm(true);
    window.addEventListener('borrowbox-open-listing', openListingForm);
    return () => window.removeEventListener('borrowbox-open-listing', openListingForm);
  }, []);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [profileResult, uploadResult] = await Promise.all([api.profile(token), api.uploads(token)]);
      setProfile(profileResult?.user || profileResult);
      setUploads(Array.isArray(uploadResult) ? uploadResult : uploadResult?.items || []);
      setError('');
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { load(); }, [load]);
  const chooseDemoUser = (id) => {
    api.selectDemoUser(id);
    setSelectedDemoUser(id);
    setEdit(false);
    load();
  };
  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileSaving(true);
    try {
      const formData = new FormData(event.currentTarget);
      const result = await api.updateProfile(token, Object.fromEntries(formData.entries()));
      setProfile((current) => ({ ...current, ...(result?.user || result || Object.fromEntries(formData.entries())) }));
      setProfileFeedback(result.emailChangePending
        ? 'Profile saved. Check your new email address to confirm the change.'
        : 'Your profile has been updated.');
      setEdit(false);
    } catch (requestError) { setProfileFeedback(requestError.message); }
    finally { setProfileSaving(false); }
  };
  const handleListing = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setListingSaving(true);
    try {
      await api.createItem(token, Object.fromEntries(data.entries()));
      setListingForm(false);
      await load();
    } catch (requestError) { setProfileFeedback(requestError.message); }
    finally { setListingSaving(false); }
  };
  const removeUpload = async (id) => {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try { await api.deleteItem(token, id); setUploads((current) => current.filter((item) => item.id !== id)); }
    catch (requestError) { setProfileFeedback(requestError.message); }
  };
  const changeAvailability = async (item) => {
    try {
      const result = await api.updateItem(token, item.id, { available: !item.available });
      setUploads((current) => current.map((entry) => entry.id === item.id
        ? { ...entry, ...(result?.item || result || {}), available: result?.available ?? !item.available }
        : entry));
    } catch (requestError) { setProfileFeedback(requestError.message); }
  };
  const saveUpload = async (event, item) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setUploadSaving(true);
    try {
      const result = await api.updateItem(token, item.id, Object.fromEntries(data.entries()));
      const changes = Object.fromEntries(data.entries());
      setUploads((current) => current.map((entry) => entry.id === item.id ? { ...entry, ...(result?.item || result || changes) } : entry));
      setEditingUpload(null);
    } catch (requestError) { setProfileFeedback(requestError.message); }
    finally { setUploadSaving(false); }
  };

  if (loading) return <LoadingScreen label="Opening your page…" compact />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  const details = [
    ['Email', profile?.email], ['Contact', profile?.phone], ['Location', profile?.location],
    ['About', profile?.bio], ['Member since', profile?.memberSince ? new Date(profile.memberSince).toLocaleDateString(undefined, { year: 'numeric', month: 'long' }) : ''],
  ];
  return <section className="profile-section">
    {profileFeedback && <div className="inline-feedback profile-feedback" role="status">{profileFeedback}<button type="button" className="icon-button" aria-label="Dismiss" onClick={() => setProfileFeedback('')}><X size={15} /></button></div>}
    <div className="profile-card">
      <div className="profile-cover"><span>{isDemoMode ? 'DEMO PROFILE · SAMPLE DATA' : 'YOUR COMMUNITY, YOUR WAY'} <span className="foot-flower">✳</span></span><div className="profile-cover-actions">{isDemoMode && <label className="demo-user-select">Demo user<select value={selectedDemoUser} onChange={(event) => chooseDemoUser(event.target.value)}>{demoProfiles.map((entry) => <option value={entry.id} key={entry.id}>{entry.name}</option>)}</select></label>}<button className="profile-edit-button" type="button" onClick={() => setEdit((value) => !value)}>{edit ? <X size={15} /> : <span>EDIT PROFILE <ArrowRight size={14} /></span>}</button></div></div>
      <div className="profile-body"><div className="profile-avatar">{profile?.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : <UserRound size={29} />}{profile?.verified && <span className="verified-badge" title="Verified"><CheckCircle2 size={18} /></span>}</div>
        <div className="profile-identity"><h2>{profile?.name || 'Name not added'}</h2><span>{profile?.username ? `@${profile.username}` : 'Username not added yet'}</span></div>
        <div className="profile-stats"><div><strong>{profile?.trustScore ?? '—'}</strong><span>{isDemoMode ? 'DEMO TRUST SCORE' : 'TRUST SCORE'}</span></div><div><strong>{profile?.rating ?? '—'}</strong><span>{isDemoMode ? 'DEMO RATING' : 'RATING'}</span></div><div><strong>{profile?.completedTransactions ?? '—'}</strong><span>EXCHANGES</span></div><div><strong>{uploads.length}</strong><span>LISTINGS</span></div></div>
        {edit ? <form className="profile-edit-form" onSubmit={saveProfile}><label className="field-label">Full name<input name="name" defaultValue={profile?.name || ''} required /></label><label className="field-label">Username<input name="username" defaultValue={profile?.username || ''} /></label><label className="field-label">Email<input name="email" type="email" defaultValue={profile?.email || ''} required /></label><label className="field-label">Contact<input name="phone" defaultValue={profile?.phone || ''} /></label><label className="field-label">Location<input name="location" defaultValue={profile?.location || ''} /></label><label className="field-label">Bio<textarea name="bio" defaultValue={profile?.bio || ''} rows="3" /></label><button className="button-primary" type="submit" disabled={profileSaving}>{profileSaving ? 'Saving…' : 'Save profile'} <Check size={15} /></button></form> :
          <div className="profile-details">{details.map(([label, value]) => <div key={label} className="profile-detail"><span>{label}</span><strong>{value || 'Not added yet'}</strong></div>)}<div className="profile-detail"><span>Verification</span><strong className={profile?.verified ? 'verified-text' : ''}>{profile?.verified === true ? <><ShieldCheck size={15} /> {isDemoMode ? 'Demo verified' : 'Verified member'}</> : profile?.verified === false ? (isDemoMode ? 'Demo not verified' : 'Not verified') : 'Not provided'}</strong></div></div>}
        <div className="profile-reviews">
          <div className="profile-reviews-title"><span>{isDemoMode ? 'SAMPLE COMMUNITY REVIEWS' : 'COMMUNITY REVIEWS'}</span>{profile?.rating != null && <span><Star size={13} fill="currentColor" /> {profile.rating}{profile.reviewCount != null ? ` · ${profile.reviewCount}` : ''}</span>}</div>
          {Array.isArray(profile?.reviews) && profile.reviews.length
            ? profile.reviews.map((review, index) => <article className="profile-review" key={review.id ?? index}><strong>{review.authorName || 'Community member'}</strong><p>{review.comment || 'No written review.'}</p>{review.createdAt && <span>{new Date(review.createdAt).toLocaleDateString()}</span>}</article>)
            : <p className="reviews-empty">No community reviews yet.</p>}
        </div>
      </div>
    </div>
    <section className="uploads-section"><div className="uploads-heading"><div><span className="eyebrow"><span /> YOUR CONTRIBUTION</span><h2>My uploads</h2><p>The good things you’ve put into circulation.</p></div><button type="button" className="button-outline" onClick={() => setListingForm((value) => !value)}>{listingForm ? <X size={15} /> : <Plus size={15} />}{listingForm ? 'Close form' : 'List an item'}</button></div>
      {listingForm && <form className="listing-form" onSubmit={handleListing}><label className="field-label">Item name<input name="name" required placeholder="What are you sharing?" /></label><label className="field-label">Category<select name="category" required>{categories.slice(1).map((value) => <option key={value}>{value}</option>)}</select></label><label className="field-label">Listing type<select name="mode"><option value="rent">Rent</option><option value="borrow">Borrow</option><option value="buy">Buy</option><option value="thrift">Thrift</option></select></label><label className="field-label">Price<input name="price" type="number" min="0" placeholder="0" /></label><label className="field-label">Price period<select name="priceUnit"><option value="">Not applicable</option><option value="day">Per day</option><option value="week">Per week</option><option value="month">Per month</option></select></label><label className="field-label">Availability<input name="availability" placeholder="Add availability details" /></label><label className="field-label listing-description">Photo URL<input type="url" name="imageUrl" placeholder="https://…" /></label><label className="field-label listing-description">Description<textarea name="description" rows="3" placeholder="A few details about your item…" /></label><button type="submit" className="button-primary" disabled={listingSaving}>{listingSaving ? <><LoaderCircle className="spin" size={15} /> Publishing…</> : <>Publish listing <ArrowRight size={15} /></>}</button></form>}
      {!uploads.length ? <EmptyState icon={ImagePlus} title="Your listings will live here." message="When you share an item, you’ll be able to manage its availability and status from this space." action={!listingForm && <button className="text-button" type="button" onClick={() => setListingForm(true)}>Add your first listing <ArrowRight size={14} /></button>} /> :
        <div className="upload-list">{uploads.map((item) => <div className="upload-entry" key={item.id}>{editingUpload === item.id ? <form className="upload-edit-form" onSubmit={(event) => saveUpload(event, item)}><label className="field-label">Item name<input name="name" defaultValue={item.name || ''} required /></label><label className="field-label">Price<input name="price" type="number" min="0" defaultValue={item.price ?? ''} /></label><label className="field-label">Description<textarea name="description" rows="2" defaultValue={item.description || ''} /></label><div className="upload-edit-actions"><button className="button-primary" type="submit" disabled={uploadSaving}>{uploadSaving ? 'Saving…' : <>Save changes <Check size={14} /></>}</button><button className="text-button" type="button" onClick={() => setEditingUpload(null)}>Cancel</button></div></form> : <article className="upload-row"><div className="upload-thumb"><SafeImage src={item.imageUrl} alt={item.name} /></div><div className="upload-info"><strong>{item.name}</strong><span>{item.category || 'Community find'} · {String(item.mode || '').toUpperCase()} · {item.status || 'Status not provided'} · {item.price != null ? `₹${item.price}${item.priceUnit ? `/${item.priceUnit}` : ''}` : 'Ask for details'}</span></div><span className={`status-pill ${item.available == null ? '' : item.available ? 'active' : 'paused'}`}>{item.available == null ? 'Availability not set' : item.available ? 'Available' : 'Paused'}</span><button className="toggle-control" type="button" role="switch" aria-checked={Boolean(item.available)} aria-label={`${item.available ? 'Pause' : 'Make available'} ${item.name}`} onClick={() => changeAvailability(item)}><span /></button><button className="icon-button" type="button" aria-label={`Edit ${item.name}`} onClick={() => setEditingUpload(item.id)}><SlidersHorizontal size={15} /></button><button className="icon-button delete-button" type="button" aria-label={`Delete ${item.name}`} onClick={() => removeUpload(item.id)}><X size={16} /></button></article>}</div>)}</div>}
    </section>
  </section>;
}

function NotificationPanel({ token, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    api.notifications(token).then((result) => setNotifications(Array.isArray(result) ? result : result?.notifications || []))
      .catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [token]);
  return <div className="notification-panel"><div className="notification-heading"><strong>Notifications</strong><button type="button" className="icon-button" aria-label="Close notifications" onClick={onClose}><X size={15} /></button></div>{loading ? <p className="notification-empty">Gathering your updates…</p> : error ? <p className="notification-empty">{error}</p> : notifications.length ? notifications.map((note) => <div className="notification-item" key={note.id}><span className="notification-mark"><Bell size={14} /></span><span>{note.message || 'You have a new update.'}<small>{note.createdAt ? new Date(note.createdAt).toLocaleDateString() : ''}</small></span></div>) : <p className="notification-empty">You’re all caught up. Nothing new just yet.</p>}</div>;
}

function EmptyState({ icon: Icon = Package, title, message, action }) {
  return <div className="empty-state"><div className="empty-art"><Icon size={25} strokeWidth={1.2} /></div><span className="eyebrow"><span /> A LITTLE PAUSE</span><h2>{title}</h2><p>{message}</p>{action && <div className="empty-action">{action}</div>}</div>;
}

function ErrorState({ message, onRetry }) {
  return <div className="error-state" role="alert"><div><CircleHelp size={19} /><span>{message}</span></div>{onRetry && <button className="text-button" type="button" onClick={onRetry}>Try again <ArrowRight size={14} /></button>}</div>;
}

function LoadingScreen({ label, compact = false }) {
  return <div className={`loading-state ${compact ? 'compact' : ''}`} role="status"><LoaderCircle className="spin" size={19} /><span>{label}</span></div>;
}

export default App;
