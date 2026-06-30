create table books (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  author text not null,
  rating integer not null check (rating between 1 and 5),
  cover_url text,
  created_at timestamptz default now()
);

-- enable RLS with a permissive policy (hackathon: no auth yet, anon access allowed)
alter table books enable row level security;

create policy "Allow anonymous full access to books"
  on books
  for all
  to anon
  using (true)
  with check (true);
