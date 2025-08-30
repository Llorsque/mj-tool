// Shared state & storage
const STORAGE_TASKS = "ikeaTasks_v1";
const STORAGE_ASSIGN = "ikeaTaskAssign_v1";
const STORAGE_CONFIRM = "ikeaConfirmDays_v1";

function uid(){
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function loadTasks(){
  return JSON.parse(localStorage.getItem(STORAGE_TASKS) || "[]");
}
function saveTasks(tasks){
  localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasks));
}

function loadAssignments(){
  return JSON.parse(localStorage.getItem(STORAGE_ASSIGN) || "{}");
}
function saveAssignments(map){
  localStorage.setItem(STORAGE_ASSIGN, JSON.stringify(map));
}

function loadConfirmedDays(){
  return JSON.parse(localStorage.getItem(STORAGE_CONFIRM) || "[]");
}
function saveConfirmedDays(arr){
  localStorage.setItem(STORAGE_CONFIRM, JSON.stringify(arr));
}

function getStats(){
  const tasks = loadTasks();
  const total = tasks.length;
  const completed = tasks.filter(t => !!t.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed/total)*100);
  return { total, completed, percent };
}

function formatMinutes(mins){
  if (!mins) return "—";
  if (mins < 60) return mins + " min";
  const h = Math.floor(mins/60);
  const m = mins % 60;
  return m ? `${h} u ${m} min` : `${h} u`;
}

function mondayOfWeek(d = new Date()){
  const day = d.getDay(); // 0 Sun - 6 Sat
  const diff = (day === 0 ? -6 : 1) - day; // move to Monday
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  monday.setHours(0,0,0,0);
  return monday;
}

function ymd(dt){
  const y = dt.getFullYear();
  const m = String(dt.getMonth()+1).padStart(2,"0");
  const d = String(dt.getDate()).padStart(2,"0");
  return `${y}-${m}-${d}`;
}

function addDays(date, n){
  const d = new Date(date);
  d.setDate(d.getDate()+n);
  return d;
}

function byId(id){ return document.getElementById(id); }

function el(tag, attrs={}, children=[]){
  const e = document.createElement(tag);
  for (const [k,v] of Object.entries(attrs)){
    if (k === "class") e.className = v;
    else if (k === "dataset") Object.assign(e.dataset, v);
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  for (const c of [].concat(children)) if (c) e.appendChild(c);
  return e;
}

function iconCheck(){return "✓"}
function iconEdit(){return "✎"}
function iconTrash(){return "🗑"}
function iconLock(){return "🔒"}
function iconUnlock(){return "🔓"}
