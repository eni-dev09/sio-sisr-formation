/* ==========================================================================
   SISR Academy — Mini-jeux gamifiés
   ========================================================================== */
const SISRGames = (()=>{
  /* ---------- 1. TERMINAL HACKER ---------- */
  const terminalStory = [
    {type:'system', text:'[SYSTEM] Connexion au relais distant...'},
    {type:'system', text:'[SYSTEM] Authentification requise.'},
    {type:'prompt', cmd:'whoami', expected:'whoami', response:'root', nextHint:'Utilisateur root détecté. Privileges élevés.'},
    {type:'system', text:'[SYSTEM] Accès root accordé. Scan du réseau cible...'},
    {type:'prompt', cmd:'nmap -sS 10.0.0.0/24', expected:'nmap', response:'Scan terminé. Ports ouverts : 22 (SSH), 80 (HTTP), 443 (HTTPS), 3389 (RDP).'},
    {type:'system', text:'[SYSTEM] Port 443 détecté. Tentative d\'injection SSL...'},
    {type:'prompt', cmd:'openssl s_client -connect target:443', expected:'openssl', response:'Certificat récupéré. Clé privée extraite : /root/keys/target.pem'},
    {type:'system', text:'[SYSTEM] Clé privée en main. Escalade de privilèges sur le serveur web...'},
    {type:'prompt', cmd:'sudo -l', expected:'sudo', response:'Utilisateur root peut exécuter toutes les commandes sans mot de passe.'},
    {type:'system', text:'[SYSTEM] Accès total au serveur. Récupération du flag...'},
    {type:'prompt', cmd:'cat /flag.txt', expected:'cat', response:'FLAG{SISR_TERMINAL_HACKER_2026} — Mission accomplie.'},
    {type:'success', text:'[SYSTEM] Tous les objectifs terminés. Tu es un Terminal Hacker.'}
  ];
  let termStep = 0;
  let termScore = 0;

  function initTerminal(){
    const out = document.getElementById('term_out');
    if(!out) return;
    out.innerHTML = '';
    termStep = 0; termScore = 0;
    addTermLine('system', '[TERMINAL HACKER] Bienvenue, agent. Tape les commandes pour progresser.');
    addTermLine('system', `Objectif : atteindre le flag. Étape ${termStep+1}/${terminalStory.length}`);
    renderTerminal();
  }

  function addTermLine(type, text){
    const out = document.getElementById('term_out');
    const div = document.createElement('div');
    div.className = 'line '+type;
    let content = text;
    if(type==='prompt') content = `<span class="prompt">root@kali:~# </span><span class="user-cmd">_</span>`;
    div.innerHTML = content;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  function renderTerminal(){
    const step = terminalStory[termStep];
    if(!step) return;
    const out = document.getElementById('term_out');
    // update hint line
    if(step.nextHint){
      addTermLine('system', `[INDICE] ${step.nextHint}`);
    }
    const input = document.getElementById('term_input');
    if(input) input.value='';
    if(input) input.focus();
  }

  function handleTerminalInput(e){
    if(e.key==='Enter'){
      const val = document.getElementById('term_input').value.trim();
      const step = terminalStory[termStep];
      if(!step) return;
      document.getElementById('term_input').value='';
      // echo command
      const out = document.getElementById('term_out');
      const echo = document.createElement('div');
      echo.className='line user-cmd';
      echo.textContent = `root@kali:~# ${val}`;
      out.appendChild(echo);
      // check
      if(step.expected && val.toLowerCase().includes(step.expected)){
        addTermLine('success', step.response);
        termScore += 100;
        termStep++;
        if(termStep >= terminalStory.length){
          addTermLine('success', '[MISSION] Terminal Hacker terminé ! Score : '+termScore);
          SISR.setGameScore('terminal', termScore);
          SISR.completeExercise('ex_terminal_game', 250, 'securite');
          SISR.toast('Jeu Terminal terminé ! +250 XP', 'ok');
          document.getElementById('term_input').disabled = true;
          return;
        }
        addTermLine('system', `[SYSTEM] Étape ${termStep+1}/${terminalStory.length}`);
        renderTerminal();
      } else {
        addTermLine('error', 'Commande non reconnue ou incorrecte. Essaie encore.');
      }
      out.scrollTop = out.scrollHeight;
    }
  }

  /* ---------- 2. SUBNET SPRINT ---------- */
  let sprintTime = 60;
  let sprintInterval = null;
  let sprintScore = 0;
  let sprintCurrent = null;

  function initSprint(){
    document.getElementById('sprint_score').textContent = '0';
    document.getElementById('sprint_time').textContent = '60';
    sprintTime = 60; sprintScore = 0; sprintCurrent = null;
    if(sprintInterval) clearInterval(sprintInterval);
    sprintInterval = setInterval(()=>{
      sprintTime--;
      document.getElementById('sprint_time').textContent = sprintTime;
      if(sprintTime<=0){ endSprint(); }
    }, 1000);
    nextSprintQuestion();
  }

  function nextSprintQuestion(){
    const nets = ['10.0.0.0','192.168.1.0','172.16.0.0','192.168.10.0','10.10.0.0'];
    const hostsList = [50,10,500,1000,2000,100,20,254];
    const net = nets[Math.floor(Math.random()*nets.length)];
    const hosts = hostsList[Math.floor(Math.random()*hostsList.length)];
    // compute needed cidr
    let needed = 32;
    for(let c=32;c>=0;c--){
      if(Math.pow(2,32-c)-2 >= hosts){ needed = c; }
    }
    sprintCurrent = {net, hosts, ans:needed};
    const q = document.getElementById('sprint_q');
    if(q) q.innerHTML = `<span style="color:var(--accent)">Réseau ${net}</span> doit accueillir <span style="color:#ffb800">${hosts}</span> hôtes. Masque / ?`;
    const inp = document.getElementById('sprint_ans');
    if(inp){ inp.value=''; inp.focus(); }
    document.getElementById('sprint_res').style.display='none';
  }

  function checkSprint(){
    if(!sprintCurrent) return;
    const v = parseInt(document.getElementById('sprint_ans').value);
    const res = document.getElementById('sprint_res');
    if(v===sprintCurrent.ans){
      sprintScore += 100;
      document.getElementById('sprint_score').textContent = sprintScore;
      res.className='feedback ok'; res.textContent='Correct ! +100 pts'; res.style.display='block';
      setTimeout(()=>{ res.style.display='none'; nextSprintQuestion(); }, 700);
    } else {
      res.className='feedback err'; res.textContent='Incorrect. Réponse : /'+sprintCurrent.ans+'.'; res.style.display='block';
      setTimeout(()=>{ res.style.display='none'; nextSprintQuestion(); }, 900);
    }
  }

  function endSprint(){
    if(sprintInterval) clearInterval(sprintInterval);
    SISR.setGameScore('subnet_sprint', sprintScore);
    if(sprintScore>=500){
      SISR.completeExercise('ex_subnet_game', 300, 'reseaux');
      SISR.toast('Subnet Sprint terminé ! Score '+sprintScore+' +300 XP', 'ok');
    } else {
      SISR.toast('Score : '+sprintScore+' (500 requis pour le badge)', 'ok');
    }
    document.getElementById('sprint_input_area').style.display='none';
    document.getElementById('sprint_final').style.display='block';
    document.getElementById('sprint_final_score').textContent = sprintScore;
  }

  /* ---------- 3. PORT MATCHER ---------- */
  const portPairs = [
    {proto:'HTTP', port:80}, {proto:'HTTPS', port:443}, {proto:'SSH', port:22},
    {proto:'DNS', port:53}, {proto:'DHCP', port:67}, {proto:'SMTP', port:25},
    {proto:'POP3', port:110}, {proto:'IMAP', port:143}, {proto:'RDP', port:3389},
    {proto:'SMB', port:445}, {proto:'NTP', port:123}, {proto:'SNMP', port:161}
  ];
  let matchLeft = [], matchRight = [], matchSelected = null, matchScore = 0;
  let matchesMade = 0;

  function initMatcher(){
    matchScore = 0; matchesMade = 0;
    document.getElementById('match_score').textContent = '0';
    const left = portPairs.slice().sort(()=>Math.random()-0.5);
    const right = portPairs.slice().sort(()=>Math.random()-0.5);
    matchLeft = left.map(p=>({id:'l'+Math.random(), type:'proto', text:p.proto, val:p.port}));
    matchRight = right.map(p=>({id:'r'+Math.random(), type:'port', text:p.port, val:p.proto}));
    renderMatcher();
  }

  function renderMatcher(){
    const l = document.getElementById('match_left');
    const r = document.getElementById('match_right');
    l.innerHTML=''; r.innerHTML='';
    matchLeft.forEach(item=>{
      const d = document.createElement('div');
      d.className='match-item'+(matchSelected===item.id?' selected':'');
      d.textContent = item.text;
      d.onclick = ()=> selectMatch(item.id, 'l');
      l.appendChild(d);
    });
    matchRight.forEach(item=>{
      const d = document.createElement('div');
      d.className='match-item'+(matchSelected===item.id?' selected':'');
      d.textContent = item.text;
      d.onclick = ()=> selectMatch(item.id, 'r');
      r.appendChild(d);
    });
  }

  function selectMatch(id, side){
    if(matchSelected){
      // try to pair
      const sel = matchLeft.find(x=>x.id===matchSelected) || matchRight.find(x=>x.id===matchSelected);
      const cur = side==='l' ? matchLeft.find(x=>x.id===id) : matchRight.find(x=>x.id===id);
      if(sel && cur && sel.type !== cur.type){
        if(sel.val === cur.text){
          // match!
          matchScore += 100; matchesMade++;
          document.getElementById('match_score').textContent = matchScore;
          // remove both
          matchLeft = matchLeft.filter(x=>x.id!==matchSelected && x.id!==id);
          matchRight = matchRight.filter(x=>x.id!==matchSelected && x.id!==id);
          if(matchLeft.length===0){
            SISR.setGameScore('port_matcher', matchScore);
            SISR.completeExercise('ex_port_game', 250, 'reseaux');
            SISR.toast('Port Matcher terminé ! +250 XP', 'ok');
            document.getElementById('match_msg').textContent = 'Tous les ports appariés ! Score : '+matchScore;
            document.getElementById('match_msg').style.color='var(--accent2)';
          }
        } else {
          SISR.toast('Mauvais pairing. Essaie encore.', 'err');
        }
      }
      matchSelected = null;
    } else {
      matchSelected = id;
    }
    renderMatcher();
  }

  return {
    initTerminal, handleTerminalInput, terminalStory,
    initSprint, checkSprint, endSprint,
    initMatcher, selectMatch
  };
})();
