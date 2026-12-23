import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import CourseEnrollmentButton from "./CourseEnrollmentButton";

function ageOnToday(value:string) {
  const birth=new Date(value+"T00:00:00.000Z");const now=new Date();let age=now.getUTCFullYear()-birth.getUTCFullYear();
  if(now.getUTCMonth()<birth.getUTCMonth() || (now.getUTCMonth()===birth.getUTCMonth() && now.getUTCDate()<birth.getUTCDate())) age--;
  return age;
}


const courseModulePresentation: Record<string, {title:string;summary:string}[]> = {
  "digital-confidence-and-online-safety":[
    {title:"Navigate the Digital World",summary:"Recognize useful tools, core settings and everyday online responsibilities."},
    {title:"Protect Yourself and Others",summary:"Practice safer accounts, verification habits and a realistic digital-safety plan."}
  ],
  "personal-agency-and-lifelong-learning":[
    {title:"Understand How You Learn",summary:"Identify strengths, learning methods, knowledge gaps and opportunities to grow."},
    {title:"Set Goals and Improve Through Reflection",summary:"Turn ambition into milestones and use feedback to refine a personal learning plan."}
  ],
  "life-planning-and-personal-leadership":[
    {title:"Values, Priorities and Responsibilities",summary:"Clarify what matters and organize the responsibilities that shape daily life."},
    {title:"Decision-Making and Personal Systems",summary:"Build routines, make thoughtful decisions and create a sustainable leadership plan."}
  ],
  "personal-financial-stewardship":[
    {title:"Build a Clear Household Picture",summary:"Organize income, expenses, debt, savings and financial records."},
    {title:"Manage Cash Flow and Review Decisions",summary:"Prepare for uncertainty and establish a recurring stewardship routine."}
  ],
  "retirement-and-longevity-financial-literacy":[
    {title:"Understand Later-Life Financial Concepts",summary:"Explore income, spending, longevity, inflation and liquidity."},
    {title:"Protect Independence and Prepare Reviews",summary:"Recognize exploitation risks and organize questions for qualified advisers."}
  ],
  "career-transition-and-lifelong-professional-development":[
    {title:"Map Skills and Opportunities",summary:"Identify transferable capabilities and research realistic pathways."},
    {title:"Plan Transitions and Professional Growth",summary:"Develop a career-change plan and a continuing learning practice."}
  ],
  "enterprise-operations-and-management":[
    {title:"Design the Operating Model",summary:"Map the work, define responsibilities and make service expectations clear."},
    {title:"Measure, Improve and Document Operations",summary:"Use evidence to review performance and create a practical operating playbook."}
  ],
  "digital-systems-for-enterprise":[
    {title:"Choose Tools That Fit the Work",summary:"Evaluate digital systems against business processes and operational requirements."},
    {title:"Protect Information and Implement Responsibly",summary:"Set controls, improve data quality and manage technology adoption."}
  ],
  "capital-allocation-and-investment-principles":[
    {title:"Understand Capital, Risk and Return",summary:"Connect capital decisions to goals, time horizon and uncertainty."},
    {title:"Evaluate Fees, Liquidity and Decision Quality",summary:"Use a documented framework to compare capital proposals responsibly."}
  ],
  "family-asset-stewardship-and-recordkeeping":[
    {title:"Map Assets and Responsibilities",summary:"Understand record categories, ownership evidence and responsible roles."},
    {title:"Organize, Review and Hand Off Records",summary:"Protect sensitive information and create a repeatable stewardship process."}
  ],
  "philanthropy-and-community-stewardship":[
    {title:"Understand Community Priorities",summary:"Learn the forms of philanthropy and begin with listening and evidence."},
    {title:"Choose Partners and Evaluate Contributions",summary:"Use accountability and community feedback to guide stewardship."}
  ],
  "family-governance-and-decision-making":[
    {title:"Define Roles and Written Principles",summary:"Separate family, ownership, governance and management responsibilities."},
    {title:"Run Accountable Decision Processes",summary:"Practice meetings, conflict handling and governance review."}
  ],
  "succession-and-enterprise-continuity":[
    {title:"Identify Critical Roles and Readiness",summary:"Map continuity risks and develop future leadership through evidence."},
    {title:"Document Knowledge and Prepare Continuity",summary:"Create practical handoff and disruption plans."}
  ],
  "mentorship-and-knowledge-transfer":[
    {title:"Build a Respectful Mentoring Relationship",summary:"Set expectations, boundaries and goals for two-way learning."},
    {title:"Share Experience and Preserve Knowledge",summary:"Turn lived experience into useful teaching, practice and follow-up."}
  ],
  "family-history-and-oral-history":[
    {title:"Plan Respectful Oral Histories",summary:"Prepare permission-based interviews and preserve context."},
    {title:"Verify, Organize and Preserve Stories",summary:"Compare sources and create a responsible family-history collection."}
  ],
  "legacy-archives-and-digital-preservation":[
    {title:"Design a Useful Family Archive",summary:"Create categories, naming conventions and permissions."},
    {title:"Preserve Digital Records for Future Generations",summary:"Use backup, review and handoff practices that support continuity."}
  ],
  "family-enterprise-stewardship-practicum":[
    {title:"Map the Family Enterprise System",summary:"Connect ownership, governance, operations, capital and relationships."},
    {title:"Prepare and Present a Stewardship Plan",summary:"Evaluate risk and produce a documented, reviewable proposal."}
  ]
};

