alter table evenements add column if not exists heure_debut time;
alter table evenements add column if not exists heure_fin time;
alter table evenements add column if not exists participants_max int;
alter table evenements add column if not exists theme text;
alter table evenements add column if not exists banniere_url text;

create table if not exists comptes_responsables (
  id serial primary key,
  nom text not null,
  email text not null unique,
  mot_de_passe_hash text not null,
  communaute_id int not null references communautes(id),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'approuve', 'refuse')),
  cree_le timestamptz not null default now(),
  traite_le timestamptz
);
