-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153034
-- Name: phase3_nextgen_money_choices_young_learners


do $$
declare c uuid; m uuid;
begin
 insert into public.courses(school_id,slug,title,summary,description,min_age,max_age,estimated_hours,status,learning_objectives)
 values('e0e7247d-f8f7-4d57-8ee4-057142debc2b','money-choices-and-goals','Money, Choices & Goals','An age-appropriate introduction to earning, choosing, saving and sharing.','A gentle, practical course for younger learners. Children explore what money is used for, how people make choices, and how small saving habits support goals. An adult should support activities involving purchases or money.',5,8,1.5,'published',array['Recognize why people use money.','Compare needs and wants.','Practice saving, spending and sharing.','Set a small goal.'])
 on conflict(slug) do update set title=excluded.title,summary=excluded.summary,description=excluded.description,min_age=excluded.min_age,max_age=excluded.max_age,estimated_hours=excluded.estimated_hours,status='published',learning_objectives=excluded.learning_objectives returning id into c;
 insert into public.course_modules(course_id,title,summary,sort_order) select c,'What Money Does','Explore money, goods, services, needs, wants and everyday choices.',1 where not exists(select 1 from public.course_modules where course_id=c and sort_order=1);
 select id into m from public.course_modules where course_id=c and sort_order=1;
 insert into public.lessons(module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order)
 select m,x.title,x.body,x.activity,10,x.n from (values
 (1,'Money Helps People Make Exchanges','Money is something people use to pay for goods and services. A good is something you can touch, such as a book or a ball. A service is work someone does, such as a haircut or a repair. Money helps people agree on a price and make an exchange.','Name two goods and two services you have seen in your community. Talk with a trusted adult about how people pay for them.'),
 (2,'Needs and Wants','A need is important for health and safety, such as food, a safe home or clothing. A want is something you would enjoy but can usually wait for. People have limited money, so they decide what is most important first.','Sort five everyday items into needs and wants. Explain why one item might be a need for one person but a want for another.'),
 (3,'Choices Have Trade-Offs','When you choose one thing, you may have less money or time for something else. This is called a trade-off. Comparing choices helps you make decisions that support your goals.','Imagine you have ten dollars for a family activity. List two choices and explain which you would choose and why. Do not make a real purchase.')
 ) x(n,title,body,activity) where not exists(select 1 from public.lessons l where l.module_id=m and l.sort_order=x.n);
 insert into public.course_modules(course_id,title,summary,sort_order) select c,'Save, Share, Spend','Practice setting a simple goal and thinking about how resources can help others.',2 where not exists(select 1 from public.course_modules where course_id=c and sort_order=2);
 select id into m from public.course_modules where course_id=c and sort_order=2;
 insert into public.lessons(module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order)
 select m,x.title,x.body,x.activity,10,x.n from (values
 (1,'Saving for a Goal','Saving means keeping some money for later instead of using it now. A goal gives saving a purpose. A useful goal is clear and realistic. Break a larger goal into small steps and notice your progress.','Draw or write a goal. With an adult, decide on one small step that could move you toward it.'),
 (2,'Spend with a Plan','A spending plan helps you think before using money. Ask: Do I need this now? Is it safe and useful? Will it help or delay my goal? An adult can help compare prices and make safe choices.','Pretend you have a small amount to spend. Make a list, compare two prices and explain your choice.'),
 (3,'Sharing and Helping','People sometimes use resources to help others. Sharing can mean giving time, helping a neighbor or supporting a cause. A family can talk about safe and thoughtful ways to help.','Think of one helpful action that does not require money. Draw or describe how it could make a difference.')
 ) x(n,title,body,activity) where not exists(select 1 from public.lessons l where l.module_id=m and l.sort_order=x.n);
end $$;

