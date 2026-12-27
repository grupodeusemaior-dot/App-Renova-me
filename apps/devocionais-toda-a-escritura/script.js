const $=id=>document.getElementById(id);
let chapters=[],filter="Todos",current=0,fontSize=1.28,followingToday=false,lastDailyDate=null,dailyTimer=null;
const DAILY_START=new Date(2026,10,2);
function dayNumber(date){return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)}
function dailyIndex(total,date=new Date()){return total?((Math.max(0,dayNumber(date)-dayNumber(DAILY_START)))%total):0}
function dateKey(){const date=new Date();return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`}
function renderTodayCard(){const item=chapters[dailyIndex(chapters.length)];if(!item)return;$("todayTitle").textContent=item.titulo;$("todayReference").textContent=item.referencia||item.testamento||""}
function scheduleDailyRefresh(){clearTimeout(dailyTimer);const now=new Date();const next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,2);dailyTimer=setTimeout(()=>refreshForNewDay(true),Math.max(1000,next-now))}
function refreshForNewDay(force=false){if(!chapters.length||document.hidden)return;const today=dateKey();if(!force&&lastDailyDate===today)return;lastDailyDate=today;renderTodayCard();if(followingToday&&$("readerView")&&!$("readerView").hidden)openChapter(dailyIndex(chapters.length)+1,true);scheduleDailyRefresh()}
const fontSaved=Number(localStorage.getItem("todaEscrituraFont"));
if(fontSaved>=0.95&&fontSaved<=2.1)fontSize=fontSaved;
document.documentElement.style.setProperty("--reading",fontSize+"rem");

async function init(){
 try{
  const r=await fetch("./dados/devocionais_toda_a_escritura.json");
  const data=await r.json();chapters=data.capitulos;
  renderList();
  lastDailyDate=dateKey();renderTodayCard();scheduleDailyRefresh();
  if(!window.Capacitor?.isNativePlatform?.() && "serviceWorker" in navigator)navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
 }catch(e){$("chapterList").innerHTML='<p class="empty">Não foi possível carregar as reflexões. Verifique sua conexão e atualize a página.</p>'}
}
function renderList(){
 const q=$("search").value.trim().toLocaleLowerCase("pt-BR");
 const found=chapters.filter(c=>(filter==="Todos"||c.testamento===filter)&&(!q||(`${c.numero} ${c.titulo} ${c.referencia} ${c.testamento}`).toLocaleLowerCase("pt-BR").includes(q)));
 $("countLabel").textContent=`${found.length} ${found.length===1?"reflexão":"reflexões"}`;
 $("chapterList").innerHTML="";
 if(!found.length){$("chapterList").innerHTML='<p class="empty">Nenhuma reflexão encontrada. Tente outra palavra.</p>';return}
 const frag=document.createDocumentFragment();
 found.forEach(c=>{
  const b=document.createElement("button");b.className="chapter-card";b.type="button";
  b.innerHTML=`<span class="chapter-no">${c.numero}</span><span><strong></strong><small></small></span><span class="chapter-arrow">›</span>`;
  b.querySelector("strong").textContent=c.titulo;b.querySelector("small").textContent=c.referencia;
  b.addEventListener("click",()=>openChapter(c.numero));frag.appendChild(b);
 });
 $("chapterList").appendChild(frag);
}
function openChapter(num,fromDaily=false){
 current=num-1;followingToday=fromDaily;const c=chapters[current];
 $("homeView").hidden=true;$("readerView").hidden=false;$("moduleHomeLink").hidden=true;
 $("testamentLabel").textContent=c.testamento;$("numberLabel").textContent=`REFLEXÃO ${c.numero} DE 565`;
 $("chapterTitle").textContent=c.titulo;$("chapterReference").textContent=c.referencia;
 const content=$("chapterText");content.innerHTML="";
 (c.reflexao||[]).forEach(p=>{const el=document.createElement("p");el.textContent=p;content.appendChild(el)});
 $("prevBtn").disabled=current===0;$("nextBtn").disabled=current===chapters.length-1;
 window.scrollTo({top:0,behavior:"smooth"});
}
function back(){ $("readerView").hidden=true;$("homeView").hidden=false;$("moduleHomeLink").hidden=false;renderList();window.scrollTo({top:0,behavior:"smooth"})}
function changeFont(delta){fontSize=Math.max(.95,Math.min(2.1,Math.round((fontSize+delta)*100)/100));document.documentElement.style.setProperty("--reading",fontSize+"rem");localStorage.setItem("todaEscrituraFont",fontSize)}
$("search").addEventListener("input",renderList);
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderList()}));
$("backBtn").addEventListener("click",back);
$("fontDown").addEventListener("click",()=>changeFont(-.1));$("fontUp").addEventListener("click",()=>changeFont(.1));
$("prevBtn").addEventListener("click",()=>{if(current>0)openChapter(current)});
$("nextBtn").addEventListener("click",()=>{if(current<chapters.length-1)openChapter(current+2)});
$("todayButton").addEventListener("click",()=>openChapter(dailyIndex(chapters.length)+1,true));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshForNewDay()});
window.addEventListener("focus",()=>refreshForNewDay());
init();