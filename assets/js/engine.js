/* ==========================================================================
   SISR Academy — Game Engine (XP, Levels, Badges, Missions, Storage)
   ========================================================================== */
const SISR = (()=>{
  const STORAGE_KEY = 'sisr_academy_v1';

  // Default state
  const defaultState = {
    xp: 0,
    level: 1,
    completedExercises: [],   // array of exercise ids
    completedGames: {},       // gameId -> bestScore
    badges: [],               // array of badge ids
    missions: {
      active: [],             // mission ids currently active
      completed: []           // mission ids completed
    },
    skills: {                 // skill id -> progress (0-100)
      reseaux: 0,
      systemes: 0,
      securite: 0,
      scripting: 0,
      exploitation: 0
    },
    theme: 'dark',
    username: 'Admin',
    lastPlayed: Date.now()
  };

  let state = {...defaultState};

  // XP per level: level * 500
  const xpForLevel = (lvl)=> lvl * 500;

  // Badges definitions
  const badges = [
    {id:'first_steps', name:'Premiers pas', icon:'🚀', desc:'Termine ton premier exercice', xp:50},
    {id:'network_novice', name:'Novice Réseau', icon:'🌐', desc:'Termine 3 exercices Réseau', xp:100},
    {id:'linux_master', name:'Maître Linux', icon:'🐧', desc:'Termine 3 exercices Système', xp:150},
    {id:'sec_guardian', name:'Gardien Sécurité', icon:'🔐', desc:'Termine 3 exercices Sécurité', xp:200},
    {id:'script_king', name:'Roi du Script', icon:'💻', desc:'Termine 3 exercices Scripting', xp:200},
    {id:'subnet_god', name:'Dieu du Subnet', icon:'🧮', desc:'Score 100% au quiz Subnet Sprint', xp:300},
    {id:'terminal_hacker', name:'Terminal Hacker', icon:'💀', desc:'Termine le jeu Terminal', xp:250},
    {id:'mission_complete', name:'Agent SISR', icon:'🎖️', desc:'Termine une mission complète', xp:500},
    {id:'quiz_perfect', name:'Parfait', icon:'💎', desc:'10/10 au quiz final', xp:400},
    {id:'streak_7', name:'Série de 7', icon:'🔥', desc:'7 exercices terminés', xp:250}
  ];

  // Missions definitions
  const missions = [
    {
      id:'m1', title:'Installer le premier serveur', category:'systemes',
      desc:'Déploie et configure un serveur Windows ou Linux de base.',
      objectives:[
        {id:'m1o1', text:'Termine l\'exercice PowerShell AD', exercise:'ex_ps_ad', xp:100},
        {id:'m1o2', text:'Termine l\'exercice chmod Linux', exercise:'ex_chmod', xp:100},
        {id:'m1o3', text:'Termine l\'exercice systemd', exercise:'ex_systemd', xp:100}
      ], xpTotal:500, skill:'systemes'
    },
    {
      id:'m2', title:'Sécuriser le réseau', category:'securite',
      desc:'Met en place pare-feu, VPN et sauvegarde pour protéger l\'entreprise.',
      objectives:[
        {id:'m2o1', text:'Règle de sauvegarde 3-2-1', exercise:'ex_backup', xp:100},
        {id:'m2o2', text:'RTO vs RPO', exercise:'ex_rto_rpo', xp:100},
        {id:'m2o3', text:'Port pare-feu HTTPS', exercise:'ex_fw_port', xp:100}
      ], xpTotal:500, skill:'securite'
    },
    {
      id:'m3', title:'Maîtriser l\'adressage IPv4', category:'reseaux',
      desc:'Devient expert en sous-réseautage et calcul d\'adresses.',
      objectives:[
        {id:'m3o1', text:'Calcul de sous-réseau', exercise:'ex_subnet', xp:100},
        {id:'m3o2', text:'Trouve le bon masque', exercise:'ex_mask', xp:100},
        {id:'m3o3', text:'Ports et protocoles', exercise:'ex_port', xp:100}
      ], xpTotal:500, skill:'reseaux'
    },
    {
      id:'m4', title:'Automatiser l\'infrastructure', category:'scripting',
      desc:'Écris des scripts Bash et PowerShell pour gagner du temps.',
      objectives:[
        {id:'m4o1', text:'Bash concaténation', exercise:'ex_bash', xp:100},
        {id:'m4o2', text:'PowerShell filtrer services', exercise:'ex_ps_filter', xp:100}
      ], xpTotal:300, skill:'scripting'
    }
  ];

  // Load state
  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw){
        const parsed = JSON.parse(raw);
        state = {...defaultState, ...parsed};
        // merge nested objects safely
        state.skills = {...defaultState.skills, ...(parsed.skills||{})};
        state.missions = {...defaultState.missions, ...(parsed.missions||{})};
      }
    }catch(e){ console.error('Load error', e); }
    ensureMissionsActive();
    return state;
  }

  function save(){
    state.lastPlayed = Date.now();
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){}
    renderUI();
  }

  function ensureMissionsActive(){
    // Activate first mission if none active
    if(state.missions.active.length===0 && state.missions.completed.length===0){
      state.missions.active = ['m1'];
    }
    // Activate next mission when previous completed
    missions.forEach((m,i)=>{
      if(state.missions.completed.includes(m.id) && i+1 < missions.length){
        const next = missions[i+1].id;
        if(!state.missions.active.includes(next) && !state.missions.completed.includes(next)){
          state.missions.active.push(next);
        }
      }
    });
  }

  // XP & Level
  function addXP(amount, source=''){
    state.xp += amount;
    let leveled = false;
    while(state.xp >= xpForLevel(state.level)){
      state.xp -= xpForLevel(state.level);
      state.level += 1;
      leveled = true;
      toast('NIVEAU '+state.level+' ATTEINT !', 'ok');
    }
    // Update skill progress
    return {leveled, amount, source};
  }

  function getLevelProgress(){
    const cur = xpForLevel(state.level-1) || 0;
    const next = xpForLevel(state.level);
    const startXP = state.xp; // simplified: we track remaining after level ups, but store total xp
    // Better: track total XP earned
    return 0;
  }

  // Actually store total XP earned separately for progress bar
  // We'll compute level progress from total XP earned
  function getTotalXPEarned(){
    // approximate: sum of level xps + current xp
    let total = 0;
    for(let l=1; l<state.level; l++) total += xpForLevel(l);
    total += state.xp;
    return total;
  }

  function getProgressPct(){
    const total = getTotalXPEarned();
    const curLevelStart = xpForLevel(state.level-1) || 0;
    const curLevelEnd = xpForLevel(state.level);
    const progress = Math.min(100, Math.max(0, ((total - curLevelStart) / (curLevelEnd - curLevelStart)) * 100));
    return Math.round(progress);
  }

  // Exercise completion
  function completeExercise(id, xpAmount, category){
    if(state.completedExercises.includes(id)) return false;
    state.completedExercises.push(id);
    const res = addXP(xpAmount, id);
    // Skill progress
    const skillMap = {reseaux:'reseaux', systemes:'systemes', securite:'securite', scripting:'scripting', exploitation:'exploitation'};
    const skill = skillMap[category];
    if(skill){
      state.skills[skill] = Math.min(100, (state.skills[skill]||0) + 15);
    }
    checkBadges();
    checkMissions(id);
    save();
    toast(`+${xpAmount} XP${source?` (${source})`:''}`, 'ok');
    return true;
  }

  // Badges
  function checkBadges(){
    const countByCat = {};
    state.completedExercises.forEach(id=>{
      const ex = exercises.find(e=>e.id===id);
      if(ex){ countByCat[ex.category] = (countByCat[ex.category]||0)+1; }
    });
    badges.forEach(b=>{
      if(state.badges.includes(b.id)) return;
      let earned = false;
      switch(b.id){
        case 'first_steps': earned = state.completedExercises.length>=1; break;
        case 'network_novice': earned = (countByCat['reseaux']||0)>=3; break;
        case 'linux_master': earned = (countByCat['systemes']||0)>=3; break;
        case 'sec_guardian': earned = (countByCat['securite']||0)>=3; break;
        case 'script_king': earned = (countByCat['scripting']||0)>=3; break;
        case 'streak_7': earned = state.completedExercises.length>=7; break;
      }
      if(earned){ state.badges.push(b.id); addXP(b.xp, `badge ${b.name}`); toast(`Badge débloqué : ${b.name}`, 'ok'); }
    });
  }

  // Missions
  function checkMissions(exerciseId){
    missions.forEach(m=>{
      if(state.missions.completed.includes(m.id)) return;
      const objs = m.objectives.filter(o=>o.exercise===exerciseId);
      objs.forEach(o=>{
        if(!state.missions.active.includes(m.id)) return;
        // mark objective done if exercise completed
      });
      // Check if all objectives completed
      const allDone = m.objectives.every(o=>{
        const ex = state.completedExercises.includes(o.exercise);
        return ex;
      });
      if(allDone){
        state.missions.completed.push(m.id);
        state.missions.active = state.missions.active.filter(id=>id!==m.id);
        addXP(m.xpTotal, `mission ${m.title}`);
        toast(`Mission terminée : ${m.title}`, 'ok');
      }
    });
    ensureMissionsActive();
  }

  function getMissionProgress(missionId){
    const m = missions.find(x=>x.id===missionId);
    if(!m) return 0;
    const done = m.objectives.filter(o=>state.completedExercises.includes(o.exercise)).length;
    return Math.round((done/m.objectives.length)*100);
  }

  function isExerciseCompleted(id){ return state.completedExercises.includes(id); }
  function isBadgeEarned(id){ return state.badges.includes(id); }

  // Games score
  function setGameScore(gameId, score){
    const cur = state.completedGames[gameId] || 0;
    if(score > cur){
      state.completedGames[gameId] = score;
      return true;
    }
    return false;
  }

  // UI rendering (called by modules)
  let renderUI = ()=>{};

  function setRenderUI(fn){ renderUI = fn; }

  function toast(msg, type='ok'){
    const el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.className = `toast show ${type||'ok'}`;
    setTimeout(()=> el.classList.remove('show'), 3000);
  }

  // Navigation helper
  function showSection(id){
    document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
    const sec = document.getElementById(id);
    if(sec) sec.classList.add('active');
    document.querySelectorAll('.navlinks a').forEach(a=>a.classList.remove('active'));
    const act = document.querySelector('.navlinks a[href="#'+id+'"]');
    if(act) act.classList.add('active');
    window.scrollTo(0,0);
    if(renderUI) renderUI();
  }

  return {
    load, save, state, badges, missions,
    addXP, getTotalXPEarned, getProgressPct, getLevelProgress,
    completeExercise, isExerciseCompleted, isBadgeEarned,
    checkBadges, checkMissions, getMissionProgress,
    setGameScore, setRenderUI, toast, showSection,
    xpForLevel, defaultState
  };
})();

// Auto-load on DOM ready
document.addEventListener('DOMContentLoaded', ()=>{
  SISR.load();
});
