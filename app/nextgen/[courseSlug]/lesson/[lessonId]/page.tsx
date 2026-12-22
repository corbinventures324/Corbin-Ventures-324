import Link from "next/link";import {notFound,redirect} from "next/navigation";import {createClient} from "@/utils/supabase/server";import LessonCompletionButton from "./LessonCompletionButton";
export default async function LessonPage({params}:{params:Promise<{courseSlug:string;lessonId:string}>}) {
 const{courseSlug,lessonId}=await params;const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:lesson}=await supabase.from("lessons").select("id,module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order").eq("id",lessonId).maybeSingle();if(!lesson)notFound();
 const{data:module}=await supabase.from("course_modules").select("id,title,course_id,sort_order").eq("id",lesson.module_id).maybeSingle();if(!module)notFound();
 const{data:course}=await supabase.from("courses").select("id,slug,title,status").eq("id",module.course_id).maybeSingle();if(!course||course.status!=="published"||course.slug!==courseSlug)notFound();
 const{data:enrollment}=await supabase.from("course_enrollments").select("id").eq("user_id",user.id).eq("course_id",course.id).maybeSingle();if(!enrollment)redirect(`/nextgen/${courseSlug}`);
 const{data:modules}=await supabase.from("course_modules").select("id,sort_order").eq("course_id",course.id).order("sort_order");const ids=(modules??[]).map(m=>m.id);
 const{data:allLessons}=ids.length?await supabase.from("lessons").select("id,module_id,sort_order,title").in("module_id",ids).order("sort_order"):{data:[]};
 const{data:completed}=await supabase.from("lesson_progress").select("lesson_id,completed_at").eq("user_id",user.id).eq("lesson_id",lesson.id).maybeSingle();
 const ordered=(modules??[]).flatMap(m=>(allLessons??[]).filter(l=>l.module_id===m.id));const index=ordered.findIndex(l=>l.id===lesson.id);const next=index>=0?ordered[index+1]:null;
 return <main className="wrap section cv-interior-page cv-lesson-page"><div className="eyebrow"><Link href="/nextgen">CORBIN NEXTGEN</Link> / <Link href={`/nextgen/${course.slug}`}>{course.title}</Link> / LESSON</div>
 <span className="eyebrow">MODULE: {module.title}</span><h1>{lesson.title}</h1><p className="page-lead">{lesson.duration_minutes?`Estimated time: ${lesson.duration_minutes} minutes`:"Self-paced lesson"} · Read, reflect and complete the activity.</p>
 <article className="cv-lesson-content">{lesson.content_markdown.split(/\n\s*\n/).filter(Boolean).map((paragraph:string,index:number)=><p key={index}>{paragraph}</p>)}</article>
 {lesson.activity_markdown?<section className="cv-lesson-activity"><span className="eyebrow">PUT IT INTO PRACTICE</span><h2>Activity</h2><p>{lesson.activity_markdown}</p></section>:null}
 <section className="cv-lesson-finish"><div><span className="eyebrow">YOUR LEARNING RECORD</span><strong>{completed?.completed_at?"Lesson completed":"Ready to record completion?"}</strong><p>Completing this lesson updates your course progress.</p></div>
 <LessonCompletionButton userId={user.id} courseId={course.id} lessonId={lesson.id} totalLessons={ordered.length} nextLessonHref={next?`/nextgen/${course.slug}/lesson/${next.id}`:`/nextgen/${course.slug}`} alreadyCompleted={!!completed?.completed_at}/></section>
 <Link className="cv-member-link" href={`/nextgen/${course.slug}`}>← Return to course curriculum</Link></main>;
}
