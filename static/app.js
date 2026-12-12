const $ = (id) => document.getElementById(id);
const pageNames = {dashboard:"Dashboard",checker:"Smart Scam Checker",url:"URL Scanner",screenshot:"Screenshot Detector",internship:"Internship Checker",awareness:"Awareness Zone",quiz:"Cyber Quiz",before:"Before You Click",alerts:"Campus Alert Board",help:"Emergency Help"};
function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===id));
  $("pageTitle").textContent=pageNames[id]||"SCAMSHIELD";
  document.querySelector(".sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
$("menuToggle").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));

function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderResult(target,data){
  const el=$(target); el.classList.remove("hidden");
  const riskClass=data.risk==="High Risk"?"high":data.risk==="Suspicious"?"mid":"low";
  el.innerHTML=`<div class="result-head"><div class="risk ${riskClass}">${escapeHtml(data.risk)}</div><div class="score">${data.score}/100</div></div><p>${escapeHtml(data.summary)}</p><div class="findings">${(data.findings||[]).map(f=>`<div class="finding"><strong>${escapeHtml(f.title)}</strong><p>${escapeHtml(f.detail)}</p></div>`).join("")}</div><p><b>Reminder:</b> This is an educational pattern checker, not a guarantee or a professional security verdict.</p>`;
}
async function postJSON(url,payload){
  const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  if(!res.ok) throw new Error("The server returned an error. Check that Flask is running.");
  return res.json();
}
async function analyseInto(text,target,endpoint="analyse",field="text"){
  if(!text.trim()){alert("Please enter some text first.");return;}
  try{const data=await postJSON("/api/"+endpoint,{[field]:text});renderResult(target,data);}
  catch(e){alert(e.message);}
}
$("messageInput").addEventListener("input",()=>{$("charCount").textContent=$("messageInput").value.length+" / 5000";});
$("analyseBtn").addEventListener("click",()=>analyseInto($("messageInput").value,"messageResult"));
$("sampleMessage").addEventListener("click",()=>{$("messageInput").value="Congratulations! You have been selected for a high-paying internship. Pay a registration fee of Rs 499 immediately to confirm your seat. Share your OTP to complete verification."; $("charCount").textContent=$("messageInput").value.length+" / 5000";});
$("clearMessage").addEventListener("click",()=>{$("messageInput").value="";$("messageResult").classList.add("hidden");$("charCount").textContent="0 / 5000";});
$("scanUrlBtn").addEventListener("click",()=>analyseInto($("urlInput").value,"urlResult","url","url"));
$("sampleUrl").addEventListener("click",()=>{$("urlInput").value="http://bank-login-secure-update.example.com/verify";});
$("internBtn").addEventListener("click",()=>analyseInto($("internInput").value,"internResult"));
$("internSample").addEventListener("click",()=>{$("internInput").value="Congratulations! You are selected for a work from home internship with high salary. Pay a registration fee immediately to confirm your seat.";});

$("ocrBtn").addEventListener("click",async()=>{
  const file=$("imageInput").files[0];
  if(!file){alert("Choose a screenshot first.");return;}
  if(!window.Tesseract){alert("OCR library did not load. Check your internet connection.");return;}
  $("ocrStatus").textContent="Extracting text in your browser... please wait.";
  try{
    const result=await Tesseract.recognize(file,"eng");
    const text=result.data.text||"";
    $("ocrText").value=text;
    $("ocrStatus").textContent=text.trim()?"Text extracted. Analysing warning signs...":"No readable text was found.";
    if(text.trim()) await analyseInto(text,"ocrResult");
  }catch(e){$("ocrStatus").textContent="OCR could not process this image. Try a clearer screenshot.";}
});

async function loadContent(){
  try{
    const data=await (await fetch("/api/content")).json();
    $("awarenessGrid").innerHTML=data.awareness.map(a=>`<article class="content-card"><span class="tag">AWARENESS GUIDE</span><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.description)}</p><ul>${a.tips.map(t=>`<li>${escapeHtml(t)}</li>`).join("")}</ul></article>`).join("");
    $("alertGrid").innerHTML=data.alerts.map(a=>`<article class="content-card"><span class="tag">${escapeHtml(a.tag)}</span><h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.description)}</p></article>`).join("");
    quizQuestions=data.quiz; startQuiz();
  }catch(e){console.error(e);}
}
let quizQuestions=[],quizIndex=0,quizScore=0,answered=false;
function startQuiz(){quizIndex=0;quizScore=0;renderQuiz();}
function renderQuiz(){
  if(quizIndex>=quizQuestions.length){
    $("quizContent").innerHTML=`<span class="tag">QUIZ COMPLETE</span><h3>Your score: ${quizScore} / ${quizQuestions.length}</h3><p class="muted">${quizScore===quizQuestions.length?"Excellent! You identified every safest response.":"Good effort. Review the explanations and try again to improve your awareness."}</p><button class="btn primary" id="retryQuiz">Try again ↻</button>`;
    $("retryQuiz").addEventListener("click",startQuiz);return;
  }
  const q=quizQuestions[quizIndex];answered=false;
  $("quizContent").innerHTML=`<span class="tag">QUESTION ${quizIndex+1} OF ${quizQuestions.length}</span><h3>${escapeHtml(q.question)}</h3><div>${q.options.map((o,i)=>`<button class="quiz-option" data-answer="${i}">${escapeHtml(o)}</button>`).join("")}</div><div id="quizFeedback"></div>`;
  document.querySelectorAll("[data-answer]").forEach(btn=>btn.addEventListener("click",()=>{
    if(answered)return;answered=true;const correct=Number(btn.dataset.answer)===q.answer;if(correct)quizScore++;
    document.querySelectorAll("[data-answer]").forEach(b=>b.disabled=true);
    $("quizFeedback").innerHTML=`<div class="quiz-feedback">${correct?"✓ Correct!":"Not quite."} ${escapeHtml(q.explanation)}<br><br><button class="btn secondary" id="nextQuestion">${quizIndex===quizQuestions.length-1?"See result":"Next question →"}</button></div>`;
    $("nextQuestion").addEventListener("click",()=>{quizIndex++;renderQuiz();});
  }));
}
$("resetChecklist").addEventListener("click",()=>document.querySelectorAll(".checklist input").forEach(c=>c.checked=false));
loadContent();
