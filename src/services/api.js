import { getSupabase, isSupabaseConfigured } from './supabase.js';
import { demoApi } from './demoApi.js';

const USE_DEMO_DATA = import.meta.env.VITE_USE_DEMO_DATA === 'true';

const listingColumns = '*, owner:profiles!listings_owner_id_fkey(id, full_name, username, location, avatar_url, verified), listing_options(*)';

const throwIfError = ({ data, error }) => {
  if (error) throw error;
  return data;
};

const currentUser = async () => {
  const { data, error } = await getSupabase().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Please sign in to continue.');
  return data.user;
};

const mapProfile = (row, contact, user, reviews, completedTransactions) => {
  const rating = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
    : null;
  return {
    id: row.id,
    email: user.email || '',
    name: row.full_name || '',
    username: row.username || '',
    phone: contact?.phone || '',
    location: row.location || '',
    bio: row.bio || '',
    avatarUrl: row.avatar_url || '',
    verified: row.verified,
    trustScore: row.trust_score,
    rating: rating == null ? null : Number(rating.toFixed(1)),
    reviewCount: reviews.length,
    completedTransactions,
    reviews: reviews.map((review) => ({
      id: review.id,
      authorName: review.reviewer?.full_name || 'Community member',
      rating: review.rating,
      comment: review.comment || '',
      createdAt: review.created_at,
    })),
  };
};

const mapListing = (row) => ({
  id: row.id,
  ownerId: row.owner_id,
  name: row.name,
  description: row.description || '',
  category: row.category || '',
  condition: row.condition || '',
  mode: row.mode,
  price: row.price,
  currency: row.currency,
  priceUnit: row.price_unit || '',
  availability: row.availability || '',
  imageUrl: row.image_url || '',
  available: row.is_available,
  status: row.status,
  location: row.owner?.location || '',
  owner: row.owner ? {
    id: row.owner.id,
    name: row.owner.full_name,
    username: row.owner.username,
    location: row.owner.location,
    avatarUrl: row.owner.avatar_url,
    verified: row.owner.verified,
  } : null,
  options: (row.listing_options || []).map((option) => ({
    id: option.id,
    name: option.name,
    value: option.value,
    priceAdjustment: option.price_adjustment,
  })),
});

const mapOptionInput = (option) => {
  const result = {};
  if (option.name !== undefined) result.name = option.name;
  if (option.value !== undefined) result.value = option.value || null;
  if (option.priceAdjustment !== undefined) {
    result.price_adjustment = option.priceAdjustment === '' || option.priceAdjustment == null
      ? 0
      : Number(option.priceAdjustment);
  }
  return result;
};

const mapListingInput = (values) => {
  const fields = {
    name: 'name',
    description: 'description',
    category: 'category',
    condition: 'condition',
    mode: 'mode',
    currency: 'currency',
    priceUnit: 'price_unit',
    availability: 'availability',
    imageUrl: 'image_url',
    available: 'is_available',
    status: 'status',
  };
  const result = {};
  Object.entries(fields).forEach(([input, column]) => {
    if (values[input] !== undefined) result[column] = values[input] === '' ? null : values[input];
  });
  if (values.price !== undefined) {
    result.price = values.price === '' || values.price == null ? null : Number(values.price);
  }
  return result;
};

const mapTransaction = (row) => ({
  id: row.id,
  type: row.type,
  itemName: row.item_name,
  status: row.status,
  date: row.created_at,
  amount: row.amount,
  currency: row.currency,
});

const mapBooking = (row) => ({
  id: `booking-${row.id}`,
  bookingId: row.id,
  type: row.type,
  itemName: row.item_name,
  status: row.status,
  date: row.start_date || row.created_at,
  amount: row.amount,
  currency: row.currency,
});

const mapRequest = (row) => ({
  id: `request-${row.id}`,
  type: row.type,
  itemName: row.item_name,
  status: row.status,
  date: row.created_at,
  amount: null,
  currency: null,
});

