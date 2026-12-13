/* ==========================================================================
   SISR Academy — Game Engine (XP, Levels, Badges, Missions, Skills, Storage)
   ========================================================================== */
const SISR = (()=>{
  const STORAGE_KEY = 'sisr_academy_v2';

  const defaultState = {
    xp: 0,
    level: 1,
    completedExercises: [],
    completedGames: {},
    badges: [],
    missions: { active: [], completed: [] },
    skills: { reseaux: 0, systemes: 0, securite: 0, scripting: 0, exploitation: 0 },
    theme: 'dark',
    username: 'Admin',
    lastPlayed: Date.now()
  };

  let state = JSON.parse(JSON.stringify(defaultState));

  const xpForLevel = (lvl)=> lvl * 500;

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

  const missions = [
    {
      id:'m1', title:'Installer le premier serveur', category:'systemes',
      desc:'Déploie et configure un serveur Windows ou Linux de base.',
      objectives:[
        {id:'m1o1', text:'Termine PowerShell — Utilisateur AD', exercise:'ex_ps_ad', xp:100},
        {id:'m1o2', text:'Termine Linux — chmod', exercise:'ex_chmod', xp:100},
        {id:'m1o3', text:'Termine Linux — systemd', exercise:'ex_systemd', xp:100}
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

  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw){
        const parsed = JSON.parse(raw);
        state = {...defaultState, ...parsed};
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
    if(typeof renderUI === 'function') renderUI();
  }

  function ensureMissionsActive(){
    if(state.missions.active.length===0 && state.missions.completed.length===0){
      state.missions.active = ['m1'];
    }
    missions.forEach((m,i)=>{
      if(state.missions.completed.includes(m.id) && i+1 < missions.length){
        const next = missions[i+1].id;
        if(!state.missions.active.includes(next) && !state.missions.completed.includes(next)){
          state.missions.active.push(next);
        }
      }
    });
  }

  function addXP(amount, source=''){
    state.xp += amount;
    let leveled = false;
    while(state.xp >= xpForLevel(state.level)){
      state.xp -= xpForLevel(state.level);
      state.level += 1;
      leveled = true;
      toast('NIVEAU '+state.level+' ATTEINT !', 'ok');
    }
    return {leveled, amount, source};
  }

  function getTotalXPEarned(){
    let total = 0;
    for(let l=1; l<state.level; l++) total += xpForLevel(l);
    total += state.xp;
    return total;
  }

  function getProgressPct(){
    const total = getTotalXPEarned();
    const curStart = xpForLevel(state.level-1) || 0;
    const curEnd = xpForLevel(state.level);
    const progress = Math.min(100, Math.max(0, ((total - curStart) / (curEnd - curStart)) * 100));
    return Math.round(progress);
  }

  function completeExercise(id, xpAmount, category){
    if(state.completedExercises.includes(id)) return false;
    state.completedExercises.push(id);
    addXP(xpAmount, id);
    const skillMap = {reseaux:'reseaux', systemes:'systemes', securite:'securite', scripting:'scripting', exploitation:'exploitation'};
    const skill = skillMap[category];
    if(skill){
      state.skills[skill] = Math.min(100, (state.skills[skill]||0) + 15);
    }
    checkBadges();
    checkMissions(id);
    save();
    toast(`+${xpAmount} XP`, 'ok');
    return true;
  }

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

  function checkMissions(exerciseId){
    missions.forEach(m=>{
      if(state.missions.completed.includes(m.id)) return;
      const allDone = m.objectives.every(o=>state.completedExercises.includes(o.exercise));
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

  function setGameScore(gameId, score){
    const cur = state.completedGames[gameId] || 0;
    if(score > cur){
      state.completedGames[gameId] = score;
      return true;
    }
    return false;
  }

  let renderUI = ()=>{};
  function setRenderUI(fn){ renderUI = fn; }

  function toast(msg, type='ok'){
    const el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.className = `toast show ${type||'ok'}`;
    setTimeout(()=> el.classList.remove('show'), 3000);
  }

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
    addXP, getTotalXPEarned, getProgressPct,
    completeExercise, isExerciseCompleted, isBadgeEarned,
    checkBadges, checkMissions, getMissionProgress,
    setGameScore, setRenderUI, toast, showSection,
    xpForLevel, defaultState
  };
})();

document.addEventListener('DOMContentLoaded', ()=>{
  SISR.load();
});
