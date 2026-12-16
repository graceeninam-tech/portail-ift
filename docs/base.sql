create table communautes (id serial primary key, nom text not null, domaine text, referent_nom text, referent_email text, consentement boolean not null default false, cree_le timestamptz default now());
create table evenements (id serial primary key, communaute_id int references communautes(id), titre text not null, date_evenement date not null, participants int default 0 check (participants >= 0), compte_rendu text, heure_debut time, heure_fin time, participants_max int check (participants_max is null or participants_max > 0), theme text, banniere_url text);
create unique index if not exists evenements_atelier_notion_unique on evenements ((lower(btrim(titre)))) where lower(btrim(titre)) = 'atelier notion';
create table conventions (id serial primary key, communaute_id int references communautes(id), objet text not null, date_signature date not null, date_echeance date not null);
create table journal (id serial primary key, utilisateur text not null, action text not null, date_action timestamptz default now());
create table comptes_responsables (
  id serial primary key,
  nom text not null,
  email text not null unique,
  mot_de_passe_hash text not null,
  communaute_id int not null references communautes(id),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'approuve', 'refuse')),
  cree_le timestamptz not null default now(),
  traite_le timestamptz
);
