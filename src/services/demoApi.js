import { demoListings, demoNotifications, demoProfiles, demoTransactions } from '../data/demoData.js';

let selectedUserId = demoProfiles[0].id;
let listings = demoListings.map((item) => ({ ...item, owner: { ...item.owner } }));
let profiles = demoProfiles.map((profile) => ({ ...profile, reviews: profile.reviews.map((review) => ({ ...review })) }));
const wait = () => new Promise((resolve) => setTimeout(resolve, 180));
const selectedProfile = () => profiles.find((profile) => profile.id === selectedUserId) || profiles[0];
const session = () => ({
  access_token: 'demo-token',
  user: { id: selectedUserId, email: selectedProfile().email, user_metadata: { full_name: selectedProfile().name } },
});
const mapProfile = (profile) => ({
  id: profile.id, email: profile.email, name: profile.name, username: profile.username,
  phone: profile.phone, location: profile.location, bio: profile.bio, avatarUrl: profile.avatarUrl,
  verified: profile.verified, trustScore: profile.trustScore, rating: profile.rating,
  reviewCount: profile.reviewCount, completedTransactions: profile.completedTransactions,
  memberSince: profile.memberSince, reviews: profile.reviews,
});

export const demoApi = {
  getSession: async () => { await wait(); return session(); },
  onAuthStateChange: () => () => {},
  login: async () => { await wait(); return { session: session(), user: session().user }; },
  register: async ({ name, email }) => { await wait(); return { session: session(), user: { id: selectedUserId, email, user_metadata: { full_name: name } } }; },
  logout: async () => { await wait(); return {}; },
  googleLogin: async () => { await wait(); },
  selectDemoUser: (id) => {
    if (profiles.some((profile) => profile.id === id)) selectedUserId = id;
    return selectedProfile();
  },
  items: async (_token, filters = {}) => {
    await wait();
    let result = listings.filter((item) => item.available && item.status === 'active');
    if (filters.mode) result = result.filter((item) => item.mode === filters.mode);
    if (filters.category) result = result.filter((item) => item.category === filters.category);
    if (filters.condition) result = result.filter((item) => item.condition.toLowerCase().includes(filters.condition));
    if (filters.maxPrice !== '' && filters.maxPrice != null) result = result.filter((item) => item.price <= Number(filters.maxPrice));
    if (filters.search?.trim()) {
      const query = filters.search.trim().toLowerCase();
      result = result.filter((item) => `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(query));
    }
    if (filters.sort === 'price-low') result.sort((a, b) => a.price - b.price);
    if (filters.sort === 'price-high') result.sort((a, b) => b.price - a.price);
    return result.map((item) => ({ ...item, owner: { ...item.owner } }));
  },
  item: async (_token, id) => { await wait(); const item = listings.find((entry) => entry.id === id); return item ? { ...item, owner: { ...item.owner } } : null; },
  saveItem: async () => { await wait(); },
  unsaveItem: async () => { await wait(); },
  requestItem: async () => { await wait(); return { id: 'demo-request' }; },
  profile: async () => { await wait(); return mapProfile(selectedProfile()); },
  updateProfile: async (_token, details) => {
    await wait();
    const profile = selectedProfile();
    const changes = {
      name: details.name, username: details.username, email: details.email, phone: details.phone,
      location: details.location, bio: details.bio,
    };
    Object.entries(changes).forEach(([key, value]) => {
      if (value !== undefined) profile[key] = value;
    });
    return mapProfile(profile);
  },
  uploads: async () => { await wait(); return listings.filter((item) => item.ownerId === selectedUserId).map((item) => ({ ...item, owner: { ...item.owner } })); },
  createItem: async (_token, values) => {
    await wait();
    const owner = selectedProfile();
    const item = {
      id: `demo-created-${Date.now()}`, ownerId: owner.id, name: values.name, description: values.description || '',
      category: values.category || 'Home & living', condition: 'Good', mode: values.mode || 'rent',
      price: values.price === '' ? null : Number(values.price), currency: 'INR', priceUnit: values.priceUnit || '',
      availability: values.availability || 'Available now', imageUrl: values.imageUrl || '',
      location: owner.location, available: true, status: 'active', saved: false,
      owner: { id: owner.id, name: owner.name, username: owner.username, location: owner.location, avatarUrl: owner.avatarUrl, verified: owner.verified },
    };
    listings.unshift(item);
    return item;
  },
  updateItem: async (_token, id, changes) => {
    await wait();
    const item = listings.find((entry) => entry.id === id);
    if (!item) throw new Error('Demo listing not found.');
    Object.entries(changes).forEach(([key, value]) => {
      if (key === 'available') item.available = value;
      else if (key === 'price') item.price = value === '' ? null : Number(value);
      else if (value !== undefined) item[key] = value;
    });
    return { ...item, owner: { ...item.owner } };
  },
  deleteItem: async (_token, id) => {
    await wait();
    const item = listings.find((entry) => entry.id === id);
    if (item) item.status = 'removed';
  },
  transactions: async (_token, filters = {}) => {
    await wait();
    return demoTransactions.filter((item) => !filters.type || item.type === filters.type).map((item) => ({ ...item, item: { ...item.item } }));
  },
  notifications: async () => { await wait(); return demoNotifications.map((item) => ({ ...item })); },
  createListingOption: async () => ({}),
  updateListingOption: async () => ({}),
  deleteListingOption: async () => ({}),
  requests: async () => [],
  updateRequestStatus: async () => ({}),
  bookings: async () => [],
  updateBookingStatus: async () => ({}),
  reviews: async () => [],
  createReview: async () => ({}),
};
