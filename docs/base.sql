create table communautes (id serial primary key, nom text not null, domaine text, referent_nom text, referent_email text, consentement boolean not null default false, cree_le timestamptz default now());
create table evenements (id serial primary key, communaute_id int references communautes(id), titre text not null, date_evenement date not null, participants int default 0 check (participants >= 0), compte_rendu text);
create unique index if not exists evenements_atelier_notion_unique on evenements ((lower(btrim(titre)))) where lower(btrim(titre)) = 'atelier notion';
create table conventions (id serial primary key, communaute_id int references communautes(id), objet text not null, date_signature date not null, date_echeance date not null);
create table journal (id serial primary key, utilisateur text not null, action text not null, date_action timestamptz default now());
