create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text unique,
  location text,
  bio text,
  avatar_url text,
  verified boolean not null default false,
  trust_score numeric(5, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_contacts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  phone text,
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  name text not null check (length(trim(name)) > 0),
  description text,
  category text,
  condition text,
  mode text not null check (mode in ('rent', 'borrow', 'buy', 'thrift')),
  price numeric(12, 2) check (price is null or price >= 0),
  currency text not null default 'USD' check (length(currency) = 3),
  price_unit text,
  availability text,
  image_url text,
  is_available boolean not null default true,
  status text not null default 'active' check (status in ('active', 'paused', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listing_options (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  value text,
  price_adjustment numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete restrict,
  requester_id uuid not null references public.profiles(id) on delete restrict,
  owner_id uuid not null references public.profiles(id) on delete restrict,
  item_name text not null,
  type text not null check (type in ('rent', 'borrow', 'buy', 'thrift')),
  message text,
  start_date date,
  end_date date,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (requester_id <> owner_id),
  check (start_date is null or end_date is null or end_date >= start_date)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.requests(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  renter_id uuid not null references public.profiles(id) on delete restrict,
  owner_id uuid not null references public.profiles(id) on delete restrict,
  item_name text not null,
  type text not null check (type in ('rent', 'borrow', 'buy', 'thrift')),
  start_date date,
  end_date date,
  amount numeric(12, 2) check (amount is null or amount >= 0),
  currency text not null default 'USD' check (length(currency) = 3),
  status text not null default 'confirmed' check (status in ('confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (renter_id <> owner_id),
  check (start_date is null or end_date is null or end_date >= start_date)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete restrict,
  listing_id uuid references public.listings(id) on delete set null,
  buyer_id uuid not null references public.profiles(id) on delete restrict,
  owner_id uuid not null references public.profiles(id) on delete restrict,
  item_name text not null,
  type text not null check (type in ('rent', 'borrow', 'buy', 'thrift')),
  amount numeric(12, 2) check (amount is null or amount >= 0),
  currency text not null default 'USD' check (length(currency) = 3),
  status text not null default 'completed' check (status = 'completed'),
  created_at timestamptz not null default now(),
  check (buyer_id <> owner_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete restrict,
  reviewer_id uuid not null references public.profiles(id) on delete restrict,
  reviewee_id uuid not null references public.profiles(id) on delete restrict,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  check (reviewer_id <> reviewee_id),
  unique (transaction_id, reviewer_id)
);

create table if not exists public.saved_items (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists listings_marketplace_idx
  on public.listings (mode, category, condition, created_at desc)
  where status = 'active' and is_available = true;
create index if not exists listings_owner_idx on public.listings (owner_id, created_at desc);
create index if not exists requests_requester_idx on public.requests (requester_id, created_at desc);
create index if not exists requests_owner_idx on public.requests (owner_id, created_at desc);
create index if not exists bookings_renter_idx on public.bookings (renter_id, created_at desc);
create index if not exists bookings_owner_idx on public.bookings (owner_id, created_at desc);
create index if not exists transactions_buyer_idx on public.transactions (buyer_id, created_at desc);
create index if not exists transactions_owner_idx on public.transactions (owner_id, created_at desc);
create index if not exists reviews_reviewee_idx on public.reviews (reviewee_id, created_at desc);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

insert into public.profiles (id, full_name)
select
  id,
  coalesce(nullif(trim(raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(email, ''), '@', 1), '')
from auth.users
on conflict (id) do nothing;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists profile_contacts_set_updated_at on public.profile_contacts;
create trigger profile_contacts_set_updated_at before update on public.profile_contacts
  for each row execute function public.set_updated_at();
drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at before update on public.listings
  for each row execute function public.set_updated_at();
drop trigger if exists requests_set_updated_at on public.requests;
create trigger requests_set_updated_at before update on public.requests
  for each row execute function public.set_updated_at();
drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at before update on public.bookings
  for each row execute function public.set_updated_at();

create or replace function public.prepare_listing_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing_row public.listings%rowtype;
begin
  select * into listing_row
  from public.listings
  where id = new.listing_id and status = 'active' and is_available = true;

  if not found then
    raise exception 'This listing is not available for requests.';
  end if;
  if listing_row.owner_id = new.requester_id then
    raise exception 'You cannot request your own listing.';
  end if;

  new.owner_id := listing_row.owner_id;
  new.item_name := listing_row.name;
  new.type := listing_row.mode;
  return new;
end;
$$;

drop trigger if exists requests_prepare_insert on public.requests;
create trigger requests_prepare_insert before insert on public.requests
  for each row execute function public.prepare_listing_request();

create or replace function public.guard_request_status_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.listing_id <> old.listing_id
    or new.requester_id <> old.requester_id
    or new.owner_id <> old.owner_id
    or new.item_name <> old.item_name
    or new.type <> old.type
    or new.message is distinct from old.message
    or new.start_date is distinct from old.start_date
    or new.end_date is distinct from old.end_date then
    raise exception 'Request details cannot be changed after submission.';
  end if;

  if auth.uid() is not null then
    if auth.uid() = old.requester_id then
      if old.status <> 'pending' or new.status <> 'cancelled' then
        raise exception 'Requesters may only cancel pending requests.';
      end if;
    elsif auth.uid() = old.owner_id then
      if old.status <> 'pending' or new.status not in ('accepted', 'declined') then
        raise exception 'Listing owners may only accept or decline pending requests.';
      end if;
    else
      raise exception 'You cannot change this request.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists requests_guard_status_change on public.requests;
create trigger requests_guard_status_change before update on public.requests
  for each row execute function public.guard_request_status_change();

create or replace function public.create_booking_for_accepted_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing_row public.listings%rowtype;
begin
  if new.status = 'accepted' and old.status is distinct from new.status then
    select * into listing_row from public.listings where id = new.listing_id;
    insert into public.bookings (
      request_id, listing_id, renter_id, owner_id, item_name, type,
      start_date, end_date, amount, currency
    )
    values (
      new.id, new.listing_id, new.requester_id, new.owner_id, new.item_name, new.type,
      new.start_date, new.end_date, listing_row.price, listing_row.currency
    )
    on conflict (request_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists requests_create_booking_after_accept on public.requests;
create trigger requests_create_booking_after_accept after update on public.requests
  for each row execute function public.create_booking_for_accepted_request();

create or replace function public.notify_request_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (user_id, message)
    values (new.owner_id, 'Someone requested your listing: ' || new.item_name);
  elsif new.status is distinct from old.status then
    insert into public.notifications (user_id, message)
    values (
      new.requester_id,
      'Your request for ' || new.item_name || ' was ' || new.status || '.'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists requests_notify_after_insert on public.requests;
create trigger requests_notify_after_insert after insert on public.requests
  for each row execute function public.notify_request_activity();
drop trigger if exists requests_notify_after_status on public.requests;
create trigger requests_notify_after_status after update on public.requests
  for each row execute function public.notify_request_activity();

create or replace function public.guard_booking_status_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.request_id <> old.request_id
    or new.listing_id <> old.listing_id
    or new.renter_id <> old.renter_id
    or new.owner_id <> old.owner_id
    or new.item_name <> old.item_name
    or new.type <> old.type
    or new.start_date is distinct from old.start_date
    or new.end_date is distinct from old.end_date
    or new.amount is distinct from old.amount
    or new.currency <> old.currency then
    raise exception 'Booking details cannot be changed after confirmation.';
  end if;

  if auth.uid() is not null then
    if auth.uid() = old.owner_id then
      if old.status <> 'confirmed' or new.status not in ('completed', 'cancelled') then
        raise exception 'Listing owners may only complete or cancel confirmed bookings.';
      end if;
    elsif auth.uid() = old.renter_id then
      if old.status <> 'confirmed' or new.status <> 'cancelled' then
        raise exception 'Renters may only cancel confirmed bookings.';
      end if;
    else
      raise exception 'You cannot change this booking.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_guard_status_change on public.bookings;
create trigger bookings_guard_status_change before update on public.bookings
  for each row execute function public.guard_booking_status_change();

create or replace function public.record_completed_booking()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'completed' and old.status is distinct from new.status then
    insert into public.transactions (
      booking_id, listing_id, buyer_id, owner_id, item_name, type, amount, currency
    )
    values (
      new.id, new.listing_id, new.renter_id, new.owner_id, new.item_name, new.type, new.amount, new.currency
    )
    on conflict (booking_id) do nothing;

    insert into public.notifications (user_id, message)
    values (new.renter_id, 'Your exchange for ' || new.item_name || ' has been marked complete.');
  elsif new.status = 'cancelled' and old.status is distinct from new.status then
    insert into public.notifications (user_id, message)
    values (
      case when auth.uid() = new.owner_id then new.renter_id else new.owner_id end,
      'The booking for ' || new.item_name || ' was cancelled.'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_record_completion on public.bookings;
create trigger bookings_record_completion after update on public.bookings
  for each row execute function public.record_completed_booking();

alter table public.profiles enable row level security;
alter table public.profile_contacts enable row level security;
alter table public.listings enable row level security;
alter table public.listing_options enable row level security;
alter table public.requests enable row level security;
alter table public.bookings enable row level security;
alter table public.transactions enable row level security;
alter table public.reviews enable row level security;
alter table public.saved_items enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Authenticated users can read public profiles" on public.profiles;
create policy "Authenticated users can read public profiles"
  on public.profiles for select to authenticated using (true);
drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their profile"
  on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Users can read their private contact" on public.profile_contacts;
create policy "Users can read their private contact"
  on public.profile_contacts for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users can create their private contact" on public.profile_contacts;
create policy "Users can create their private contact"
  on public.profile_contacts for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Users can update their private contact" on public.profile_contacts;
create policy "Users can update their private contact"
  on public.profile_contacts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can read available listings and their own" on public.listings;
create policy "Users can read available listings and their own"
  on public.listings for select to authenticated
  using ((status = 'active' and is_available = true) or owner_id = auth.uid());
drop policy if exists "Users can create their own listings" on public.listings;
create policy "Users can create their own listings"
  on public.listings for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "Owners can update their listings" on public.listings;
create policy "Owners can update their listings"
  on public.listings for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "Owners can delete their listings" on public.listings;
create policy "Owners can delete their listings"
  on public.listings for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "Users can read options of visible listings" on public.listing_options;
create policy "Users can read options of visible listings"
  on public.listing_options for select to authenticated
  using (exists (
    select 1 from public.listings l
    where l.id = listing_id
      and ((l.status = 'active' and l.is_available = true) or l.owner_id = auth.uid())
  ));
drop policy if exists "Owners can create listing options" on public.listing_options;
create policy "Owners can create listing options"
  on public.listing_options for insert to authenticated
  with check (exists (select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid()));
drop policy if exists "Owners can update listing options" on public.listing_options;
create policy "Owners can update listing options"
  on public.listing_options for update to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid()))
  with check (exists (select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid()));
drop policy if exists "Owners can delete listing options" on public.listing_options;
create policy "Owners can delete listing options"
  on public.listing_options for delete to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid()));

drop policy if exists "Request participants can read requests" on public.requests;
create policy "Request participants can read requests"
  on public.requests for select to authenticated
  using (requester_id = auth.uid() or owner_id = auth.uid());
drop policy if exists "Users can request another owner's listing" on public.requests;
create policy "Users can request another owner's listing"
  on public.requests for insert to authenticated
  with check (requester_id = auth.uid() and status = 'pending');
drop policy if exists "Request participants can update status" on public.requests;
create policy "Request participants can update status"
  on public.requests for update to authenticated
  using (requester_id = auth.uid() or owner_id = auth.uid())
  with check (requester_id = auth.uid() or owner_id = auth.uid());

drop policy if exists "Booking participants can read bookings" on public.bookings;
create policy "Booking participants can read bookings"
  on public.bookings for select to authenticated
  using (renter_id = auth.uid() or owner_id = auth.uid());
drop policy if exists "Booking participants can update booking status" on public.bookings;
create policy "Booking participants can update booking status"
  on public.bookings for update to authenticated
  using (renter_id = auth.uid() or owner_id = auth.uid())
  with check (renter_id = auth.uid() or owner_id = auth.uid());

drop policy if exists "Transaction participants can read transactions" on public.transactions;
create policy "Transaction participants can read transactions"
  on public.transactions for select to authenticated
  using (buyer_id = auth.uid() or owner_id = auth.uid());

drop policy if exists "Authenticated users can read reviews" on public.reviews;
create policy "Authenticated users can read reviews"
  on public.reviews for select to authenticated using (true);
drop policy if exists "Participants can review a completed exchange" on public.reviews;
create policy "Participants can review a completed exchange"
  on public.reviews for insert to authenticated
  with check (
    reviewer_id = auth.uid()
    and exists (
      select 1 from public.transactions t
      where t.id = transaction_id
        and t.status = 'completed'
        and (
          (t.buyer_id = auth.uid() and t.owner_id = reviewee_id)
          or (t.owner_id = auth.uid() and t.buyer_id = reviewee_id)
        )
    )
  );
drop policy if exists "Review authors can delete their reviews" on public.reviews;
create policy "Review authors can delete their reviews"
  on public.reviews for delete to authenticated using (reviewer_id = auth.uid());

drop policy if exists "Users can read their saved listings" on public.saved_items;
create policy "Users can read their saved listings"
  on public.saved_items for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users can save listings" on public.saved_items;
create policy "Users can save listings"
  on public.saved_items for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Users can unsave listings" on public.saved_items;
create policy "Users can unsave listings"
  on public.saved_items for delete to authenticated using (user_id = auth.uid());

drop policy if exists "Users can read their notifications" on public.notifications;
create policy "Users can read their notifications"
  on public.notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users can update their notifications" on public.notifications;
create policy "Users can update their notifications"
  on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.profiles, public.profile_contacts, public.listings, public.listing_options,
  public.requests, public.bookings, public.transactions, public.reviews,
  public.saved_items, public.notifications from anon, authenticated;

grant select on public.profiles to authenticated;
revoke insert, update on public.profiles from authenticated;
grant update (full_name, username, location, bio, avatar_url) on public.profiles to authenticated;
grant select, insert, update on public.profile_contacts to authenticated;
grant select, insert, update, delete on public.listings to authenticated;
grant select, insert, update, delete on public.listing_options to authenticated;
grant select, insert on public.requests to authenticated;
revoke update on public.requests from authenticated;
grant update (status) on public.requests to authenticated;
grant select on public.bookings to authenticated;
revoke insert, update, delete on public.bookings from authenticated;
grant update (status) on public.bookings to authenticated;
grant select on public.transactions to authenticated;
revoke insert, update, delete on public.transactions from authenticated;
grant select, insert, delete on public.reviews to authenticated;
grant select, insert, delete on public.saved_items to authenticated;
grant select on public.notifications to authenticated;
revoke insert, update, delete on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;
