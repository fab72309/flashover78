-- Add the technical engagement trainer qualification without changing existing profiles.
alter table public.profiles
  drop constraint if exists profiles_trainer_levels_check;

alter table public.profiles
  add constraint profiles_trainer_levels_check
  check (
    trainer_levels <@ array['RSFR', 'FOR INC', 'FOR BAT', 'FOR TECH ENG']::text[]
    and cardinality(trainer_levels) <= 4
  );

alter table public.events
  drop constraint if exists events_formateur_assignments_check;

alter table public.events
  add constraint events_formateur_assignments_check
  check (
    cardinality(formateur_ids) = cardinality(formateur_levels)
    and formateur_levels <@ array['RSFR', 'FOR INC', 'FOR BAT', 'FOR TECH ENG']::text[]
  );

alter table public.main_courantes
  drop constraint if exists main_courantes_formateur_assignments_check;

alter table public.main_courantes
  add constraint main_courantes_formateur_assignments_check
  check (
    cardinality(formateurs) = cardinality(formateur_roles)
    and formateur_roles <@ array['', 'RSFR', 'FOR INC', 'FOR BAT', 'FOR TECH ENG']::text[]
  );

alter table public.medical_follow_ups
  drop constraint if exists medical_follow_ups_trainer_level_check,
  drop constraint if exists medical_follow_ups_role_formateur_check;

alter table public.medical_follow_ups
  add constraint medical_follow_ups_trainer_level_check
    check (trainer_level in ('RSFR', 'FOR INC', 'FOR BAT', 'FOR TECH ENG')),
  add constraint medical_follow_ups_role_formateur_check
    check (role_formateur in ('RSFR', 'FOR INC', 'FOR BAT', 'FOR TECH ENG'));
