import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

function ageOnToday(value:string) {
  const birth=new Date(value+"T00:00:00.000Z");
  const now=new Date();
  let age=now.getUTCFullYear()-birth.getUTCFullYear();
  const beforeBirthday=now.getUTCMonth()<birth.getUTCMonth() || (now.getUTCMonth()===birth.getUTCMonth() && now.getUTCDate()<birth.getUTCDate());
  if(beforeBirthday) age--;
  return age;
}

export default async function NextGen() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  const [{data:schools},{data:courses},{data:enrollments},{data:pathways},{data:privateDetails},{data:guardianConsents}] = await Promise.all([
    supabase.from("academy_schools").select("id,name,description,sort_order").eq("is_published",true).order("sort_order"),
    supabase.from("courses").select("id,school_id,slug,title,summary,min_age,max_age,estimated_hours,learning_objectives").eq("status","published").order("title"),
    supabase.from("course_enrollments").select("course_id,status,progress_percent").eq("user_id",user.id),
    supabase.from("nextgen_age_pathways").select("pathway_key,label,min_age,max_age,summary,development_status,display_order").order("display_order"),
    supabase.from("private_profile_details").select("date_of_birth").eq("user_id",user.id).maybeSingle(),
    supabase.from("nextgen_guardian_consents").select("id,consent_scope").eq("learner_user_id",user.id).is("revoked_at",null),
  ]);

  const age=privateDetails?.date_of_birth?ageOnToday(privateDetails.date_of_birth):null;
  const currentPathway=(pathways??[]).find(p=>age!==null && age>=p.min_age && (p.max_age===null || age<=p.max_age));
  const hasGuardianConsent=(guardianConsents??[]).some(c=>c.consent_scope?.includes("course_enrollment"));
  const lessonAccessPending=age===null || (age<18 && !hasGuardianConsent);
  const schoolNames=new Map((schools??[]).map(s=>[s.id,s.name]));
  const schoolCourseCounts=new Map<string,number>();
  for(const course of courses??[])schoolCourseCounts.set(course.school_id,(schoolCourseCounts.get(course.school_id)??0)+1);
  const enrollMap=new Map((enrollments??[]).map(e=>[e.course_id,e]));
  const courseIds=(courses??[]).map(c=>c.id);
  const {data:modules}=courseIds.length?await supabase.from("course_modules").select("id,course_id").in("course_id",courseIds):{data:[]};
  const moduleIds=(modules??[]).map(m=>m.id);
  const {data:lessons}=moduleIds.length?await supabase.from("lessons").select("id,module_id").in("module_id",moduleIds):{data:[]};
  const moduleCounts=new Map<string,number>(), lessonCounts=new Map<string,number>(), lessonsPerModule=new Map<string,number>();
  for(const m of modules??[]){moduleCounts.set(m.course_id,(moduleCounts.get(m.course_id)??0)+1);lessonCounts.set(m.course_id,0);}
  for(const l of lessons??[])lessonsPerModule.set(l.module_id,(lessonsPerModule.get(l.module_id)??0)+1);
  for(const m of modules??[])lessonCounts.set(m.course_id,(lessonCounts.get(m.course_id)??0)+(lessonsPerModule.get(m.id)??0));

  return <main className="wrap section cv-interior-page">
    <div className="eyebrow">03 / CORBIN NEXTGEN</div><h1>Prepare for a future<br/>you can <em>shape.</em></h1>
    <p className="page-lead">A structured learning environment for building practical understanding, confidence and informed decision-making—from early money habits through enterprise leadership and family stewardship.</p>
    <section className="nextgen-banner cv-nextgen-banner"><div className="eyebrow">LEARNING · LEADERSHIP · OPPORTUNITY</div><h2>Start with the tools.<br/>Grow into the possibility.</h2><p>A lifelong learning institution for family members ages 5–120, with pathways in financial capability, entrepreneurship, education, enterprise, leadership and legacy.</p></section>
    <section className="cv-learning-overview cv-nextgen-stat-grid">
      <div><span className="eyebrow">ACADEMIC SCHOOLS</span><strong>{schools?.length??0}</strong><p>Connected areas of learning</p></div>
      <div><span className="eyebrow">AGE PATHWAYS</span><strong>{pathways?.length??0}</strong><p>Learning from ages 5–120</p></div>
      <div><span className="eyebrow">PUBLISHED CURRICULUM</span><strong>{courses?.length??0}</strong><p>Available courses</p></div>
      <div><span className="eyebrow">LESSON LIBRARY</span><strong>{lessons?.length??0}</strong><p>Lessons available</p></div>
      <div><span className="eyebrow">YOUR LEARNING</span><strong>{enrollments?.length??0}</strong><p>Courses started</p></div>
    </section>
    {!privateDetails?.date_of_birth?<div className="cv-age-access-notice"><strong>Complete your private age details.</strong><p>Enter your date of birth in Profile settings to identify the appropriate learning pathway. This date is not displayed in the family directory.</p><Link href="/profile">Open private profile settings →</Link></div>:null}
    {currentPathway?<div className="cv-age-access-notice"><strong>Your current pathway: {currentPathway.label}</strong><p>{age!==null && age<18 && !hasGuardianConsent?"A parent or guardian must record consent before you can enroll in a course.":"Courses are available according to their published age range and your enrollment permissions."}</p>{age!==null && age<18 && !hasGuardianConsent?<Link href="/nextgen/guardian">Parent / guardian consent information →</Link>:null}</div>:null}
    <section className="cv-nextgen-schools">
      <div className="cv-section-label">THE EIGHT ACADEMIC SCHOOLS</div>
      <h2>One academy. Eight connected schools.</h2>
      <p className="cv-member-note">Explore the academic areas that support personal capability, financial confidence, enterprise, leadership and the preservation of family knowledge.</p>
      <div className="cv-nextgen-school-grid">
        {(schools??[]).map((school,index)=><article className="cv-nextgen-school-card" key={school.id}>
          <div className="cv-nextgen-school-top"><span>SCHOOL {String(index+1).padStart(2,"0")}</span><small>{schoolCourseCounts.get(school.id)??0} courses</small></div>
          <h3>{school.name}</h3>
          <p>{school.description}</p>
          <small>{schoolCourseCounts.get(school.id)??0} published learning paths</small>
        </article>)}
      </div>
    </section>
    <section className="cv-nextgen-pathways">
      <div className="cv-section-label">THE NINE LIFELONG AGE PATHWAYS</div><h2>Learning for every stage.</h2>
      <p className="cv-member-note">Pathways guide the sequence and teaching approach. Individual course access still follows the published age range, private age verification and guardian-consent rules for learners under 18.</p>
      <div className="cv-pathway-grid">
        {(pathways??[]).map((pathway,index)=>{
          const relevant=(courses??[]).filter(c=>c.max_age>=pathway.min_age && (pathway.max_age===null || c.min_age<=pathway.max_age));
          return <article className="cv-pathway-card" key={pathway.pathway_key}>
            <div className="cv-register-card-top"><span>PATHWAY {String(index+1).padStart(2,"0")}</span><small>{pathway.development_status.replaceAll("_"," ")}</small></div>
            <h3>{pathway.label}</h3><p>{pathway.summary}</p>
            {relevant.length?<div className="cv-pathway-courses">{relevant.map(course=><Link href={`/nextgen/${course.slug}`} key={course.id}><span>{course.title}</span><small>{course.min_age}–{course.max_age}</small></Link>)}</div>:<small className="cv-pathway-coming">Curriculum development planned</small>}
            {currentPathway?.pathway_key===pathway.pathway_key?<span className="cv-pathway-current">YOUR AGE PATHWAY</span>:null}
          </article>;
        })}
      </div>
    </section>
    <section className="cv-nextgen-course-library">
      <div className="cv-section-label">PUBLISHED COURSE LIBRARY</div><h2>Explore the curriculum.</h2>
      <div className="cv-learning-grid">{(courses??[]).map(course=>{
        const enrollment=enrollMap.get(course.id);const progress=Math.max(0,Math.min(100,Number(enrollment?.progress_percent??0)));
        const eligible=age!==null && age>=course.min_age && age<=course.max_age;
        return <Link className="cv-learning-card" href={`/nextgen/${course.slug}`} key={course.id}>
          <div className="cv-learning-card-top"><span>{enrollment?"IN YOUR LEARNING":"AVAILABLE COURSE"}</span><span>{course.min_age}–{course.max_age} yrs</span></div>
          <h3>{course.title}</h3><p>{course.summary}</p><div className="cv-learning-meta"><span>{schoolNames.get(course.school_id)||"Corbin NextGen"}</span><span>{moduleCounts.get(course.id)??0} modules</span>{lessonAccessPending?<span>Lesson access pending age / guardian check</span>:<span>{lessonCounts.get(course.id)??0} lessons</span>}{course.estimated_hours?<span>{course.estimated_hours} hours</span>:null}</div>
          {enrollment?<><div className="cv-progress-track"><span style={{width:`${progress}%`}}/></div><small>{progress}% complete · {enrollment.status.replaceAll("_"," ")}</small></>:<b>{eligible?"View eligible course →":"View course details →"}</b>}
        </Link>;
      })}</div>
      {!courses?.length?<p className="cv-member-note">The published learning catalog is being prepared. Check back as courses are released.</p>:null}
    </section>
    <div className="cv-nextgen-support-links"><Link href="/nextgen/guardian">Parent & guardian consent controls →</Link></div>
    <p className="cv-member-note">A parent or legal guardian should support younger learners. Learning access and records are governed by recorded consent and family-administration review. The platform does not determine legal guardianship.</p>
  </main>;
}
