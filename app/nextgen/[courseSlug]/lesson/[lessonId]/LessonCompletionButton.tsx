"use client";
import Link from "next/link";import {useState} from "react";import {useRouter} from "next/navigation";import {createClient} from "@/utils/supabase/client";
export default function LessonCompletionButton({userId,courseId,lessonId,totalLessons,nextLessonHref,alreadyCompleted}:{userId:string;courseId:string;lessonId:string;totalLessons:number;nextLessonHref:string;alreadyCompleted:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState(alreadyCompleted?"This lesson is already in your learning record.":"");
 async function complete(){setBusy(true);setMessage("");const supabase=createClient();const now=new Date().toISOString();
 const{error}=await supabase.from("lesson_progress").upsert({user_id:userId,lesson_id:lessonId,completed_at:now,updated_at:now},{onConflict:"user_id,lesson_id"});
 if(error){setBusy(false);setMessage("Completion could not be saved. Confirm that you are enrolled and try again.");return;}
 const{data:modules}=await supabase.from("course_modules").select("id").eq("course_id",courseId);const ids=(modules??[]).map(m=>m.id);
 const{data:lessons}=ids.length?await supabase.from("lessons").select("id").in("module_id",ids):{data:[]};const lessonIds=(lessons??[]).map(l=>l.id);
 const{data:completed}=lessonIds.length?await supabase.from("lesson_progress").select("lesson_id").eq("user_id",userId).in("lesson_id",lessonIds).not("completed_at","is",null):{data:[]};
 const total=lessonIds.length||totalLessons;const percent=total?Math.min(100,Math.round(((completed??[]).length/total)*100)):0;
 const{error:enrollError}=await supabase.from("course_enrollments").update({progress_percent:percent,status:percent===100?"completed":"in_progress",completed_at:percent===100?now:null}).eq("user_id",userId).eq("course_id",courseId);
 setBusy(false);setMessage(enrollError?"Lesson saved. Course summary will refresh when you return to the curriculum.":"Lesson completed. Your course progress has been updated.");router.refresh();
 }
 return <div className="cv-learning-action"><button type="button" onClick={complete} disabled={busy||alreadyCompleted}>{busy?"Saving…":alreadyCompleted?"Completed":"Mark lesson complete"}</button>{message?<p role="status">{message}</p>:null}{alreadyCompleted?<Link href={nextLessonHref}>Continue learning →</Link>:null}</div>;
}
