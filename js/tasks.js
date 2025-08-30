// Task page logic
document.addEventListener("DOMContentLoaded", () => {
  const listEl = byId("taskList");
  const dialog = byId("taskDialog");
  const form = byId("taskForm");
  const modalTitle = byId("modalTitle");
  const editingId = byId("editingId");

  const inputs = {
    name: byId("taskName"),
    duration: byId("taskDuration"),
    difficulty: byId("taskDifficulty"),
    locationIndoor: document.getElementById("locIn"),
    locationOutdoor: document.getElementById("locOut"),
    help: byId("taskHelp"),
    materials: byId("taskMaterials"),
    materialsList: byId("taskMaterialsList"),
  };
  const materialsRow = byId("materialsRow");

  const filters = {
    search: byId("searchInput"),
    diff: byId("filterDifficulty"),
    loc: byId("filterLocation"),
    help: byId("filterHelp"),
    mats: byId("filterMaterials"),
  };

  function updateStats(){
    const s = getStats();
    byId("statTotal").textContent = s.total;
    byId("statCompleted").textContent = s.completed;
    byId("statPercent").textContent = s.percent + "%";
    byId("progressBar").style.width = s.percent + "%";
  }

  function render(){
    updateStats();
    const tasks = loadTasks();
    const q = (filters.search.value || "").toLowerCase();
    const diff = filters.diff.value;
    const loc = filters.loc.value;
    const help = filters.help.value;
    const mats = filters.mats.value;

    const filtered = tasks.filter(t => {
      if (q){
        const hay = (t.name + " " + (t.materialsList||"")).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (diff && String(t.difficulty) !== diff) return false;
      if (loc && t.location !== loc) return false;
      if (help && (help === "yes" ? !t.needsHelp : t.needsHelp)) return false;
      if (mats && (mats === "yes" ? !t.materialsNeeded : t.materialsNeeded)) return false;
      return true;
    });

    listEl.innerHTML = "";
    if (filtered.length === 0){
      listEl.appendChild(el("div",{class:"card"},[document.createTextNode("Geen taken gevonden. Voeg er één toe!")]));
      return;
    }

    for (const t of filtered){
      const chk = el("input",{type:"checkbox", checked: t.completed? "checked": null, oninput:()=>toggleCompleted(t.id, chk.checked)});
      chk.setAttribute("aria-label","Taak afvinken");

      const title = el("div",{class:"title"},[document.createTextNode(t.name)]);

      const badges = el("div",{class:"badges"},[
        badge("Duur", formatMinutes(Number(t.duration)||0), "yellow"),
        badge("Moeilijkheid", String(t.difficulty), "blue"),
        badge("Locatie", t.location === "indoor" ? "Binnen" : "Buiten"),
        badge("Hulp", t.needsHelp ? "Ja" : "Nee"),
        badge("Materialen", t.materialsNeeded ? (t.materialsList || "Ja") : "Nee"),
      ]);

      const actions = el("div",{class:"actions"},[
        buttonSmall(iconEdit()+" Bewerken", ()=>openEdit(t.id)),
        buttonSmall(iconTrash()+" Verwijderen", ()=>removeTask(t.id), "small-danger")
      ]);

      const item = el("div",{class:"task-item"},[
        chk, el("div",{},[title, badges]), actions
      ]);
      listEl.appendChild(item);
    }
  }

  function badge(label, value, color){
    const b = el("span",{class:"badge"+(color? " "+color:"")},[
      el("span",{class:"kicker"}, [document.createTextNode(label)]),
      document.createTextNode(" "+value)
    ]);
    return b;
  }

  function buttonSmall(text, onClick, extra){
    return el("button",{class:"small-btn"+(extra? " "+extra:""), onclick:onClick},[document.createTextNode(text)])
  }

  function openCreate(){
    modalTitle.textContent = "Nieuwe taak";
    editingId.value = "";
    form.reset();
    inputs.locationIndoor.checked = true;
    materialsRow.style.display = "none";
    dialog.showModal();
  }

  function openEdit(id){
    const tasks = loadTasks();
    const t = tasks.find(x=>x.id===id);
    if (!t) return;
    modalTitle.textContent = "Taak bewerken";
    editingId.value = t.id;
    inputs.name.value = t.name;
    inputs.duration.value = String(t.duration||60);
    inputs.difficulty.value = String(t.difficulty||3);
    (t.location==="outdoor" ? inputs.locationOutdoor : inputs.locationIndoor).checked = true;
    inputs.help.checked = !!t.needsHelp;
    inputs.materials.checked = !!t.materialsNeeded;
    inputs.materialsList.value = t.materialsList || "";
    materialsRow.style.display = inputs.materials.checked ? "" : "none";
    dialog.showModal();
  }

  function removeTask(id){
    if (!confirm("Weet je zeker dat je deze taak wilt verwijderen?")) return;
    const tasks = loadTasks().filter(t=>t.id!==id);
    saveTasks(tasks);

    // also remove from assignments if present
    const assign = loadAssignments();
    for (const [taskId, date] of Object.entries(assign)){
      if (taskId === id) delete assign[taskId];
    }
    saveAssignments(assign);

    render();
  }

  function toggleCompleted(id, checked){
    const tasks = loadTasks();
    const t = tasks.find(x=>x.id===id);
    if (!t) return;
    t.completed = !!checked;
    saveTasks(tasks);
    updateStats();
  }

  function handleSave(){
    const id = editingId.value || uid();
    const name = inputs.name.value.trim();
    if (!name) return;

    const task = {
      id,
      name,
      duration: Number(inputs.duration.value || 60),
      difficulty: Number(inputs.difficulty.value || 3),
      location: (inputs.locationOutdoor.checked ? "outdoor" : "indoor"),
      needsHelp: !!inputs.help.checked,
      materialsNeeded: !!inputs.materials.checked,
      materialsList: inputs.materials.checked ? (inputs.materialsList.value||"") : "",
      completed: false
    };

    const tasks = loadTasks();
    const idx = tasks.findIndex(t=>t.id===id);
    if (idx>=0) tasks[idx] = task; else tasks.push(task);
    saveTasks(tasks);

    dialog.close();
    render();
  }

  // Events
  byId("openCreate").addEventListener("click", openCreate);
  byId("saveTask").addEventListener("click", (e)=>{ e.preventDefault(); handleSave(); });
  inputs.materials.addEventListener("input", ()=>{
    materialsRow.style.display = inputs.materials.checked ? "" : "none";
  });

  filters.search.addEventListener("input", render);
  filters.diff.addEventListener("change", render);
  filters.loc.addEventListener("change", render);
  filters.help.addEventListener("change", render);
  filters.mats.addEventListener("change", render);

  render();
});
