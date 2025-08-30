// Planning page logic (Drag & Drop)
document.addEventListener("DOMContentLoaded", () => {
  const weekGrid = byId("weekGrid");
  const backlogList = byId("backlogList");
  const weekLabel = byId("weekLabel");
  const searchInput = byId("backlogSearch");
  const btnPrev = byId("prevWeek");
  const btnNext = byId("nextWeek");

  let weekStart = mondayOfWeek(new Date());

  function weekRangeLabel(d0){
    const d6 = addDays(d0,6);
    const f = (d)=> new Intl.DateTimeFormat('nl-NL',{day:'2-digit',month:'2-digit'}).format(d);
    return `Week van ${f(d0)} t/m ${f(d6)}`;
  }

  function render(){
    weekLabel.textContent = weekRangeLabel(weekStart);

    // Render backlog (unscheduled tasks only), filterable
    renderBacklog();

    // Render week columns
    weekGrid.innerHTML = "";
    const confirmed = new Set(loadConfirmedDays());
    for (let i=0;i<7;i++){
      const date = addDays(weekStart,i);
      const dateStr = ymd(date);
      const header = el("div",{class:"day-header"},[
        el("div",{class:"day-title"},[document.createTextNode(
          new Intl.DateTimeFormat('nl-NL',{weekday:'long'}).format(date) + " " +
          new Intl.DateTimeFormat('nl-NL',{day:'2-digit',month:'2-digit'}).format(date)
        )]),
        el("div",{class:"small"},[document.createTextNode(totalDurationLabelForDay(dateStr))]),
        el("div",{class:"day-controls"},[
          el("button",{class:"small-btn", onclick:()=>clearDay(dateStr)},[document.createTextNode("Leegmaken")]),
          confirmed.has(dateStr)
            ? el("button",{class:"small-btn", onclick:()=>toggleConfirm(dateStr), title:"Ontgrendel"},[document.createTextNode(iconUnlock()+" Ontgrendel")])
            : el("button",{class:"small-btn", onclick:()=>toggleConfirm(dateStr), title:"Bevestig dag"},[document.createTextNode(iconCheck()+" Bevestig dag")])
        ])
      ]);

      const dropzone = el("div",{class:"dropzone", dataset:{date:dateStr}});
      dropzone.addEventListener("dragover", (e)=>{
        e.preventDefault();
        if (confirmed.has(dateStr)) return; // locked
      });
      dropzone.addEventListener("drop", (e)=>{
        e.preventDefault();
        if (confirmed.has(dateStr)) return;
        const taskId = e.dataTransfer.getData("text/taskid");
        if (!taskId) return;
        assignTask(taskId, dateStr);
        render(); // re-render all
      });

      const col = el("section",{class:"day-col"+(confirmed.has(dateStr)?" confirmed":""), dataset:{date:dateStr}},[header, dropzone]);
      if (confirmed.has(dateStr)) col.classList.add("locked");

      // fill with tiles
      const tasksForDay = scheduledTasksFor(dateStr);
      if (tasksForDay.length === 0){
        dropzone.dataset.empty = "true";
      } else {
        dropzone.dataset.empty = "false";
        for (const t of tasksForDay){
          dropzone.appendChild(tile(t, {inDay: dateStr}));
        }
      }

      weekGrid.appendChild(col);
    }
  }

  function totalDurationLabelForDay(dateStr){
    const tasks = scheduledTasksFor(dateStr);
    const total = tasks.reduce((sum,t)=> sum + (Number(t.duration)||0), 0);
    return total ? ("Totaal: " + formatMinutes(total)) : "";
  }

  function scheduledTasksFor(dateStr){
    const tasks = loadTasks();
    const assign = loadAssignments();
    const ids = Object.entries(assign).filter(([id,d])=>d===dateStr).map(([id])=>id);
    return ids.map(id => tasks.find(t=>t.id===id)).filter(Boolean);
  }

  function renderBacklog(){
    const q = (searchInput.value || "").toLowerCase();
    backlogList.innerHTML = "";
    const tasks = loadTasks();
    const assign = loadAssignments();
    const assignedIds = new Set(Object.keys(assign));

    const backlogTasks = tasks.filter(t => !assignedIds.has(t.id));
    const filtered = backlogTasks.filter(t => {
      const hay = (t.name + " " + (t.materialsList||"")).toLowerCase();
      if (!q) return true;
      return hay.includes(q);
    });

    if (filtered.length === 0){
      backlogList.appendChild(el("div",{class:"card"},[document.createTextNode("Geen backlog taken (alles ingepland).")])) ;
      return;
    }

    for (const t of filtered){
      backlogList.appendChild(tile(t, {inBacklog:true}));
    }
  }

  function tile(task, ctx={}){
    const t = task;
    const header = el("div",{class:"tile-header"},[
      el("div",{class:"tile-title"},[document.createTextNode(t.name)]),
      el("label",{class:"small"},[
        el("input",{type:"checkbox", checked: t.completed? "checked": null, oninput:(e)=>toggleCompleted(t.id,e.target.checked)}),
        document.createTextNode(" Gereed")
      ])
    ]);

    const tags = el("div",{class:"tile-tags"},[
      chip(formatMinutes(Number(t.duration)||0)),
      chip("Moeilijkheid "+t.difficulty),
      chip(t.location==="indoor"?"Binnen":"Buiten"),
      chip(t.needsHelp?"Hulp: ja":"Hulp: nee"),
      chip(t.materialsNeeded ? (t.materialsList||"Materialen") : "Geen materialen")
    ]);

    const actions = el("div",{class:"tile-actions"},[
      ctx.inDay ? el("button",{class:"small-btn small-danger", onclick:()=>unassign(t.id)},[document.createTextNode(iconTrash()+" Verwijder uit dag")]) : null
    ]);

    const tileEl = el("div",{class:"tile", draggable:"true"} ,[
      header, tags, actions
    ]);
    tileEl.addEventListener("dragstart", (e)=>{
      tileEl.classList.add("dragging");
      e.dataTransfer.setData("text/taskid", t.id);
    });
    tileEl.addEventListener("dragend", ()=> tileEl.classList.remove("dragging"));

    return tileEl;
  }

  function chip(text){ return el("span",{class:"badge"},[document.createTextNode(text)]) }

  function toggleCompleted(id, checked){
    const tasks = loadTasks();
    const t = tasks.find(x=>x.id===id);
    if (!t) return;
    t.completed = !!checked;
    saveTasks(tasks);
  }

  function assignTask(taskId, dateStr){
    // only one day at a time: remove prior assignment
    const assign = loadAssignments();
    assign[taskId] = dateStr;
    saveAssignments(assign);
  }

  function unassign(taskId){
    const assign = loadAssignments();
    delete assign[taskId];
    saveAssignments(assign);
    render();
  }

  function clearDay(dateStr){
    const confirmed = new Set(loadConfirmedDays());
    if (confirmed.has(dateStr)) return;
    const assign = loadAssignments();
    for (const [id,d] of Object.entries(assign)){
      if (d === dateStr) delete assign[id];
    }
    saveAssignments(assign);
    render();
  }

  function toggleConfirm(dateStr){
    const arr = loadConfirmedDays();
    const i = arr.indexOf(dateStr);
    if (i>=0) arr.splice(i,1); else arr.push(dateStr);
    saveConfirmedDays(arr);
    render();
  }

  // Navigation
  btnPrev.addEventListener("click",()=>{ weekStart = addDays(weekStart,-7); render(); });
  btnNext.addEventListener("click",()=>{ weekStart = addDays(weekStart, 7); render(); });
  searchInput.addEventListener("input", render);

  render();
});
