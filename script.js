const $ = id => document.getElementById(id);
const KEY = "attendease_v1";
const today = new Date().toISOString().slice(0,10);
let state = JSON.parse(localStorage.getItem(KEY) || "null") || {
 user:null,
 attendance:[
  {id:1,subject:"Introduction to Data Structures",date:"2026-12-08",status:"Present",faculty:"Mrs. Sharma"},
  {id:2,subject:"Database Management Systems",date:"2026-12-07",status:"Present",faculty:"Mr. Verma"},
  {id:3,subject:"Operating Systems",date:"2026-12-06",status:"Absent",faculty:"Mrs. Kapoor"},
  {id:4,subject:"Object Oriented Programming",date:"2026-12-05",status:"Present",faculty:"Mr. Singh"},
  {id:5,subject:"Computer Networks",date:"2026-12-04",status:"Present",faculty:"Mrs. Sharma"}
 ],
 queries:[
  {id:1,subject:"Attendance not updated",message:"I was present in the DBMS lecture, but the record shows absent. Could you please check?",student:"Aarav Mehta",date:"2026-12-08",status:"Open",reply:""},
  {id:2,subject:"Correction request",message:"Please verify my attendance for the last practical session.",student:"Riya Sharma",date:"2026-12-06",status:"Resolved",reply:"The record has been checked and corrected. Thank you for informing us."}
 ]
};
let queryFilter="all";
function save(){localStorage.setItem(KEY,JSON.stringify(state));}
function initials(name){return (name||"User").trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300);}
function signedIn(){return !!state.user;}
function applyUser(){
 const u=state.user;if(!u)return;
 $("sideName").textContent=u.name;$("sideRole").textContent=u.role==="teacher"?"Teacher":"Student";
 $("sideAvatar").textContent=initials(u.name);$("topAvatar").textContent=initials(u.name);$("topName").textContent=u.name;
 $("heroName").textContent=u.name.split(" ")[0];$("quickQueryTitle").textContent=u.role==="teacher"?"Review student queries":"Raise a query";
 $("newQueryBtn").classList.toggle("hidden",u.role==="teacher");
}
function showPage(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
 $(page+"Page").classList.remove("hidden");
 document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
 $("pageTitle").textContent=page==="dashboard"?"Dashboard":page==="attendance"?"Attendance":"Student Queries";
 if(page==="dashboard")renderDashboard();if(page==="attendance")renderAttendance();if(page==="queries")renderQueries();
}
function counts(){const total=state.attendance.length,present=state.attendance.filter(x=>x.status==="Present").length,absent=total-present;return {total,present,absent,rate:total?Math.round(present/total*100):0};}
function renderDashboard(){
 const c=counts();$("totalClasses").textContent=c.total;$("presentCount").textContent=c.present;$("absentCount").textContent=c.absent;$("attendanceRate").textContent=c.rate+"%";$("ringValue").textContent=c.rate+"%";$("legendPresent").textContent=c.present;$("legendAbsent").textContent=c.absent;
 $("progressRing").style.background=`conic-gradient(#4568e8 ${c.rate*3.6}deg,#edf0f6 0deg)`;
 $("attendanceMessage").textContent=c.rate>=75?"Great work! Keep maintaining your attendance.":c.total?"Keep an eye on your attendance and attend upcoming classes.":"Add attendance records to see your progress.";
 const rows=[...state.attendance].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);$("recentAttendance").innerHTML=tableHTML(rows,false);
 $("queryCount").textContent=state.queries.filter(q=>q.status==="Open").length;
}
function tableHTML(rows,actions){
 if(!rows.length)return '<div class="empty"><b>No attendance records yet</b>Add a record to get started.</div>';
 return `<table><thead><tr><th>SUBJECT</th><th>DATE</th><th>FACULTY</th><th>STATUS</th>${actions?'<th>ACTION</th>':''}</tr></thead><tbody>${rows.map(r=>`<tr><td class="subject-cell">${esc(r.subject)}</td><td>${formatDate(r.date)}</td><td>${esc(r.faculty||"—")}</td><td><span class="status ${r.status}">${r.status}</span></td>${actions?`<td><button class="small-btn delete-record" data-id="${r.id}">Delete</button></td>`:""}</tr>`).join("")}</tbody></table>`;
}
function renderAttendance(){
 const q=$("attendanceSearch").value.toLowerCase(),f=$("attendanceFilter").value;
 let rows=[...state.attendance].filter(r=>r.subject.toLowerCase().includes(q)&&(f==="all"||r.status===f)).sort((a,b)=>b.date.localeCompare(a.date));
 $("attendanceTable").innerHTML=tableHTML(rows,state.user.role==="teacher");
 document.querySelectorAll(".delete-record").forEach(b=>b.onclick=()=>{state.attendance=state.attendance.filter(r=>r.id!==Number(b.dataset.id));save();renderAttendance();toast("Attendance record deleted");});
 $("addAttendanceBtn").classList.toggle("hidden",state.user.role!=="teacher");
}
function renderQueries(){
 $("queryCount").textContent=state.queries.filter(q=>q.status==="Open").length;
 const list=state.queries.filter(q=>queryFilter==="all"||q.status===queryFilter).filter(q=>state.user.role==="teacher"||q.student===state.user.name);
 $("queryList").innerHTML=list.length?list.sort((a,b)=>b.id-a.id).map(q=>`<article class="query-card"><div class="query-card-head"><div><h3>${esc(q.subject)}</h3><p>${esc(q.message)}</p></div><span class="status ${q.status}">${q.status}</span></div><div class="query-meta"><span>◉ ${esc(q.student)}</span><span>◷ ${formatDate(q.date)}</span></div>${q.reply?`<div class="reply-box"><b>Teacher response</b><p>${esc(q.reply)}</p></div>`:""}${state.user.role==="teacher"&&q.status==="Open"?`<div class="query-actions"><button class="small-btn reply-query" data-id="${q.id}">Reply & resolve</button></div>`:""}</article>`).join(""):'<div class="panel empty"><b>No queries found</b>There are no queries in this section.</div>';
 document.querySelectorAll(".reply-query").forEach(b=>b.onclick=()=>{$("replyId").value=b.dataset.id;$("replyText").value="";openModal("replyModal");});
}
function formatDate(d){if(!d)return "—";return new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function openModal(id){$(id).classList.remove("hidden");}
function closeModal(id){$(id).classList.add("hidden");}
function init(){
 $("todayText").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
 if(!signedIn()){$("loginView").classList.remove("hidden");document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));document.querySelector(".topbar").classList.add("hidden");document.querySelector(".sidebar").classList.add("hidden");}
 else{ $("loginView").classList.add("hidden");document.querySelector(".topbar").classList.remove("hidden");document.querySelector(".sidebar").classList.remove("hidden");applyUser();showPage("dashboard");}
}
$("loginBtn").onclick=()=>{const name=$("loginName").value.trim();if(!name){toast("Please enter your name");return;}state.user={name,role:$("loginRole").value};save();document.querySelector(".sidebar").classList.remove("hidden");document.querySelector(".topbar").classList.remove("hidden");$("loginView").classList.add("hidden");applyUser();showPage("dashboard");};
$("logoutBtn").onclick=()=>{state.user=null;save();location.reload();};
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>showPage(b.dataset.page));
document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>showPage(b.dataset.goto));
$("addAttendanceBtn").onclick=()=>{$("dateInput").value=today;openModal("attendanceModal");};
$("attendanceForm").onsubmit=e=>{e.preventDefault();state.attendance.push({id:Date.now(),subject:$("subjectInput").value.trim(),date:$("dateInput").value,status:$("statusInput").value,faculty:$("facultyInput").value.trim()});save();e.target.reset();closeModal("attendanceModal");renderAttendance();toast("Attendance record saved");};
$("newQueryBtn").onclick=()=>{if(state.user.role==="teacher")return;openModal("queryModal");};
$("queryForm").onsubmit=e=>{e.preventDefault();state.queries.push({id:Date.now(),subject:$("querySubject").value.trim(),message:$("queryMessage").value.trim(),student:state.user.name,date:today,status:"Open",reply:""});save();e.target.reset();closeModal("queryModal");renderQueries();toast("Your query has been submitted");};
$("replyForm").onsubmit=e=>{e.preventDefault();const q=state.queries.find(x=>x.id===Number($("replyId").value));if(q){q.reply=$("replyText").value.trim();q.status="Resolved";save();}closeModal("replyModal");renderQueries();toast("Response sent and query resolved");};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.onclick=e=>{if(e.target===m)closeModal(m.id);});
$("attendanceSearch").oninput=renderAttendance;$("attendanceFilter").onchange=renderAttendance;
document.querySelectorAll("[data-qfilter]").forEach(b=>b.onclick=()=>{queryFilter=b.dataset.qfilter;document.querySelectorAll("[data-qfilter]").forEach(x=>x.classList.toggle("active",x===b));renderQueries();});
$("userPill").onclick=()=>toast("Signed in as "+state.user.name+" ("+state.user.role+")");
init();
