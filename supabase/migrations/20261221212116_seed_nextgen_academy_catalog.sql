-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261221212116
-- Name: seed_nextgen_academy_catalog


insert into public.academy_schools (slug,name,description,sort_order,is_published) values
('business-entrepreneurship','Business & Entrepreneurship','Develop business knowledge, entrepreneurial thinking and practical enterprise skills.',1,true),
('accounting-financial-literacy','Accounting & Financial Literacy','Build financial capability through money skills, accounting fundamentals and responsible financial decision-making.',2,true),
('college-career-preparation','College & Career Preparation','Prepare learners for higher education, training, internships and professional careers.',3,true),
('leadership-management','Leadership & Management','Develop communication, teamwork, decision-making and responsible leadership.',4,true),
('technology-innovation','Technology & Innovation','Build digital fluency, technical skills and innovation capabilities.',5,true),
('history-heritage-legacy','History, Heritage & Legacy','Explore African American history, Black enterprise and family legacy.',6,true),
('personal-development','Personal Development','Strengthen confidence, discipline, critical thinking and personal responsibility.',7,true)
on conflict (slug) do update set name=excluded.name,description=excluded.description,sort_order=excluded.sort_order,is_published=true;

insert into public.courses (school_id,slug,title,summary,min_age,max_age,status,learning_objectives)
select s.id,v.slug,v.title,v.summary,v.min_age,v.max_age,'published',v.objectives
from (values
('accounting-financial-literacy','understanding-money','Understanding Money','Learn what money is, how people earn it, and how to make thoughtful spending and saving decisions.',6,12,array['Explain what money is used for','Identify ways people earn money','Distinguish needs from wants','Describe why saving matters']::text[]),
('accounting-financial-literacy','saving-and-budgeting','Saving and Budgeting','Practice setting savings goals, planning spending and making a simple budget.',9,15,array['Create a simple spending plan','Set a measurable savings goal','Compare needs and wants','Explain trade-offs in spending']::text[]),
('business-entrepreneurship','introduction-to-entrepreneurship','Introduction to Entrepreneurship','Discover how entrepreneurs identify needs, create value and develop business ideas.',9,15,array['Describe what an entrepreneur does','Identify a customer need','Explain value and basic costs','Present a simple business idea']::text[]),
('business-entrepreneurship','building-your-first-business','Building Your First Business','Develop a basic business concept, customer profile, pricing approach and operating plan.',13,18,array['Describe a target customer','Outline a product or service','Estimate startup costs','Present a basic business plan']::text[]),
('college-career-preparation','college-planning-fundamentals','College Planning Fundamentals','Explore higher education options, admissions expectations and personal academic planning.',13,18,array['Compare education pathways','Build an initial college list','Identify admissions requirements','Create an application timeline']::text[]),
('college-career-preparation','scholarship-and-financial-aid-preparation','Scholarship and Financial Aid Preparation','Understand scholarship research, financial aid terminology and application preparation.',16,24,array['Identify credible scholarship sources','Explain basic financial aid terms','Organize application materials','Track deadlines and requirements']::text[]),
('accounting-financial-literacy','accounting-fundamentals','Accounting Fundamentals','Learn the purpose of accounting records and the foundations of transactions and financial statements.',16,24,array['Explain the accounting equation','Classify common accounts','Describe debits and credits','Read basic financial statements']::text[]),
('accounting-financial-literacy','understanding-credit','Understanding Credit','Understand credit reports, scores, borrowing costs and responsible debt management.',16,24,array['Explain how credit works','Identify factors that influence credit history','Compare borrowing costs','Recognize common credit risks']::text[]),
('business-entrepreneurship','business-planning-and-strategy','Business Planning and Strategy','Connect customer needs, operations, financial assumptions and business goals in a practical plan.',16,24,array['Define a customer and value proposition','Outline operations and marketing','Build basic financial assumptions','Present a business strategy']::text[]),
('leadership-management','leadership-and-professional-development','Leadership and Professional Development','Build communication, collaboration, decision-making and workplace readiness.',13,24,array['Practice professional communication','Use structured decision-making','Work effectively in a team','Set a personal development goal']::text[]),
('history-heritage-legacy','black-business-and-economic-history','Black Business and Economic History','Study documented examples of African American enterprise, institutions and economic development.',13,24,array['Describe key periods in Black business history','Evaluate primary and secondary sources','Explain the role of institutions','Connect historical learning to modern enterprise']::text[]),
('personal-development','generational-wealth-fundamentals','Generational Wealth Fundamentals','Explore the concepts of assets, liabilities, financial capability, ownership and legacy planning.',16,24,array['Distinguish assets from liabilities','Explain long-term financial habits','Describe ownership and stewardship','Develop a personal learning plan']::text[])
) as v(school_slug,slug,title,summary,min_age,max_age,objectives)
join public.academy_schools s on s.slug=v.school_slug
on conflict (slug) do update set title=excluded.title,summary=excluded.summary,min_age=excluded.min_age,max_age=excluded.max_age,status='published',learning_objectives=excluded.learning_objectives;

