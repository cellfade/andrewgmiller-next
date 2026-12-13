create table if not exists portfolio_contact_limits (
  bucket text not null,
  window_start timestamptz not null,
  attempts smallint not null check (attempts > 0),
  primary key (bucket, window_start)
);

create index if not exists portfolio_contact_limits_window_idx
  on portfolio_contact_limits (window_start);
