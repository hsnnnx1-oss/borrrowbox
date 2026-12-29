-- BORROWBOX DEVELOPMENT SEED
--
-- Run only against a development Supabase project.
-- Before running this file in the SQL Editor:
--   SET app.environment = 'development';
-- Then run this file. The environment guard prevents accidental production seeding.
--
-- This script uses only existing auth.users/profile records. It never creates
-- authentication users, fake profiles, requests, bookings or transactions.
-- Listing owners are selected from existing profiles and cycled.
-- Reviews are added only for existing completed transactions with valid
-- buyer/owner profile records.
--
-- Re-running this file updates the 25 deterministic development listings.
-- It does not create duplicates. Existing production records are unaffected
-- unless they intentionally use the fixed development UUIDs below.

do $$
begin
  if current_setting('app.environment', true) is distinct from 'development' then
    raise exception 'Development seed blocked. Run SET app.environment = ''development''; first.';
  end;
  if not exists (select 1 from public.profiles) then
    raise exception 'No existing profiles found. Sign in with a real development account first.';
  end;
end;
$$;

begin;

-- Development profiles are assigned Indian locations. This only changes
-- location fields for existing auth-backed profiles in the development project.
with ordered_profiles as (
  select
    id,
    row_number() over (order by created_at, id) as rn,
    count(*) over () as profile_count
  from public.profiles
),
indian_locations(location_name) as (
  values
    ('Bengaluru, Karnataka'),
    ('Mumbai, Maharashtra'),
    ('Delhi, Delhi'),
    ('Hyderabad, Telangana'),
    ('Pune, Maharashtra'),
    ('Chennai, Tamil Nadu'),
    ('Kolkata, West Bengal'),
    ('Jaipur, Rajasthan'),
    ('Ahmedabad, Gujarat'),
    ('Kochi, Kerala')
)
update public.profiles p
set location = l.location_name
from ordered_profiles o
join indian_locations l on l.location_name = (
  array[
    'Bengaluru, Karnataka',
    'Mumbai, Maharashtra',
    'Delhi, Delhi',
    'Hyderabad, Telangana',
    'Pune, Maharashtra',
    'Chennai, Tamil Nadu',
    'Kolkata, West Bengal',
    'Jaipur, Rajasthan',
    'Ahmedabad, Gujarat',
    'Kochi, Kerala'
  ][((o.rn - 1) % 10) + 1]
)
where p.id = o.id;

