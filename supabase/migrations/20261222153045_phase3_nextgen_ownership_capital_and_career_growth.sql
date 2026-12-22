-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153045
-- Name: phase3_nextgen_ownership_capital_and_career_growth


do $$
declare c uuid; m uuid;
begin
 insert into public.courses(school_id,slug,title,summary,description,min_age,max_age,estimated_hours,status,learning_objectives)
 values('4e84455b-2ee3-4201-bcd6-b717c7fdae7a','ownership-capital-and-career-growth','Ownership, Capital & Career Growth','Connect professional skills to financial stability, entrepreneurship and responsible ownership.','A practical course for emerging adults. Learners map financial foundations, evaluate career and business opportunities, understand revenue and profit, and explore capital allocation and risk.',23,30,4,'published',array['Create a financial snapshot using reliable records.','Compare career and business ownership pathways.','Distinguish revenue, profit and cash flow.','Evaluate capital allocation and risk.','Build a 12-month professional development plan.'])
 on conflict(slug) do update set title=excluded.title,summary=excluded.summary,description=excluded.description,min_age=excluded.min_age,max_age=excluded.max_age,estimated_hours=excluded.estimated_hours,status='published',learning_objectives=excluded.learning_objectives returning id into c;
 insert into public.course_modules(course_id,title,summary,sort_order) select c,'Build Your Financial Foundation','Map cash flow, debt, reserves and professional development.',1 where not exists(select 1 from public.course_modules where course_id=c and sort_order=1);
 select id into m from public.course_modules where course_id=c and sort_order=1;
 insert into public.lessons(module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order)
 select m,x.title,x.body,x.activity,35,x.n from (values
 (1,'Create a Clear Financial Snapshot','A useful financial snapshot separates income, recurring expenses, debt obligations, cash reserves and assets. Use current statements and reliable records rather than estimates presented as facts. Do not confuse business sales with personal net worth. Record the date and source for each figure.','Build a private one-page snapshot. Mark each number verified, estimated or unknown and note the source date. Do not upload account identifiers.'),
 (2,'Cash Flow, Reserves and Debt','Cash flow is the timing of money entering and leaving an account or business. A positive monthly cash flow does not automatically mean long-term security. Review debt by balance, interest rate, payment, maturity and purpose. An emergency reserve can help absorb unexpected expenses.','Create a 90-day cash-flow view. Identify one expense to review, one reserve goal and one debt question to research before acting.'),
 (3,'Career Capital and Earning Power','Career capital includes skills, credibility, relationships and experience that improve your ability to create value. Compare opportunities by compensation, learning, benefits, stability, time and long-term potential.','Write a 12-month skill plan with one capability to strengthen, one project to complete and one trusted person to ask for feedback.')
 ) x(n,title,body,activity) where not exists(select 1 from public.lessons l where l.module_id=m and l.sort_order=x.n);
 insert into public.course_modules(course_id,title,summary,sort_order) select c,'From Skills to Ownership','Understand business economics, capital decisions and responsible risk.',2 where not exists(select 1 from public.course_modules where course_id=c and sort_order=2);
 select id into m from public.course_modules where course_id=c and sort_order=2;
 insert into public.lessons(module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order)
 select m,x.title,x.body,x.activity,40,x.n from (values
 (1,'Revenue Is Not Profit','Revenue is the money a business earns from sales. Profit is what remains after expenses are subtracted under the applicable accounting method. Cash flow also matters because invoices, inventory, debt payments and taxes affect when money is available. Ask an accountant about tax and reporting requirements.','Create a simple example with revenue, direct costs, operating expenses and resulting profit. Explain why cash in a bank account may differ from reported profit.'),
 (2,'Evaluate an Ownership Opportunity','Ownership can create long-term value, but it also creates obligations and risk. Before acquiring or starting a business, understand the legal entity, contracts, customers, liabilities, operating costs, competitive position and work required to sustain it. Ownership percentages and control rights should be confirmed from governing documents.','Prepare a due-diligence checklist for a hypothetical small business. Separate facts to verify, open questions and assumptions.'),
 (3,'Capital Allocation and Risk','Capital allocation is deciding where limited resources should go. Choices may include operating improvements, reserves, debt reduction, equipment, education or investments. Compare benefits with uncertainty, liquidity needs, time horizon and downside risk. Diversification can reduce concentration risk but cannot eliminate loss.','Compare three hypothetical uses of a limited budget. State the goal, time horizon, key risk and information needed before making a decision.')
 ) x(n,title,body,activity) where not exists(select 1 from public.lessons l where l.module_id=m and l.sort_order=x.n);
end $$;

