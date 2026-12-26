import { DivisionTemplate } from "@/components/LegacyDesign";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export default async function NextGen() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: membership } = user ? await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle() : {data:null};
  const isActiveMember = membership?.status === "active";

  const [{data:schools},{data:courses},{data:enrollments},{data:pathways}] = await Promise.all([
    supabase.from("academy_schools").select("id,name,description,sort_order").eq("is_published",true).order("sort_order"),
    supabase.from("courses").select("id,school_id,slug,title,summary,min_age,max_age,estimated_hours,learning_objectives").eq("status","published").order("title"),
    isActiveMember ? supabase.from("course_enrollments").select("course_id,status,progress_percent").eq("user_id",user!.id) : Promise.resolve({data:[]}),
    supabase.from("nextgen_age_pathways").select("pathway_key,label,min_age,max_age,summary,development_status,display_order").order("display_order"),
  ]);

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

  return <><DivisionTemplate index="03" name="Corbin NextGen" eyebrow="EDUCATION, TRAINING & DEVELOPMENT" overview="Develop knowledge, skills, leadership and practical opportunity through lifelong learning pathways for family learners at every stage." mandate="Prepare people with the capability, confidence and practical tools to create, lead and contribute." focus={["Learning & education","Skills & training","Leadership","Opportunity & access"]} previous={{href:"/capital",label:"Corbin Capital"}} next={{href:"/foundation",label:"Corbin Foundation"}} /><main className="wrap section cv-interior-page">
    <div className="eyebrow">03 / CORBIN NEXTGEN</div><h1>Prepare for a future<br/>you can <em>shape.</em></h1>
    <p className="page-lead">Free learning for everyone. Explore practical knowledge, confidence and informed decision-making—from early money habits through enterprise leadership and family stewardship. No membership, payment or age-based lock is required to read the trainings.</p>
    <section className="nextgen-banner cv-nextgen-banner"><div className="eyebrow">LEARNING · LEADERSHIP · OPPORTUNITY</div><h2>Start with the tools.<br/>Grow into the possibility.</h2><p>A free, open learning institution for the public, with pathways in financial capability, entrepreneurship, education, enterprise, leadership and legacy.</p></section>
    <section className="cv-learning-overview cv-nextgen-stat-grid">
      <div><span className="eyebrow">ACADEMIC SCHOOLS</span><strong>{schools?.length??0}</strong><p>Connected areas of learning</p></div>
      <div><span className="eyebrow">AGE PATHWAYS</span><strong>{pathways?.length??0}</strong><p>Learning from ages 5–120</p></div>
      <div><span className="eyebrow">PUBLISHED CURRICULUM</span><strong>{courses?.length??0}</strong><p>Available courses</p></div>
      <div><span className="eyebrow">LESSON LIBRARY</span><strong>{lessons?.length??0}</strong><p>Lessons available</p></div>
      {isActiveMember?<div><span className="eyebrow">YOUR LEARNING</span><strong>{enrollments?.length??0}</strong><p>Courses started</p></div>:null}
    </section>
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
      <p className="cv-member-note">These age ranges are recommendations to help learners find a comfortable starting point. They are not eligibility requirements: anyone may explore any published course.</p>
      <div className="cv-pathway-grid">
        {(pathways??[]).map((pathway,index)=>{
          const relevant=(courses??[]).filter(c=>c.max_age>=pathway.min_age && (pathway.max_age===null || c.min_age<=pathway.max_age));
          return <article className="cv-pathway-card" key={pathway.pathway_key}>
            <div className="cv-register-card-top"><span>PATHWAY {String(index+1).padStart(2,"0")}</span><small>{pathway.development_status.replaceAll("_"," ")}</small></div>
            <h3>{pathway.label}</h3><p>{pathway.summary}</p>
            {relevant.length?<div className="cv-pathway-courses">{relevant.map(course=><Link href={`/nextgen/${course.slug}`} key={course.id}><span>{course.title}</span><small>{course.min_age}–{course.max_age}</small></Link>)}</div>:<small className="cv-pathway-coming">Curriculum development planned</small>}
            
          </article>;
        })}
      </div>
    </section>
    <section className="cv-nextgen-course-library">
      <div className="cv-section-label">PUBLISHED COURSE LIBRARY · FREE ACCESS</div><h2>Explore the curriculum.</h2>
      <div className="cv-learning-grid">{(courses??[]).map(course=>{
        const enrollment=enrollMap.get(course.id);const progress=Math.max(0,Math.min(100,Number(enrollment?.progress_percent??0)));
        return <Link className="cv-learning-card" href={`/nextgen/${course.slug}`} key={course.id}>
          <div className="cv-learning-card-top"><span>{enrollment?"IN YOUR LEARNING":"AVAILABLE COURSE"}</span><span>Suggested ages {course.min_age}–{course.max_age}</span></div>
          <h3>{course.title}</h3><p>{course.summary}</p><div className="cv-learning-meta"><span>{schoolNames.get(course.school_id)||"Corbin NextGen"}</span><span>{moduleCounts.get(course.id)??0} modules</span><span>{lessonCounts.get(course.id)??0} lessons</span>{course.estimated_hours?<span>{course.estimated_hours} hours</span>:null}</div>
          {enrollment?<><div className="cv-progress-track"><span style={{width:`${progress}%`}}/></div><small>{progress}% complete · {enrollment.status.replaceAll("_"," ")}</small></>:<b>{"Explore free course →"}</b>}
        </Link>;
      })}</div>
      {!courses?.length?<p className="cv-member-note">The published learning catalog is being prepared. Check back as courses are released.</p>:null}
    </section>
    <p className="cv-member-note">All published lessons are free to read without an account. Signing in as an active family member is only needed to save personal course progress. Guardian consent applies to progress records for learners under 18, not to reading public learning material.</p>
  </main></>;
}
