-- StackIQ schema

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan text default 'free' not null,
  created_at timestamptz default now() not null
);

create table if not exists tools (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade not null,
  name text not null,
  category text,
  url text,
  cost_monthly numeric(12,2),
  billing_cycle text default 'monthly' not null,
  renewal_date date,
  owner_email text,
  status text default 'active' not null,
  notes text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- RLS
alter table organizations enable row level security;
alter table tools enable row level security;

create policy "owner can manage org"
  on organizations for all
  using (owner_id = auth.uid());

create policy "org members can manage tools"
  on tools for all
  using (
    org_id in (
      select id from organizations where owner_id = auth.uid()
    )
  );

-- Indexes
create index if not exists tools_org_id_idx on tools(org_id);
create index if not exists tools_renewal_date_idx on tools(renewal_date);
create index if not exists tools_status_idx on tools(status);
