create table if not exists portfolio_entries (
  id uuid primary key,
  section text not null check (section in ('projects', 'resources', 'engineering', 'posts', 'pages')),
  slug text not null check (char_length(slug) <= 80 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  revision integer not null check (revision >= 1),
  draft jsonb not null,
  published jsonb,
  updated_at timestamptz not null,
  published_at timestamptz,
  unique (section, slug),
  check ((published is null) = (published_at is null))
);

create index if not exists portfolio_entries_published_idx
  on portfolio_entries (section, published_at desc)
  where published is not null;
