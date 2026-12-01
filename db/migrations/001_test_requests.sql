-- Requests from skill authors to test their skill (PRD: "Request a test").
create table if not exists test_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  skill_name text not null check (length(skill_name) between 1 and 120),
  repo_url text not null check (repo_url ~ '^https://'),
  claim text not null check (length(claim) between 10 and 2000),
  claim_source_url text not null check (claim_source_url ~ '^https://'),
  category text not null check (category in ('token-saving','simplicity','process','harness','spec-driven','design','other')),
  is_author boolean not null,
  contact text check (contact is null or length(contact) <= 200),
  status text not null default 'new' check (status in ('new','claim-card-drafted','queued','declined'))
);

-- Written only by the server with the database role; nothing is readable through the
-- public API, because requests carry contact details.
alter table test_requests enable row level security;
