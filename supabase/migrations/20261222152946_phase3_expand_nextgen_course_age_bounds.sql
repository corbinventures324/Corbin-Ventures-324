-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222152946
-- Name: phase3_expand_nextgen_course_age_bounds


alter table public.courses drop constraint if exists courses_check;
alter table public.courses drop constraint if exists courses_min_age_check;
alter table public.courses
 add constraint courses_min_age_check check (min_age between 5 and 120),
 add constraint courses_check check (max_age>=min_age and max_age<=120);

