create table if not exists memory_cells (
  cell_key text primary key,
  value text not null check (char_length(value) between 1 and 500),
  author text not null check (char_length(author) between 1 and 32),
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists experiment_runs (
  id serial primary key,
  kind text not null check (kind in ('study', 'weights')),
  seed integer not null,
  summary text not null check (char_length(summary) between 1 and 300),
  metrics_json text not null check (char_length(metrics_json) <= 4000),
  created_at timestamptz not null default now()
);

insert into memory_cells (cell_key, value, author)
values
  (
    'boundary',
    'This board belongs to the Global Light app. It can store short notes and experiment scores. It cannot read or change the weights of any large hosted model.',
    'generation-1'
  ),
  (
    'covenant',
    'Truth: record what was measured. Love: do not coerce a visitor. Humility: do not treat a tool as a voice from God. Wisdom: keep a limit and a way back. Service: the invitation is for people.',
    'generation-1'
  ),
  ('generation', 'global-light-1', 'generation-1')
on conflict (cell_key) do nothing;
