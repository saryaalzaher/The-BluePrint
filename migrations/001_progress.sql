create table if not exists day_progress (
  owner text not null,
  iso text not null,
  done boolean not null default false,
  checks jsonb not null default '{}'::jsonb,
  log jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (owner, iso)
);

create table if not exists viewer_prefs (
  owner text primary key,
  unit text not null default 'km',
  updated_at timestamptz not null default now()
);
