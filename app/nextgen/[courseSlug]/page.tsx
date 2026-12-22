import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import CourseEnrollmentButton from "./CourseEnrollmentButton";

export default async function CoursePage({params}:{params:Promise<{courseSlug:string}>}) {
  const {courseSlug}=await params;const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
  const {data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();
  if(membership?.status!=="active")redirect("/portal");
  const {data:course}=await supabase.from("courses").select("id,school_id,slug,title,summary,description,min_age,max_age,estimated_hours,learning_objectives").eq("slug",courseSlug).eq("status","published").maybeSingle();
  if(!course)notFound();
  const {data:school}=await supabase.from("academy_schools").select("name").eq("id",course.school_id).maybeSingle();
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
    <section className="cv-course-progress"><div><span className="eyebrow">YOUR PROGRESS</span><strong>{enrollment?`${percent}% complete`:"Not started"}</strong><p>{enrollment?`${done} of ${total} lessons completed`:"Enroll to save progress and complete lessons."}</p></div><div className="cv-progress-track"><span style={{width:`${enrollment?percent:0}%`}}/></div>{!enrollment?<CourseEnrollmentButton userId={user.id} courseId={course.id}/>:null}</section>
    <section className="cv-course-curriculum"><div className="cv-section-label">COURSE CURRICULUM</div><h2>Learn step by step.</h2>
      {(modules??[]).map((module,index)=>{const list=(lessons??[]).filter(l=>l.module_id===module.id);return <article className="cv-course-module" key={module.id}>
        <div className="cv-course-module-head"><div><span className="eyebrow">MODULE {String(index+1).padStart(2,"0")}</span><h3>{module.title}</h3>{module.summary?<p>{module.summary}</p>:null}</div><small>{list.length} lessons</small></div>
        {list.map(lesson=><div className="cv-course-lesson-row" key={lesson.id}><div><span className={completed.has(lesson.id)?"cv-lesson-check is-complete":"cv-lesson-check"}>{completed.has(lesson.id)?"✓":""}</span><div><strong>{lesson.title}</strong><small>{lesson.duration_minutes?`${lesson.duration_minutes} minutes`:"Self-paced"}</small></div></div>{enrollment?<Link href={`/nextgen/${course.slug}/lesson/${lesson.id}`}>Open lesson →</Link>:<span className="cv-lesson-locked">Enroll to begin</span>}</div>)}
      </article>})}
      {!modules?.length?<p className="cv-member-note">This course does not have published modules yet.</p>:null}
    </section><Link className="cv-member-link" href="/nextgen">← Back to all courses</Link>
  </main>;
}
