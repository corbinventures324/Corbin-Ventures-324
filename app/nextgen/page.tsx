import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function NextGen() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");
  const [{data:schools},{data:courses},{data:enrollments}] = await Promise.all([
    supabase.from("academy_schools").select("id,name,description,sort_order").eq("is_published",true).order("sort_order"),
    supabase.from("courses").select("id,school_id,slug,title,summary,min_age,max_age,estimated_hours,learning_objectives").eq("status","published").order("title"),
    supabase.from("course_enrollments").select("course_id,status,progress_percent").eq("user_id",user.id),
  ]);
  const courseIds=(courses??[]).map(c=>c.id);
  const {data:modules}=courseIds.length?await supabase.from("course_modules").select("id,course_id").in("course_id",courseIds):{data:[]};
  const moduleIds=(modules??[]).map(m=>m.id);
  const {data:lessons}=moduleIds.length?await supabase.from("lessons").select("id,module_id").in("module_id",moduleIds):{data:[]};
  const enrollMap=new Map((enrollments??[]).map(e=>[e.course_id,e]));
  const moduleCounts=new Map<string,number>(), lessonCounts=new Map<string,number>(), lessonsPerModule=new Map<string,number>();
  for(const m of modules??[]){moduleCounts.set(m.course_id,(moduleCounts.get(m.course_id)??0)+1);lessonCounts.set(m.course_id,0);}
  for(const l of lessons??[])lessonsPerModule.set(l.module_id,(lessonsPerModule.get(l.module_id)??0)+1);
  for(const m of modules??[])lessonCounts.set(m.course_id,(lessonCounts.get(m.course_id)??0)+(lessonsPerModule.get(m.id)??0));
  return <main className="wrap section cv-interior-page">
    <div className="eyebrow">03 / CORBIN NEXTGEN</div><h1>Prepare for a future<br/>you can <em>shape.</em></h1>
    <p className="page-lead">A structured learning environment for building practical understanding, confidence and informed decision-making.</p>
    <section className="nextgen-banner cv-nextgen-banner"><div className="eyebrow">LEARNING · LEADERSHIP · OPPORTUNITY</div><h2>Start with the tools.<br/>Grow into the possibility.</h2><p>Explore age-guided courses in financial foundations, entrepreneurship, education planning, leadership and enterprise.</p></section>
    <section className="cv-learning-overview">
      <div><span className="eyebrow">YOUR LEARNING</span><strong>{enrollments?.length??0}</strong><p>Courses started</p></div>
      <div><span className="eyebrow">PUBLISHED CURRICULUM</span><strong>{courses?.length??0}</strong><p>Available courses</p></div>
      <div><span className="eyebrow">LESSON LIBRARY</span><strong>{lessons?.length??0}</strong><p>Lessons available</p></div>
    </section>
    <div className="cv-academy-list">{(schools??[]).map(school=>{const list=(courses??[]).filter(c=>c.school_id===school.id);if(!list.length)return null;return <section className="cv-academy-school" key={school.id}>
      <div><span className="eyebrow">ACADEMY / LEARNING SCHOOL</span><h2>{school.name}</h2><p>{school.description}</p></div>
      <div className="cv-learning-grid">{list.map(course=>{const enrollment=enrollMap.get(course.id);const progress=Math.max(0,Math.min(100,Number(enrollment?.progress_percent??0)));return <Link className="cv-learning-card" href={`/nextgen/${course.slug}`} key={course.id}>
        <div className="cv-learning-card-top"><span>{enrollment?"IN YOUR LEARNING":"AVAILABLE COURSE"}</span><span>{course.min_age}–{course.max_age} yrs</span></div>
        <h3>{course.title}</h3><p>{course.summary}</p><div className="cv-learning-meta"><span>{moduleCounts.get(course.id)??0} modules</span><span>{lessonCounts.get(course.id)??0} lessons</span>{course.estimated_hours?<span>{course.estimated_hours} hours</span>:null}</div>
        {enrollment?<><div className="cv-progress-track"><span style={{width:`${progress}%`}}/></div><small>{progress}% complete · {enrollment.status.replaceAll("_"," ")}</small></>:<b>View course →</b>}
      </Link>})}</div>
    </section>})}</div>
    {!courses?.length?<p className="cv-member-note">The published learning catalog is being prepared. Check back as courses are released.</p>:null}
    <p className="cv-member-note">Course age ranges are learning guidance. A parent or guardian should support younger learners and help decide which activities are appropriate.</p>
  </main>;
}
