alter table evenements
  add column if not exists a_la_une boolean not null default false;

create table if not exists demandes_communautes (
  id serial primary key,
  type text not null check (type in ('responsable', 'evenement')),
  nom_communaute text not null,
  nom_demandeur text not null,
  email_demandeur text,
  mot_de_passe_hash text,
  titre_evenement text,
  date_evenement date,
  heure_debut time,
  heure_fin time,
  participants_max int,
  theme text,
  banniere_url text,
  a_la_une boolean not null default false,
  statut text not null default 'en_attente'
    check (statut in ('en_attente', 'approuve', 'refuse')),
  cree_le timestamptz not null default now(),
  traite_le timestamptz,
  check (
    (
      type = 'responsable'
      and email_demandeur is not null
      and mot_de_passe_hash is not null
      and titre_evenement is null
      and date_evenement is null
    )
    or (
      type = 'evenement'
      and titre_evenement is not null
      and date_evenement is not null
      and heure_debut is not null
      and heure_fin is not null
      and heure_fin > heure_debut
      and participants_max is not null
      and participants_max > 0
      and theme is not null
      and mot_de_passe_hash is null
    )
  )
);

create unique index if not exists demandes_communautes_responsable_email_en_attente_unique
  on demandes_communautes (lower(email_demandeur))
  where type = 'responsable' and statut = 'en_attente';

create index if not exists demandes_communautes_en_attente_idx
  on demandes_communautes (cree_le)
  where statut = 'en_attente';
