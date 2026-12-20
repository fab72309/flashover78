-- Rename the technical engagement qualification to its final internal code.
alter table public.profiles
  drop constraint if exists profiles_trainer_levels_check;
alter table public.events
  drop constraint if exists events_formateur_assignments_check;
alter table public.main_courantes
  drop constraint if exists main_courantes_formateur_assignments_check;
alter table public.medical_follow_ups
  drop constraint if exists medical_follow_ups_trainer_level_check,
  drop constraint if exists medical_follow_ups_role_formateur_check;

update public.profiles
set trainer_levels = array(
  select level
  from (
    select case when level = 'FOR TECH ENG' then 'MTE' else level end as level,
      min(position) as position
    from unnest(trainer_levels) with ordinality as values(level, position)
    group by case when level = 'FOR TECH ENG' then 'MTE' else level end
  ) as normalized
  order by position
);

update public.events
set formateur_levels = array(
  select case when level = 'FOR TECH ENG' then 'MTE' else level end
  from unnest(formateur_levels) with ordinality as values(level, position)
  order by position
)
where 'FOR TECH ENG' = any(formateur_levels);

update public.main_courantes
set formateur_roles = array(
  select case when level = 'FOR TECH ENG' then 'MTE' else level end
  from unnest(formateur_roles) with ordinality as values(level, position)
  order by position
)
where 'FOR TECH ENG' = any(formateur_roles);

update public.medical_follow_ups
set trainer_level = 'MTE'
where trainer_level = 'FOR TECH ENG';

update public.medical_follow_ups
set role_formateur = 'MTE'
where role_formateur = 'FOR TECH ENG';

alter table public.profiles
  add constraint profiles_trainer_levels_check
  check (
    trainer_levels <@ array['RSFR', 'FOR INC', 'FOR BAT', 'MTE']::text[]
    and cardinality(trainer_levels) <= 4
  );

alter table public.events
  add constraint events_formateur_assignments_check
  check (
    cardinality(formateur_ids) = cardinality(formateur_levels)
    and formateur_levels <@ array['RSFR', 'FOR INC', 'FOR BAT', 'MTE']::text[]
  );

alter table public.main_courantes
  add constraint main_courantes_formateur_assignments_check
  check (
    cardinality(formateurs) = cardinality(formateur_roles)
    and formateur_roles <@ array['', 'RSFR', 'FOR INC', 'FOR BAT', 'MTE']::text[]
  );

alter table public.medical_follow_ups
  add constraint medical_follow_ups_trainer_level_check
    check (trainer_level in ('RSFR', 'FOR INC', 'FOR BAT', 'MTE')),
  add constraint medical_follow_ups_role_formateur_check
    check (role_formateur in ('RSFR', 'FOR INC', 'FOR BAT', 'MTE'));