with seed_data(seq, id, name, description, category, condition, mode, price, price_unit, availability, image_url) as (
  values
    (1,  '00000000-0000-4000-8000-000000000001'::uuid, 'Sony Alpha A6400 Mirrorless Camera', 'Location: Bengaluru, Karnataka. A well-kept APS-C mirrorless camera with 18-135mm zoom, spare battery and charger. Ideal for travel, portraits and weekend shoots.', 'Electronics', 'good', 'rent', 1800, 'day', 'Available for 3-7 day rentals', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=82'),
    (2,  '00000000-0000-4000-8000-000000000002'::uuid, 'Bosch Cordless Drill Set', 'Location: Mumbai, Maharashtra. 18V drill with two batteries, charger and 30-piece bit set. Recently serviced and ready for shelves, frames and furniture projects.', 'Tools & DIY', 'good', 'rent', 650, 'day', 'Available on weekdays and weekends', 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1200&q=82'),
    (3,  '00000000-0000-4000-8000-000000000003'::uuid, 'CampTent 4-Person Dome Tent', 'Location: Hyderabad, Telangana. Lightweight four-person dome tent with rainfly, groundsheet and storage pockets. Used on one camping trip and cleaned.', 'Outdoor', 'good', 'rent', 900, 'day', 'Available for weekend bookings', 'https://images.unsplash.com/photo-1475483768296-6163e08872a1?auto=format&fit=crop&w=1200&q=82'),
    (4,  '00000000-0000-4000-8000-000000000004'::uuid, 'Maruti Suzuki Roof Carrier', 'Location: Pune, Maharashtra. 360-litre roof carrier with locks and mounting straps. Fits most hatchbacks and sedans; please confirm roof rail compatibility.', 'Outdoor', 'good', 'rent', 1200, 'day', 'Available with 48 hours notice', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=82'),
    (5,  '00000000-0000-4000-8000-000000000005'::uuid, 'DJI Mini 2 Drone', 'Location: Chennai, Tamil Nadu. Compact drone with three batteries, charging hub and carry case. Great for coastal trips and wide landscape shots.', 'Electronics', 'good', 'rent', 2200, 'day', 'Available for 2-5 day rentals', 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=82'),
    (6,  '00000000-0000-4000-8000-000000000006'::uuid, 'Portable Projector with Screen', 'Location: Kolkata, West Bengal. Full-HD portable projector with 100-inch screen, HDMI cable and remote. Suitable for movie nights and small presentations.', 'Electronics', 'good', 'rent', 1100, 'day', 'Available most weekends', 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=82'),
    (7,  '00000000-0000-4000-8000-000000000007'::uuid, 'Electric Pressure Washer', 'Location: Jaipur, Rajasthan. 1500W pressure washer with adjustable nozzle and 5-metre hose. Useful for terraces, bikes and outdoor furniture.', 'Tools & DIY', 'good', 'rent', 800, 'day', 'Available with one day notice', 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=1200&q=82'),
    (8,  '00000000-0000-4000-8000-000000000008'::uuid, 'Mountain Bike for City Rides', 'Location: Ahmedabad, Gujarat. 21-speed hybrid mountain bike with front suspension, helmet and lock. Recently tuned and comfortable for city rides.', 'Outdoor', 'good', 'borrow', null, null, 'Free to borrow for up to 3 days', 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=82'),
    (9,  '00000000-0000-4000-8000-000000000009'::uuid, 'Festive Saree for One Occasion', 'Location: Kochi, Kerala. Handloom cotton-silk saree in deep green with gold border. Dry cleaned and ready for a wedding or festival.', 'Fashion', 'good', 'borrow', null, null, 'Free to borrow for 4-7 days', 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=82'),
    (10, '00000000-0000-4000-8000-000000000010'::uuid, 'Camping Cook Set', 'Location: Bengaluru, Karnataka. Stainless-steel kettle, two pots, frying pan and folding utensils for two. Lightweight and packed in a carry pouch.', 'Outdoor', 'good', 'borrow', null, null, 'Free to borrow for a weekend', 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=82'),
    (11, '00000000-0000-4000-8000-000000000011'::uuid, 'Classic Novels Reading Set', 'Location: Mumbai, Maharashtra. A curated set of five classic novels in good reading condition. Includes The Kite Runner, To Kill a Mockingbird and three more.', 'Books', 'good', 'borrow', null, null, 'Free to borrow for 14 days', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=82'),
    (12, '00000000-0000-4000-8000-000000000012'::uuid, 'Portable Sewing Machine', 'Location: Delhi, Delhi. Compact electric sewing machine with foot pedal, accessories and manual. Suitable for alterations and simple projects.', 'Tools & DIY', 'good', 'borrow', null, null, 'Free to borrow for up to 7 days', 'https://images.unsplash.com/photo-1598511796423-47c43980f44a?auto=format&fit=crop&w=1200&q=82'),
    (13, '00000000-0000-4000-8000-000000000013'::uuid, 'Board Game Collection', 'Location: Hyderabad, Telangana. A group of four family board games including Catan, Ticket to Ride, Carrom and Uno. Complete sets with all pieces.', 'Books', 'good', 'borrow', null, null, 'Free to borrow for 5-7 days', 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=1200&q=82'),
    (14, '00000000-0000-4000-8000-000000000014'::uuid, 'Refurbished JBL Portable Speaker', 'Location: Pune, Maharashtra. Compact Bluetooth speaker with strong bass, USB-C charging cable and original box. Battery lasts around 10 hours.', 'Electronics', 'good', 'buy', 4200, null, 'Ready for pickup', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=82'),
    (15, '00000000-0000-4000-8000-000000000015'::uuid, 'MacBook Air M1 256GB', 'Location: Chennai, Tamil Nadu. 2020 MacBook Air with M1 chip, 8GB RAM and 256GB SSD. Battery cycle count under 300 and a clean operating system.', 'Electronics', 'good', 'buy', 38500, null, 'Ready for pickup after verification', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=82'),
    (16, '00000000-0000-4000-8000-000000000016'::uuid, 'Wooden Study Desk', 'Location: Kolkata, West Bengal. Solid engineered-wood study desk with drawer and cable hole. 120cm wide, carefully maintained and easy to disassemble.', 'Home & living', 'good', 'buy', 5200, null, 'Pickup from Salt Lake', 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1200&q=82'),
    (17, '00000000-0000-4000-8000-000000000017'::uuid, 'Canon Pixma Wireless Printer', 'Location: Jaipur, Rajasthan. All-in-one wireless printer with scanner and copier. Includes one full ink set and USB cable.', 'Electronics', 'good', 'buy', 3100, null, 'Ready for pickup', 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=1200&q=82'),
    (18, '00000000-0000-4000-8000-000000000018'::uuid, 'Ergonomic Office Chair', 'Location: Ahmedabad, Gujarat. Mesh-back ergonomic chair with adjustable lumbar support and armrests. Used for one year and fully functional.', 'Home & living', 'good', 'buy', 6800, null, 'Pickup available this weekend', 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=1200&q=82'),
    (19, '00000000-0000-4000-8000-000000000019'::uuid, 'Sony WH-1000XM4 Headphones', 'Location: Kochi, Kerala. Wireless noise-cancelling headphones with case, cables and original packaging. Battery and ANC work perfectly.', 'Electronics', 'good', 'buy', 12500, null, 'Ready for pickup', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=82'),
    (20, '00000000-0000-4000-8000-000000000020'::uuid, 'Indigo Handblock Cotton Kurta', 'Location: Bengaluru, Karnataka. Handblock-printed cotton kurta in indigo, size M. Worn once and washed gently; a relaxed everyday piece.', 'Fashion', 'good', 'thrift', 950, null, 'Ships across India', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=82'),
    (21, '00000000-0000-4000-8000-000000000021'::uuid, 'Vintage Leather Journal', 'Location: Mumbai, Maharashtra. Hand-bound leather journal with 240 unlined pages. A few light marks on the cover, otherwise unused.', 'Books', 'good', 'thrift', 650, null, 'Ships across India', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1200&q=82'),
    (22, '00000000-0000-4000-8000-000000000022'::uuid, 'Brass Table Lamp', 'Location: Delhi, Delhi. Vintage brass table lamp with warm fabric shade. Minor patina adds character; wiring was checked this year.', 'Home & living', 'good', 'thrift', 1800, null, 'Pickup or courier', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=82'),
    (23, '00000000-0000-4000-8000-000000000023'::uuid, 'Pre-loved Hiking Backpack', 'Location: Hyderabad, Telangana. 55-litre trekking backpack with rain cover, hip belt and multiple compartments. Clean and structurally sound.', 'Outdoor', 'good', 'thrift', 2200, null, 'Pickup or courier', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=82'),
    (24, '00000000-0000-4000-8000-000000000024'::uuid, 'Second-hand Ceramic Tea Set', 'Location: Pune, Maharashtra. Six cups, teapot and sugar bowl in a hand-painted blue pattern. One cup has a tiny glaze mark but no cracks.', 'Home & living', 'fair', 'thrift', 1100, null, 'Pickup or courier', 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=82'),
    (25, '00000000-0000-4000-8000-000000000025'::uuid, 'Classic Hindi Paperbacks', 'Location: Chennai, Tamil Nadu. A bundle of eight Hindi fiction paperbacks in readable condition. Includes Premchand and contemporary authors.', 'Books', 'fair', 'thrift', 750, null, 'Ships across India', 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1200&q=82')
),
numbered as (
  select *, row_number() over (order by seq) as row_num from seed_data
),
owners as (
  select id, row_number() over (order by created_at, id) as owner_num, count(*) over () as owner_count
  from public.profiles
),
selected as (
  select n.*, o.id as owner_id
  from numbered n
  join owners o on o.owner_num = ((n.row_num - 1) % o.owner_count) + 1
)
insert into public.listings (
  id, owner_id, name, description, category, condition, mode, price, currency,
  price_unit, availability, image_url, is_available, status
)
select
  id, owner_id, name, description, category, condition, mode, price, 'INR',
  price_unit, availability, image_url, true, 'active'
from selected
on conflict (id) do update set
  owner_id = excluded.owner_id,
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  condition = excluded.condition,
  mode = excluded.mode,
  price = excluded.price,
  currency = excluded.currency,
  price_unit = excluded.price_unit,
  availability = excluded.availability,
  image_url = excluded.image_url,
  is_available = excluded.is_available,
  status = excluded.status,
  updated_at = now();

-- Add sample reviews only for existing completed transactions.
-- The reviewer is the buyer and the reviewee is the owner.
with valid_transactions as (
  select
    t.id as transaction_id,
    t.buyer_id,
    t.owner_id,
    row_number() over (order by t.created_at desc, t.id) as rn
  from public.transactions t
  join public.profiles buyer on buyer.id = t.buyer_id
  join public.profiles owner on owner.id = t.owner_id
  where t.status = 'completed'
    and t.buyer_id <> t.owner_id
),
review_data(seq, rating, comment) as (
  values
    (1, 5, 'Excellent experience. The item was exactly as described and the handover was smooth.'),
    (2, 4, 'Very reliable and friendly. The item arrived on time and was in good condition.'),
    (3, 5, 'A really thoughtful exchange. Everything was clean, well packed and easy to use.'),
    (4, 4, 'Good communication and a straightforward exchange. Would happily use this service again.'),
    (5, 5, 'The item was well cared for and the owner was very helpful with setup instructions.'),
    (6, 3, 'The exchange was completed as agreed. A few small wear marks were not mentioned beforehand.'),
    (7, 5, 'Fantastic experience from start to finish. Clear updates and a very punctual handover.'),
    (8, 4, 'Good value and a pleasant exchange. The item worked well and was returned in good condition.')
),
selected as (
  select
    v.transaction_id,
    v.buyer_id,
    v.owner_id,
    r.seq,
    r.rating,
    r.comment
  from valid_transactions v
  join review_data r on r.seq = v.rn
  where v.rn <= 8
)
insert into public.reviews (
  id, transaction_id, reviewer_id, reviewee_id, rating, comment
)
select
  (
    '00000000-0000-4000-8000-' ||
    lpad(to_hex(seq + 1000), 12, '0')
  )::uuid,
  transaction_id,
  buyer_id,
  owner_id,
  rating,
  comment
from selected
on conflict (transaction_id, reviewer_id) do update set
  reviewee_id = excluded.reviewee_id,
  rating = excluded.rating,
  comment = excluded.comment;

commit;
