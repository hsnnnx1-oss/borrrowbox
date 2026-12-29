const image = (id, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

export const demoProfiles = [
  {
    id: 'demo-user-ananya', name: 'Ananya Rao', username: 'ananya.rao', email: 'ananya.demo@borrowbox.local',
    phone: '+91 98765 43102', location: 'Indiranagar, Bengaluru', city: 'Bengaluru',
    bio: 'Designer, weekend cyclist and enthusiastic sharer of useful things.',
    avatarUrl: image('photo-1494790108377-be9c29b29330', 400), verified: true, trustScore: 96,
    rating: 4.9, reviewCount: 3, completedTransactions: 38, memberSince: '2023-04-18',
    reviews: [
      { id: 'ar-1', authorName: 'Kabir Mehta', rating: 5, comment: 'Ananya was prompt, thoughtful and the camera was spotless.', createdAt: '2026-11-12' },
      { id: 'ar-2', authorName: 'Meera Iyer', rating: 5, comment: 'A genuinely helpful and reliable community member.', createdAt: '2026-09-28' },
      { id: 'ar-3', authorName: 'Rohan Kapoor', rating: 4.7, comment: 'Clear instructions and easy handover.', createdAt: '2026-07-03' },
    ],
  },
  {
    id: 'demo-user-kabir', name: 'Kabir Mehta', username: 'kabir.mehta', email: 'kabir.demo@borrowbox.local',
    phone: '+91 98200 71425', location: 'Bandra West, Mumbai', city: 'Mumbai',
    bio: 'Product manager, amateur photographer and collector of excellent books.',
    avatarUrl: image('photo-1500648767791-00dcc994a43e', 400), verified: true, trustScore: 92,
    rating: 4.8, reviewCount: 2, completedTransactions: 29, memberSince: '2023-08-07',
    reviews: [
      { id: 'km-1', authorName: 'Ananya Rao', rating: 5, comment: 'Great communication and careful with every item.', createdAt: '2026-10-19' },
      { id: 'km-2', authorName: 'Zoya Khan', rating: 4.6, comment: 'Easy collection and returned on time.', createdAt: '2026-05-14' },
    ],
  },
  {
    id: 'demo-user-meera', name: 'Meera Iyer', username: 'meera.iyer', email: 'meera.demo@borrowbox.local',
    phone: '+91 98450 22176', location: 'Koramangala, Bengaluru', city: 'Bengaluru',
    bio: 'Architect, home baker and believer in buying less and sharing more.',
    avatarUrl: image('photo-1534528741775-53994a69daeb', 400), verified: true, trustScore: 94,
    rating: 4.9, reviewCount: 2, completedTransactions: 33, memberSince: '2022-11-21',
    reviews: [
      { id: 'mi-1', authorName: 'Kabir Mehta', rating: 5, comment: 'Beautifully maintained furniture and very helpful.', createdAt: '2026-08-08' },
      { id: 'mi-2', authorName: 'Ishaan Shah', rating: 4.8, comment: 'Friendly handover and accurate listing.', createdAt: '2026-03-17' },
    ],
  },
  {
    id: 'demo-user-rohan', name: 'Rohan Kapoor', username: 'rohan.kapoor', email: 'rohan.demo@borrowbox.local',
    phone: '+91 99100 88341', location: 'Saket, New Delhi', city: 'New Delhi',
    bio: 'Engineer, home DIY enthusiast and proud owner of a very capable tool shelf.',
    avatarUrl: image('photo-1507003211169-0a1dd7228f2d', 400), verified: false, trustScore: 88,
    rating: 4.7, reviewCount: 2, completedTransactions: 21, memberSince: '2024-02-10',
    reviews: [
      { id: 'rk-1', authorName: 'Ananya Rao', rating: 4.8, comment: 'The drill was exactly as described and ready to use.', createdAt: '2026-06-21' },
      { id: 'rk-2', authorName: 'Meera Iyer', rating: 4.6, comment: 'Helpful setup tips and quick responses.', createdAt: '2026-01-29' },
    ],
  },
  {
    id: 'demo-user-zoya', name: 'Zoya Khan', username: 'zoya.khan', email: 'zoya.demo@borrowbox.local',
    phone: '+91 98990 34961', location: 'Hazratganj, Lucknow', city: 'Lucknow',
    bio: 'Illustrator, thrift lover and frequent finder of one-of-a-kind fashion.',
    avatarUrl: image('photo-1438761681033-6461ffad8d80', 400), verified: true, trustScore: 91,
    rating: 4.8, reviewCount: 2, completedTransactions: 26, memberSince: '2023-12-02',
    reviews: [
      { id: 'zk-1', authorName: 'Ishaan Shah', rating: 5, comment: 'The jacket was in excellent condition and beautifully packed.', createdAt: '2026-10-01' },
      { id: 'zk-2', authorName: 'Kabir Mehta', rating: 4.6, comment: 'Accurate photos and a smooth collection.', createdAt: '2026-04-11' },
    ],
  },
  {
    id: 'demo-user-ishaan', name: 'Ishaan Shah', username: 'ishaan.shah', email: 'ishaan.demo@borrowbox.local',
    phone: '+91 99201 55740', location: 'Navrangpura, Ahmedabad', city: 'Ahmedabad',
    bio: 'Fitness coach, traveller and always happy to lend outdoor gear.',
    avatarUrl: image('photo-1506794778202-cad84cf45f1d', 400), verified: true, trustScore: 93,
    rating: 4.9, reviewCount: 2, completedTransactions: 31, memberSince: '2023-06-15',
    reviews: [
      { id: 'is-1', authorName: 'Zoya Khan', rating: 5, comment: 'The bicycle was serviced and ready for the road.', createdAt: '2026-09-05' },
      { id: 'is-2', authorName: 'Rohan Kapoor', rating: 4.8, comment: 'Very organised handover and flexible timings.', createdAt: '2026-02-23' },
    ],
  },
];

const profile = (id) => demoProfiles.find((item) => item.id === id);
const listing = (id, ownerId, name, description, category, condition, mode, price, priceUnit, availability, imageId, location, deposit = null, duration = '') => ({
  id, ownerId, name, description, category, condition, mode, price, currency: 'INR', priceUnit,
  availability, imageUrl: image(imageId), location, deposit, duration,
  owner: { id: ownerId, name: profile(ownerId)?.name, username: profile(ownerId)?.username, location: profile(ownerId)?.location, avatarUrl: profile(ownerId)?.avatarUrl, verified: profile(ownerId)?.verified },
  available: true, status: 'active', saved: false,
});

export const demoListings = [
  listing('demo-item-01', 'demo-user-ananya', 'Sony Alpha Mirrorless Camera', 'A compact full-frame mirrorless camera with 28–70mm zoom, spare battery and padded strap. Ideal for portraits, travel and weekend shoots.', 'Electronics', 'Excellent', 'rent', 1800, 'day', 'Available from 5 Jan', 'photo-1516035069371-29a1b244cc32', 'Indiranagar, Bengaluru', 5000, 'Minimum 2 days'),
  listing('demo-item-02', 'demo-user-kabir', 'MacBook Air M2', '13-inch MacBook Air in midnight blue with 16GB RAM and 512GB SSD. Charger included; ideal for editing, study or a short work trip.', 'Electronics', 'Like new', 'rent', 1400, 'day', 'Available all week', 'photo-1496181133206-80ce9b88a853', 'Bandra West, Mumbai', 12000, 'Minimum 3 days'),
  listing('demo-item-03', 'demo-user-rohan', 'Bosch Cordless Drill Set', '18V cordless drill with two batteries, charger, 24-piece bit set and sturdy carry case. Recently serviced.', 'Tools & DIY', 'Good', 'borrow', 0, '', 'Available weekends', 'photo-1504148455328-c376907d081c', 'Saket, New Delhi'),
  listing('demo-item-04', 'demo-user-meera', 'Compact Espresso Machine', 'Slim stainless steel espresso machine with steam wand and removable water tank. Works with ground coffee and ESE pods.', 'Home & living', 'Excellent', 'borrow', 0, '', 'Available this week', 'photo-1495474472287-4d71bcdd2085', 'Koramangala, Bengaluru'),
  listing('demo-item-05', 'demo-user-zoya', 'Vintage Leather Jacket', 'Genuine leather biker jacket in deep brown, size M. Softened patina, original lining and zip closures; dry-cleaned recently.', 'Fashion', 'Good', 'buy', 4200, '', 'Ready to ship', 'photo-1551028719-00167b16eac5', 'Hazratganj, Lucknow'),
  listing('demo-item-06', 'demo-user-ishaan', 'Road Bicycle with Helmets', 'Lightweight aluminium road bicycle with 21-speed gears, repair kit and two helmets. Recently tuned and fitted for a 5’8”–5’11” rider.', 'Outdoor', 'Good', 'rent', 650, 'day', 'Available tomorrow', 'photo-1576435728678-68d0fbfcb7c0', 'Navrangpura, Ahmedabad', 3000, 'Minimum 1 day'),
  listing('demo-item-07', 'demo-user-kabir', 'Sony Noise-Cancelling Headphones', 'Over-ear wireless headphones with ANC, carrying case and USB-C cable. Comfortable for flights and focused work.', 'Electronics', 'Excellent', 'borrow', 0, '', 'Available now', 'photo-1505740420928-5e560c06d30e', 'Bandra West, Mumbai'),
  listing('demo-item-08', 'demo-user-ananya', 'iPhone 14 Pro', '256GB graphite iPhone in excellent condition with original cable and clear case. Battery health 91%.', 'Electronics', 'Excellent', 'rent', 900, 'day', 'Available 7–15 Jan', 'photo-1511707171634-55d17d4c8a91', 'Indiranagar, Bengaluru', 8000, 'Minimum 2 days'),
  listing('demo-item-09', 'demo-user-meera', 'Set of Four Design Books', 'Four illustrated books on Indian architecture, colour and contemporary interiors. Clean pages and intact bindings.', 'Books', 'Good', 'borrow', 0, '', 'Available for pickup', 'photo-1495446815901-a7297e633e8d', 'Koramangala, Bengaluru'),
  listing('demo-item-10', 'demo-user-rohan', 'Scientific Calculator FX-991EX', 'ClassWiz scientific calculator with protective case and fresh batteries. Ideal for engineering and exam preparation.', 'Books', 'Like new', 'buy', 1250, '', 'Ready for pickup', 'photo-1587145820266-a5951ee6f620', 'Saket, New Delhi'),
  listing('demo-item-11', 'demo-user-zoya', 'Handwoven Cotton Dress', 'Knee-length handwoven cotton dress in indigo and cream, size S. Comfortable lining and side pockets.', 'Fashion', 'Excellent', 'thrift', 850, '', 'Available now', 'photo-1595777457583-6056b2ee2711', 'Hazratganj, Lucknow'),
  listing('demo-item-12', 'demo-user-ishaan', 'Four-Person Camping Tent', 'Waterproof dome tent with flysheet, groundsheet, repair kit and compact carry bag. Tested on one weekend trip.', 'Outdoor', 'Good', 'rent', 950, 'day', 'Available 10–20 Jan', 'photo-1504280390367-361c6d9f38f4', 'Navrangpura, Ahmedabad', 2500, 'Minimum 2 days'),
  listing('demo-item-13', 'demo-user-ananya', 'Yoga Mat and Block Set', '6mm natural rubber mat with cork block and washable carrying strap. Light use and freshly cleaned.', 'Outdoor', 'Excellent', 'borrow', 0, '', 'Available today', 'photo-1601925260368-994c8b5a1f51', 'Indiranagar, Bengaluru'),
  listing('demo-item-14', 'demo-user-kabir', 'Adjustable Dumbbell Pair', 'Pair of adjustable dumbbells from 5–20kg with secure collars and compact stand. Suitable for home workouts.', 'Outdoor', 'Good', 'buy', 5200, '', 'Ready for pickup', 'photo-1583454110551-21f2fa2afe61', 'Bandra West, Mumbai'),
  listing('demo-item-15', 'demo-user-meera', 'Solid Oak Side Table', 'Small solid-oak side table with rounded edges and a lower shelf. 45cm square, 55cm high. Minor marks add character.', 'Furniture', 'Good', 'buy', 3900, '', 'Pickup in 2 days', 'photo-1538688525198-9b88f6f53126', 'Koramangala, Bengaluru'),
  listing('demo-item-16', 'demo-user-rohan', 'Compact Power Sander', 'Random-orbit sander with dust bag, 12 sanding discs and carry case. Cleaned after recent furniture project.', 'Tools & DIY', 'Good', 'rent', 350, 'day', 'Available weekends', 'photo-1504148455328-c376907d081c', 'Saket, New Delhi', 1500, 'Minimum 1 day'),
  listing('demo-item-17', 'demo-user-zoya', 'Cream Linen Shirt', 'Relaxed-fit linen shirt in cream, size M. Breathable summer fabric with mother-of-pearl buttons.', 'Fashion', 'Excellent', 'thrift', 650, '', 'Available now', 'photo-1521572163474-6864f9cf17ab', 'Hazratganj, Lucknow'),
  listing('demo-item-18', 'demo-user-ishaan', 'Classic Skateboard', 'Seven-ply maple skateboard with 54mm wheels, grip tape and smooth bearings. Suitable for beginners.', 'Sports', 'Good', 'borrow', 0, '', 'Available weekends', 'photo-1520045892732-1e9a2fe6975e', 'Navrangpura, Ahmedabad'),
  listing('demo-item-19', 'demo-user-ananya', 'Portable Blender', 'USB-C rechargeable personal blender with two cups and lid. Ideal for smoothies, shakes and travel.', 'Home & living', 'Excellent', 'buy', 1800, '', 'Ready to ship', 'photo-1570222094114-d054a817e56b', 'Indiranagar, Bengaluru'),
  listing('demo-item-20', 'demo-user-kabir', 'Acoustic Guitar', 'Full-size dreadnought acoustic guitar with fresh strings, soft case and capo. Warm tone and easy action.', 'Electronics', 'Good', 'rent', 500, 'day', 'Available 8–18 Jan', 'photo-1510915361894-db8b60106cb1', 'Bandra West, Mumbai', 2500, 'Minimum 2 days'),
  listing('demo-item-21', 'demo-user-meera', 'Three-Seater Sofa', 'Comfortable three-seat sofa in warm grey woven fabric. Removable washable covers and solid wood legs.', 'Furniture', 'Good', 'buy', 14500, '', 'Pickup by appointment', 'photo-1555041469-a586c61ea9bc', 'Koramangala, Bengaluru'),
  listing('demo-item-22', 'demo-user-rohan', 'Hard-Shell Cabin Suitcase', '55cm cabin suitcase with TSA lock, spinner wheels and internal compression straps. Airline-approved dimensions.', 'Fashion', 'Excellent', 'rent', 450, 'day', 'Available all week', 'photo-1553062407-98eeb64c6a62', 'Saket, New Delhi', 1800, 'Minimum 2 days'),
  listing('demo-item-23', 'demo-user-zoya', 'Red Canvas Sneakers', 'Low-top canvas sneakers in red, EU 38. Clean soles and washable cotton upper. Worn twice.', 'Fashion', 'Like new', 'thrift', 900, '', 'Available now', 'photo-1542291026-7eec264c27ff', 'Hazratganj, Lucknow'),
  listing('demo-item-24', 'demo-user-ishaan', 'Indoor Plant with Ceramic Pot', 'Healthy money plant in a 22cm cream ceramic pot. Includes care card and a bottle of liquid feed.', 'Home & living', 'Excellent', 'buy', 1100, '', 'Pickup today', 'photo-1485955900006-4cb9c12d6e2a', 'Navrangpura, Ahmedabad'),
];

export const demoTransactions = [
  { id: 'tx-1', type: 'buy', itemName: 'Vintage Film Camera', item: { name: 'Vintage Film Camera', imageUrl: image('photo-1516035069371-29a1b244cc32', 400) }, date: '2026-12-10', amount: 6800, currency: 'INR', status: 'Completed', owner: 'Kabir Mehta', duration: 'One-time purchase' },
  { id: 'tx-2', type: 'buy', itemName: 'Indigo Cotton Dress', item: { name: 'Indigo Cotton Dress', imageUrl: image('photo-1595777457583-6056b2ee2711', 400) }, date: '2026-09-18', amount: 950, currency: 'INR', status: 'Completed', owner: 'Zoya Khan', duration: 'One-time purchase' },
  { id: 'tx-3', type: 'rent', itemName: 'MacBook Air M2', item: { name: 'MacBook Air M2', imageUrl: image('photo-1496181133206-80ce9b88a853', 400) }, date: '2026-12-02', amount: 4200, currency: 'INR', status: 'Completed', owner: 'Kabir Mehta', duration: '3 days' },
  { id: 'tx-4', type: 'rent', itemName: 'Camping Tent', item: { name: 'Camping Tent', imageUrl: image('photo-1504280390367-361c6d9f38f4', 400) }, date: '2026-10-20', amount: 1900, currency: 'INR', status: 'Completed', owner: 'Ishaan Shah', duration: '2 days' },
  { id: 'tx-5', type: 'borrow', itemName: 'Cordless Drill Set', item: { name: 'Cordless Drill Set', imageUrl: image('photo-1504148455328-c376907d081c', 400) }, date: '2026-11-22', amount: 0, currency: 'INR', status: 'Returned', owner: 'Rohan Kapoor', duration: '4 days' },
  { id: 'tx-6', type: 'borrow', itemName: 'Yoga Mat and Blocks', item: { name: 'Yoga Mat and Blocks', imageUrl: image('photo-1601925260368-994c8b5a1f51', 400) }, date: '2026-08-14', amount: 0, currency: 'INR', status: 'Returned', owner: 'Ananya Rao', duration: '6 days' },
  { id: 'tx-7', type: 'thrift', itemName: 'Cream Linen Shirt', item: { name: 'Cream Linen Shirt', imageUrl: image('photo-1521572163474-6864f9cf17ab', 400) }, date: '2026-12-15', amount: 650, currency: 'INR', status: 'Completed', owner: 'Zoya Khan', duration: 'One-time purchase' },
  { id: 'tx-8', type: 'thrift', itemName: 'Red Canvas Sneakers', item: { name: 'Red Canvas Sneakers', imageUrl: image('photo-1542291026-7eec264c27ff', 400) }, date: '2026-07-09', amount: 900, currency: 'INR', status: 'Completed', owner: 'Zoya Khan', duration: 'One-time purchase' },
];

export const demoNotifications = [
  { id: 'dn-1', message: 'Demo: Your camera request has been approved.', read: false, createdAt: '2026-12-28' },
  { id: 'dn-2', message: 'Demo: Meera left you a five-star review.', read: true, createdAt: '2026-12-20' },
  { id: 'dn-3', message: 'Demo: Your listing is getting attention.', read: true, createdAt: '2026-12-18' },
];
