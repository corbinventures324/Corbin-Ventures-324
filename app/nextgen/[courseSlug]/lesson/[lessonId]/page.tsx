import Link from "next/link";
import {notFound} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import LessonCompletionButton from "./LessonCompletionButton";

function ageOnToday(value:string){
 const birth=new Date(value+"T00:00:00.000Z");const now=new Date();let age=now.getUTCFullYear()-birth.getUTCFullYear();
 if(now.getUTCMonth()<birth.getUTCMonth()||(now.getUTCMonth()===birth.getUTCMonth()&&now.getUTCDate()<birth.getUTCDate()))age--;
 return age;
}
export default async function LessonPage({params}:{params:Promise<{courseSlug:string;lessonId:string}>}){
 const{courseSlug,lessonId}=await params;const supabase=await createClient();
 const{data:{user}}=await supabase.auth.getUser();
 const{data:course}=await supabase.from("courses").select("id,slug,title,status,min_age,max_age").eq("slug",courseSlug).eq("status","published").maybeSingle();
 if(!course)notFound();
 const{data:lesson}=await supabase.from("lessons").select("id,module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order").eq("id",lessonId).maybeSingle();
 if(!lesson)notFound();
 const{data:module}=await supabase.from("course_modules").select("id,title,course_id,sort_order").eq("id",lesson.module_id).maybeSingle();
 if(!module||module.course_id!==course.id)notFound();
 const{data:modules}=await supabase.from("course_modules").select("id,sort_order").eq("course_id",course.id).order("sort_order");
 const ids=(modules??[]).map(m=>m.id);
 const{data:allLessons}=ids.length?await supabase.from("lessons").select("id,module_id,sort_order,title").in("module_id",ids).order("sort_order"):{data:[]};
 const{data:membership}=user?await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle():{data:null};
 const isActiveMember=membership?.status==="active";
 const[{data:privateDetails},{data:guardianConsents},{data:enrollment}]=await Promise.all([
  user&&isActiveMember?supabase.from("private_profile_details").select("date_of_birth").eq("user_id",user.id).maybeSingle():Promise.resolve({data:null}),
  user&&isActiveMember?supabase.from("nextgen_guardian_consents").select("consent_scope").eq("learner_user_id",user.id).is("revoked_at",null):Promise.resolve({data:[]}),
  user&&isActiveMember?supabase.from("course_enrollments").select("id").eq("user_id",user.id).eq("course_id",course.id).maybeSingle():Promise.resolve({data:null})
 ]);
 const age=privateDetails?.date_of_birth?ageOnToday(privateDetails.date_of_birth):null;
 const hasGuardianConsent=(guardianConsents??[]).some(c=>c.consent_scope?.includes("course_enrollment"));
 const canTrackProgress=!!user&&isActiveMember&&!!enrollment&&age!==null&&(age>=18||hasGuardianConsent);
 const{data:completed}=canTrackProgress?await supabase.from("lesson_progress").select("lesson_id,completed_at").eq("user_id",user!.id).eq("lesson_id",lesson.id).maybeSingle():{data:null};
 const ordered=(modules??[]).flatMap(m=>(allLessons??[]).filter(l=>l.module_id===m.id));
 const index=ordered.findIndex(l=>l.id===lesson.id);const next=index>=0?ordered[index+1]:null;
 return <main className="wrap section cv-interior-page cv-lesson-page">
  <div className="eyebrow"><Link href="/nextgen">CORBIN NEXTGEN</Link> / <Link href={`/nextgen/${course.slug}`}>{course.title}</Link> / LESSON</div>
  <span className="eyebrow">MODULE: {module.title}</span><h1>{lesson.title}</h1><p className="page-lead">{lesson.duration_minutes?`Estimated time: ${lesson.duration_minutes} minutes`:"Self-paced lesson"} · Free and open to everyone.</p>
  <article className="cv-lesson-content">{lesson.content_markdown.split(/\n\s*\n/).filter(Boolean).map((paragraph:string,index:number)=><p key={index}>{paragraph}</p>)}</article>
  {lesson.activity_markdown?<section className="cv-lesson-activity"><span className="eyebrow">PUT IT INTO PRACTICE</span><h2>Activity</h2><p>{lesson.activity_markdown}</p></section>:null}
  {canTrackProgress?<section className="cv-lesson-finish"><div><span className="eyebrow">YOUR LEARNING RECORD</span><strong>{completed?.completed_at?"Lesson completed":"Ready to record completion?"}</strong><p>Completing this lesson updates your course progress.</p></div><LessonCompletionButton userId={user!.id} courseId={course.id} lessonId={lesson.id} totalLessons={ordered.length} nextLessonHref={next?`/nextgen/${course.slug}/lesson/${next.id}`:`/nextgen/${course.slug}`} alreadyCompleted={!!completed?.completed_at}/></section>:<p className="cv-member-note">You can read and complete this lesson without an account. Sign in with an active Corbin family account if you want to save personal course progress. Guardian consent is required only to save progress for learners under 18.</p>}
  <Link className="cv-member-link" href={`/nextgen/${course.slug}`}>← Return to course curriculum</Link>
  {next?<Link className="cv-member-link" href={`/nextgen/${course.slug}/lesson/${next.id}`}>Continue to next lesson →</Link>:null}
 </main>;
}