export default async function CoursePage({params}:{params:Promise<{courseSlug:string}>}) {
  const {courseSlug}=await params;const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();
  if(membership?.status!=="active")redirect("/portal");
  const {data:course}=await supabase.from("courses").select("id,school_id,slug,title,summary,description,min_age,max_age,estimated_hours,learning_objectives").eq("slug",courseSlug).eq("status","published").maybeSingle();
  if(!course)notFound();
  const [{data:school},{data:privateDetails},{data:guardianConsents}]=await Promise.all([
    supabase.from("academy_schools").select("name").eq("id",course.school_id).maybeSingle(),
    supabase.from("private_profile_details").select("date_of_birth").eq("user_id",user.id).maybeSingle(),
    supabase.from("nextgen_guardian_consents").select("consent_scope").eq("learner_user_id",user.id).is("revoked_at",null),
  ]);
  const age=privateDetails?.date_of_birth?ageOnToday(privateDetails.date_of_birth):null;
  const ageEligible=age!==null && age>=course.min_age && age<=course.max_age;
  const hasGuardianConsent=(guardianConsents??[]).some(consent=>consent.consent_scope?.includes("course_enrollment"));
  const canEnroll=ageEligible && (age!>=18 || hasGuardianConsent);
  const canAccessLessons=canEnroll;
  const [{data:modules},{data:enrollment}]=await Promise.all([
    supabase.from("course_modules").select("id,title,summary,sort_order").eq("course_id",course.id).order("sort_order"),
    supabase.from("course_enrollments").select("id,status,progress_percent").eq("user_id",user.id).eq("course_id",course.id).maybeSingle(),
  ]);
  const moduleIds=(modules??[]).map(m=>m.id);
  const {data:lessons}=moduleIds.length?await supabase.from("lessons").select("id,module_id,title,duration_minutes,sort_order").in("module_id",moduleIds).order("sort_order"):{data:[]};
  const lessonIds=(lessons??[]).map(l=>l.id);
  const {data:progress}=lessonIds.length?await supabase.from("lesson_progress").select("lesson_id,completed_at").eq("user_id",user.id).in("lesson_id",lessonIds).not("completed_at","is",null):{data:[]};
  const completed=new Set((progress??[]).map(p=>p.lesson_id));
  const total=lessons?.length??0,done=completed.size,percent=total?Math.round(done/total*100):Number(enrollment?.progress_percent??0);
  return <main className="wrap section cv-interior-page">
    <div className="eyebrow"><Link href="/nextgen">CORBIN NEXTGEN</Link> / COURSE</div><h1>{course.title}</h1><p className="page-lead">{course.summary}</p>
    <section className="cv-course-overview"><div><span className="eyebrow">LEARNING SCHOOL</span><strong>{school?.name ?? "Corbin Academy"}</strong></div><div><span className="eyebrow">GUIDANCE</span><strong>Ages {course.min_age}–{course.max_age}</strong></div><div><span className="eyebrow">ESTIMATED TIME</span><strong>{course.estimated_hours?`${course.estimated_hours} hours`:"Self-paced"}</strong></div></section>
    {course.description?<p className="cv-course-description">{course.description}</p>:null}
    {course.learning_objectives?.length?<section className="cv-course-objectives"><span className="eyebrow">WHAT YOU WILL EXPLORE</span><ul>{course.learning_objectives.map((o:string)=><li key={o}>{o}</li>)}</ul></section>:null}
    <section className="cv-course-progress"><div><span className="eyebrow">YOUR PROGRESS</span><strong>{enrollment ? String(percent)+"% complete" : "Not started"}</strong><p>{enrollment ? String(done)+" of "+String(total)+" lessons completed" : "Enrollment is needed to save progress and complete lessons."}</p></div><div className="cv-progress-track"><span style={{width:(enrollment?percent:0)+"%"}}/></div>{!enrollment && canEnroll?<CourseEnrollmentButton userId={user.id} courseId={course.id}/>:null}</section>
    {!privateDetails?.date_of_birth?<div className="cv-age-access-notice"><strong>Private age details required.</strong><p>Set your date of birth in Profile settings to confirm this course age range. It is not displayed in the family directory.</p><Link href="/profile">Update private profile →</Link></div>:!ageEligible?<div className="cv-age-access-notice"><strong>This course is outside your age pathway.</strong><p>This course is designed for ages {course.min_age}–{course.max_age}. Browse the NextGen pathways for age-appropriate learning.</p><Link href="/nextgen">Review age pathways →</Link></div>:age!==null && age<18 && !hasGuardianConsent?<div className="cv-age-access-notice"><strong>Parent or guardian consent is required.</strong><p>A reviewed parent, adoptive-parent or guardian relationship and active consent are required before a learner under 18 can enroll.</p><Link href="/nextgen/guardian">Parent / guardian consent controls →</Link></div>:null}
    <section className="cv-course-curriculum"><div className="cv-section-label">COURSE CURRICULUM</div><h2>Learn step by step.</h2>
      {(modules??[]).map((module,index)=>{const list=(lessons??[]).filter(l=>l.module_id===module.id);const presentation=courseModulePresentation[course.slug]?.[index];return <article className="cv-course-module" key={module.id}>
        <div className="cv-course-module-head"><div><span className="eyebrow">MODULE {String(index+1).padStart(2,"0")}</span><h3>{presentation?.title??module.title}</h3>{(presentation?.summary??module.summary)?<p>{presentation?.summary??module.summary}</p>:null}</div><small>{canAccessLessons?String(list.length)+" lessons":"Age / guardian check required"}</small></div>
        {list.map(lesson=><div className="cv-course-lesson-row" key={lesson.id}><div><span className={completed.has(lesson.id)?"cv-lesson-check is-complete":"cv-lesson-check"}>{completed.has(lesson.id)?"✓":""}</span><div><strong>{lesson.title}</strong><small>{lesson.duration_minutes?`${lesson.duration_minutes} minutes`:"Self-paced"}</small></div></div>{enrollment && canAccessLessons?<Link href={`/nextgen/${course.slug}/lesson/${lesson.id}`}>Open lesson →</Link>:<span className="cv-lesson-locked">{canAccessLessons?"Enroll to begin":"Age and guardian check required"}</span>}</div>)}
      </article>})}
      {!modules?.length?<p className="cv-member-note">This course does not have published modules yet.</p>:null}
    </section><Link className="cv-member-link" href="/nextgen">← Back to all courses</Link>
  </main>;
}
