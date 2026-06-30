-- Drop any partial policy and recreate cleanly, targeting both anon + authenticated
drop policy if exists "Allow anonymous full access to books" on books;

create policy "Allow public full access to books"
  on books
  for all
  to public
  using (true)
  with check (true);
