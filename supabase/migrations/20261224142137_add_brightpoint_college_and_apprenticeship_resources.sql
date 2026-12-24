with v(title,summary,description,category,employer,city,region,application_url,source_url,source_name,listing_kind,expires_at,featured,starts_on,ends_on,cost_note,credential,modality,eligibility) as (
 values
 ('Brightpoint Community College: Spring 2027 Classes & Program Finder',
  'Spring 2027 class sessions begin in December, January, February, March and April at Brightpoint campuses and online.',
  'Brightpoint lists 85+ majors across skilled trades, technology, health sciences, business, education and transfer pathways. Spring 2027 registration is open; class sessions start in December, January, February, March and April. The college advertises a free application, no SAT or ACT requirement, flexible class options and G3 funding for selected high-demand fields. Review the current class schedule for actual seats, course dates, costs and prerequisites.',
  'Community College Programs & Courses','Brightpoint Community College','Chester / Midlothian','Virginia',
  'https://www.brightpoint.edu/admissions/ads','https://www.brightpoint.edu/admissions/ads','Brightpoint Community College','college_course',now()+interval '120 days',true,null,null,
  'Application is free. Tuition, fees and financial aid depend on program and eligibility; confirm directly with the college.',
  'Associate degrees, certificates and career studies certificates','In person, online, Zoom and hybrid course formats; confirm each section',
  'Prospective students and returning learners; admissions, program and funding eligibility vary.'),
 ('Brightpoint Community College Apprenticeship Academy',
  'A one-year program preparing students for registered apprenticeships in six in-demand trade areas.',
  'Brightpoint describes a one-year Apprenticeship Academy that provides technical instruction in Basic Precision Machining, Electricity, Heating and Air Conditioning, Industrial Electricity, Industrial Maintenance and Welding. The academy prepares students to enter a registered apprenticeship; training hours may apply toward later apprenticeship requirements, but placement is not guaranteed. Graduates complete a Career Studies Certificate. Tuition may be covered by Virginia G3 for eligible learners. Contact the Academy Coordinator for current cohorts and entry requirements.',
  'Skilled Trades Apprenticeship Pathway','Brightpoint Community College','Chester','Virginia',
  'https://www.brightpoint.edu/training-workforce/training/','https://www.brightpoint.edu/training-workforce/training/','Brightpoint Community College','apprenticeship',now()+interval '120 days',true,null,null,
  'Tuition may be covered by Virginia G3 for eligible students. Confirm funding, fees, application window and eligibility with Brightpoint.',
  'Career Studies Certificate; possible credit toward a later registered apprenticeship as determined by the apprenticeship sponsor',
  'One-year technical instruction; program location and schedule confirmed by Brightpoint',
  'Prepares students to enter registered apprenticeships in listed trades. Contact Brightpoint to verify current entry requirements, cohort availability and G3 eligibility.'),
 ('Brightpoint Community College Information Sessions',
  'Virtual admissions information sessions listed for January 13, January 27, February 10 and February 27, 2027.',
  'Brightpoint lists upcoming virtual information sessions to explain college programs and the admissions process. The published page lists sessions on January 13, January 27, February 10 and February 27, 2027. Confirm the time, registration status and meeting link directly on the official event page.',
  'College Information Session','Brightpoint Community College','Online','Virginia',
  'https://www.brightpoint.edu/admissions/information-sessions/','https://www.brightpoint.edu/admissions/information-sessions/','Brightpoint Community College','program',now()+interval '75 days',false,'2027-01-13'::date,'2027-02-27'::date,
  'No session fee stated on the event page; confirm registration details.',
  'Admissions, program and enrollment information','Virtual',
  'Prospective students, families and adult learners; registration requirements vary.')
)
insert into public.opportunities
(title,summary,description,category,status,employer,location_type,city,region,country,min_age,application_url,source_url,source_name,listing_kind,last_verified_at,expires_at,featured,starts_on,ends_on,cost_note,credential,modality,eligibility)
select v.title,v.summary,v.description,v.category,'published',v.employer,'local',v.city,v.region,'United States',null,v.application_url,v.source_url,v.source_name,v.listing_kind,now(),v.expires_at,v.featured,v.starts_on,v.ends_on,v.cost_note,v.credential,v.modality,v.eligibility
from v
where not exists(select 1 from public.opportunities o where o.title=v.title and o.employer=v.employer and o.status='published');