const realApi = {
  getSession: async () => {
    if (!isSupabaseConfigured) return null;
    const client = getSupabase();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session) return null;

    const { error: userError } = await client.auth.getUser();
    if (!userError) return data.session;

    const missingSession = userError.code === 'auth-session-missing'
      || userError.message?.includes('Auth session missing!')
      || userError.code === 'bad_jwt'
      || userError.code === 'invalid_jwt';
    if (!missingSession) throw userError;

    const { error: signOutError } = await client.auth.signOut();
    if (signOutError) throw signOutError;
    return null;
  },

  onAuthStateChange: (listener) => {
    if (!isSupabaseConfigured) return () => {};
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => listener(session, event));
    return () => data.subscription.unsubscribe();
  },

  login: async ({ identifier, email, password }) => {
    const result = await getSupabase().auth.signInWithPassword({
      email: (email || identifier || '').trim(),
      password,
    });
    const data = throwIfError(result);
    if (!data.session) throw new Error('Supabase did not return a sign-in session.');
    return { session: data.session, user: data.user };
  },

  register: async ({ name, email, password }) => {
    const result = await getSupabase().auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: name.trim() } },
    });
    const data = throwIfError(result);
    return {
      session: data.session,
      user: data.user,
      message: data.session
        ? ''
        : 'Account created. Check your email to confirm your address, then sign in.',
    };

  },

  logout: async () => throwIfError(await getSupabase().auth.signOut()),

  googleLogin: async () => {
    const { data, error } = await getSupabase().auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login`,
        queryParams: { prompt: 'select_account' },
        skipBrowserRedirect: true,
      },
    });
    if (error) throw error;
    if (!data?.url) throw new Error('Google sign-in did not return a redirect URL.');
    window.location.assign(data.url);
  },

  items: async (_token, filters = {}) => {
    const client = getSupabase();
    const user = await currentUser();
    let query = client.from('listings').select(listingColumns)
      .eq('status', 'active')
      .eq('is_available', true);
    if (filters.mode) query = query.eq('mode', filters.mode);
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.condition) query = query.eq('condition', filters.condition);
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      query = query.lte('price', Number(filters.maxPrice));
    }
    if (filters.search?.trim()) query = query.ilike('name', `%${filters.search.trim()}%`);
    if (filters.sort === 'price-low') query = query.order('price', { ascending: true, nullsFirst: false });
    else if (filters.sort === 'price-high') query = query.order('price', { ascending: false, nullsFirst: false });
    else query = query.order('created_at', { ascending: false });

    const [listings, savedRows] = await Promise.all([
      query.then(throwIfError),
      client.from('saved_items').select('listing_id').eq('user_id', user.id).then(throwIfError),
    ]);
    const savedIds = new Set(savedRows.map((row) => row.listing_id));
    return listings.map((row) => ({ ...mapListing(row), saved: savedIds.has(row.id) }));
  },

  item: async (_token, id) => {
    const row = throwIfError(await getSupabase().from('listings').select(listingColumns)
      .eq('id', id).maybeSingle());
    return row ? mapListing(row) : null;
  },

  createItem: async (_token, values) => {
    const user = await currentUser();
    const row = throwIfError(await getSupabase().from('listings')
      .insert({ ...mapListingInput(values), owner_id: user.id })
      .select(listingColumns)
      .single());
    return mapListing(row);
  },

  updateItem: async (_token, id, changes) => {
    const row = throwIfError(await getSupabase().from('listings')
      .update(mapListingInput(changes))
      .eq('id', id)
      .select(listingColumns)
      .single());
    return mapListing(row);
  },

  deleteItem: async (_token, id) => {
    throwIfError(await getSupabase().from('listings')
      .update({ status: 'removed', is_available: false })
      .eq('id', id)
      .select('id')
      .single());
  },

  createListingOption: async (_token, listingId, option) => {
    return throwIfError(await getSupabase().from('listing_options')
      .insert({ ...mapOptionInput(option), listing_id: listingId })
      .select('*')
      .single());
  },

  updateListingOption: async (_token, optionId, changes) => throwIfError(
    await getSupabase().from('listing_options')
      .update(mapOptionInput(changes))
      .eq('id', optionId)
      .select('*')
      .single(),
  ),

  deleteListingOption: async (_token, optionId) => throwIfError(
    await getSupabase().from('listing_options').delete().eq('id', optionId).select('id').single(),
  ),

  requestItem: async (_token, listingId, details) => {
    const user = await currentUser();
    return throwIfError(await getSupabase().from('requests').insert({
      listing_id: listingId,
      requester_id: user.id,
      message: details.message?.trim() || null,
      start_date: details.startDate || null,
      end_date: details.endDate || null,
    }).select('*').single());
  },

  requests: async (_token) => {
    const rows = throwIfError(await getSupabase().from('requests')
      .select('*, listing:listings!requests_listing_id_fkey(name, mode, owner_id)')
      .order('created_at', { ascending: false }));
    return rows;
  },

  updateRequestStatus: async (_token, requestId, status) => throwIfError(
    await getSupabase().from('requests')
      .update({ status })
      .eq('id', requestId)
      .select('*')
      .single(),
  ),

  saveItem: async (_token, listingId) => {
    const user = await currentUser();
    const { error } = await getSupabase().from('saved_items')
      .insert({ user_id: user.id, listing_id: listingId });
    if (error && error.code !== '23505') throw error;
  },

  unsaveItem: async (_token, listingId) => {
    const user = await currentUser();
    throwIfError(await getSupabase().from('saved_items')
      .delete()
      .eq('user_id', user.id)
      .eq('listing_id', listingId));
  },

  transactions: async (_token, filters = {}) => {
    const client = getSupabase();
    const user = await currentUser();
    const [bookings, transactions, requests] = await Promise.all([
      client.from('bookings').select('*')
        .or(`renter_id.eq.${user.id},owner_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .then(throwIfError),
      client.from('transactions').select('*')
        .or(`buyer_id.eq.${user.id},owner_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .then(throwIfError),
      client.from('requests').select('*')
        .eq('requester_id', user.id)
        .order('created_at', { ascending: false })
        .then(throwIfError),
    ]);
    const recordedBookingIds = new Set(transactions.map((transaction) => transaction.booking_id).filter(Boolean));
    const bookedRequestIds = new Set(bookings.map((booking) => booking.request_id));
    const entries = [
      ...transactions.map(mapTransaction),
      ...bookings.filter((booking) => !recordedBookingIds.has(booking.id)).map(mapBooking),
      ...requests.filter((request) => !bookedRequestIds.has(request.id)).map(mapRequest),
    ];
    return entries
      .filter((entry) => !filters.type || entry.type === filters.type)
      .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime());
  },

  bookings: async (_token) => throwIfError(await getSupabase().from('bookings')
    .select('*')
    .order('created_at', { ascending: false })),

  updateBookingStatus: async (_token, bookingId, status) => throwIfError(
    await getSupabase().from('bookings')
      .update({ status })
      .eq('id', bookingId)
      .select('*')
      .single(),
  ),

  profile: async (_token) => {
    const client = getSupabase();
    const user = await currentUser();
    const row = throwIfError(await client.from('profiles').select('*').eq('id', user.id).single());
    const [contact, reviews, transactionCount] = await Promise.all([
      client.from('profile_contacts').select('phone').eq('user_id', user.id).maybeSingle().then(throwIfError),
      client.from('reviews')
        .select('id, rating, comment, created_at, reviewer:profiles!reviews_reviewer_id_fkey(full_name)')
        .eq('reviewee_id', user.id)
        .order('created_at', { ascending: false })
        .then(throwIfError),
      client.from('transactions').select('id', { count: 'exact', head: true })
        .or(`buyer_id.eq.${user.id},owner_id.eq.${user.id}`)
        .then(({ error, count }) => {
          if (error) throw error;
          return count || 0;
        }),
    ]);
    return mapProfile(row, contact, user, reviews, transactionCount);
  },

  updateProfile: async (_token, details) => {
    const client = getSupabase();
    const user = await currentUser();
    let emailChangePending = false;
    const profileChanges = {};
    if (details.name !== undefined) profileChanges.full_name = details.name.trim();
    if (details.username !== undefined) profileChanges.username = details.username.trim() || null;
    if (details.location !== undefined) profileChanges.location = details.location.trim() || null;
    if (details.bio !== undefined) profileChanges.bio = details.bio.trim() || null;
    if (Object.keys(profileChanges).length) {
      throwIfError(await client.from('profiles').update(profileChanges).eq('id', user.id));
    }
    if (details.phone !== undefined) {
      throwIfError(await client.from('profile_contacts').upsert({
        user_id: user.id,
        phone: details.phone.trim() || null,
      }, { onConflict: 'user_id' }));
    }
    if (details.email && details.email.trim().toLowerCase() !== (user.email || '').toLowerCase()) {
      const result = throwIfError(await client.auth.updateUser({ email: details.email.trim() }));
      emailChangePending = Boolean(result.user?.new_email);
    }
    return { ...(await api.profile()), emailChangePending };
  },

  uploads: async (_token) => {
    const user = await currentUser();
    const rows = throwIfError(await getSupabase().from('listings')
      .select(listingColumns)
      .eq('owner_id', user.id)
      .neq('status', 'removed')
      .order('created_at', { ascending: false }));
    return rows.map(mapListing);
  },

  reviews: async (_token, revieweeId) => throwIfError(await getSupabase().from('reviews')
    .select('*, reviewer:profiles!reviews_reviewer_id_fkey(full_name)')
    .eq('reviewee_id', revieweeId)
    .order('created_at', { ascending: false })),

  createReview: async (_token, review) => {
    const user = await currentUser();
    return throwIfError(await getSupabase().from('reviews').insert({
      transaction_id: review.transactionId,
      reviewer_id: user.id,
      reviewee_id: review.revieweeId,
      rating: Number(review.rating),
      comment: review.comment?.trim() || null,
    }).select('*').single());
  },

  notifications: async (_token) => {
    const user = await currentUser();
    const rows = throwIfError(await getSupabase().from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }));
    return rows.map((row) => ({
      id: row.id,
      message: row.message,
      read: Boolean(row.read_at),
      createdAt: row.created_at,
    }));
  },
};

export const api = USE_DEMO_DATA ? demoApi : realApi;
