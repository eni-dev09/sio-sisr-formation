/* ==========================================================================
   SISR Academy — Exercices interactifs (chaque exercice a sa vidéo YouTube)
   ========================================================================== */
const exercises = [
  /* ---------- RÉSEAUX ---------- */
  {
    id:'ex_subnet', category:'reseaux', difficulty:'easy', xp:100,
    title:'Calculateur de sous-réseau',
    video:'https://www.youtube.com/results?search_query=sous-r%C3%A9seautage+IPv4+CIDR+francais',
    desc:'Calcule réseau, broadcast, masque et plage d\'hôtes pour une IPv4.',
    render(container){
      container.innerHTML = `
        <div class="input-group"><label>Adresse IP</label><input type="text" id="s_ip" placeholder="192.168.1.0"></div>
        <div class="input-group"><label>Masque CIDR (/X)</label><input type="number" id="s_cidr" placeholder="24" min="0" max="32"></div>
        <button class="btn pri" onclick="SISREx.checkSubnet()">Calculer</button>
        <div id="s_res" class="feedback"></div>
        <div id="s_ans" style="margin-top:1rem; font-size:0.85rem; color:#9aa3b2;"></div>
      `;
    },
    check(){
      const ip = document.getElementById('s_ip').value;
      const cidr = parseInt(document.getElementById('s_cidr').value);
      const res = document.getElementById('s_res');
      const ans = document.getElementById('s_ans');
      if(!ip || isNaN(cidr) || cidr<0 || cidr>32){ res.className='feedback err'; res.textContent='IP ou masque invalide.'; res.style.display='block'; return; }
      const parts = ip.split('.').map(Number);
      if(parts.some(p=>p<0||p>255)){ res.className='feedback err'; res.textContent='IP invalide.'; res.style.display='block'; return; }
      let mb='';
      for(let i=0;i<32;i++) mb+= i<cidr?'1':'0';
      const mo = [mb.slice(0,8),mb.slice(8,16),mb.slice(16,24),mb.slice(24,32)].map(b=>parseInt(b,2));
      const net = parts.map((p,i)=> p & mo[i]);
      const inv = mo.map(m=>255^m);
      const bcast = net.map((n,i)=> n | inv[i]);
      const first=[...net]; first[3]+=1;
      const last=[...bcast]; last[3]-=1;
      const hosts = Math.pow(2,32-cidr)-2;
      ans.innerHTML = `<strong>Réseau :</strong> ${net.join('.')}<br><strong>Masque :</strong> ${mo.join('.')}<br><strong>Broadcast :</strong> ${bcast.join('.')}<br><strong>1ère IP :</strong> ${first.join('.')}<br><strong>Dernière IP :</strong> ${last.join('.')}<br><strong>Hôtes :</strong> ${hosts}`;
      res.className='feedback ok'; res.textContent='Calcul réussi !'; res.style.display='block';
      SISR.completeExercise('ex_subnet', 100, 'reseaux');
    }
  },
  {
    id:'ex_mask', category:'reseaux', difficulty:'med', xp:100,
    title:'Trouve le bon masque',
    video:'https://www.youtube.com/results?search_query=calcul+masque+sous-reseau+hotes+IPv4',
    desc:'Quel masque CIDR permet d\'accueillir le nombre d\'hôtes demandé ?',
    render(container){
      const q = SISREx.maskQuestion();
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Le réseau <code id="m_net">${q.net}</code> doit accueillir <strong id="m_hosts">${q.hosts}</strong> hôtes minimum.</p>
        <div class="input-group"><label>Masque CIDR (/X)</label><input type="number" id="m_ans" min="0" max="32"></div>
        <button class="btn pri" onclick="SISREx.checkMask()">Vérifier</button>
        <div id="m_res" class="feedback"></div>
        <button class="btn out" style="margin-top:.7rem;" onclick="SISREx.newMaskQuest()">Nouvelle question</button>
      `;
    },
    check(){
      const q = SISREx.curMaskQ;
      const v = parseInt(document.getElementById('m_ans').value);
      const res = document.getElementById('m_res');
      if(v===q.ans){
        res.className='feedback ok'; res.textContent='Correct ! /'+q.ans+' permet '+(Math.pow(2,32-q.ans)-2)+' hôtes.'; res.style.display='block';
        SISR.completeExercise('ex_mask', 100, 'reseaux');
      } else {
        res.className='feedback err'; res.textContent='Incorrect. Réponse : /'+q.ans+'.'; res.style.display='block';
      }
    }
  },
  {
    id:'ex_port', category:'reseaux', difficulty:'easy', xp:100,
    title:'Ports et protocoles',
    video:'https://www.youtube.com/results?search_query=ports+protocoles+reseau+HTTP+HTTPS+SSH+DNS',
    desc:'Trouve le port par défaut du protocole affiché.',
    render(container){
      const q = SISREx.portQuestion();
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Port par défaut de <code id="p_proto">${q.proto}</code> ?</p>
        <div class="input-group"><label>Numéro de port</label><input type="number" id="p_ans" min="1" max="65535"></div>
        <button class="btn pri" onclick="SISREx.checkPort()">Vérifier</button>
        <div id="p_res" class="feedback"></div>
        <button class="btn out" style="margin-top:.7rem;" onclick="SISREx.newPortQuest()">Nouveau protocole</button>
      `;
    },
    check(){
      const q = SISREx.curPortQ;
      const v = parseInt(document.getElementById('p_ans').value);
      const res = document.getElementById('p_res');
      if(v===q.port){
        res.className='feedback ok'; res.textContent='Correct ! '+q.proto+' = port '+q.port+'.'; res.style.display='block';
        SISR.completeExercise('ex_port', 100, 'reseaux');
      } else {
        res.className='feedback err'; res.textContent='Incorrect. '+q.proto+' = port '+q.port+'.'; res.style.display='block';
      }
    }
  },
  {
    id:'ex_linux_cmd', category:'systemes', difficulty:'easy', xp:100,
    title:'Commande réseau Linux',
    video:'https://www.youtube.com/results?search_query=Linux+debutant+commandes+reseau+ip+a',
    desc:'Quelle commande affiche les interfaces réseau sous Linux ?',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Quelle commande affiche les interfaces réseau sous Linux ?</p>
        <div class="input-group"><label>Ta réponse</label><input type="text" id="lc_ans" placeholder="ip a ..."></div>
        <button class="btn pri" onclick="SISREx.checkLinuxCmd()">Vérifier</button>
        <div id="lc_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('lc_ans').value.trim().toLowerCase();
      const res = document.getElementById('lc_res');
      if(v==='ip a'||v==='ip addr'||v.includes('ip a')||v.includes('ip addr')){
        res.className='feedback ok'; res.textContent='Correct ! `ip a`.'; res.style.display='block';
        SISR.completeExercise('ex_linux_cmd', 100, 'systemes');
      } else {
        res.className='feedback err'; res.textContent='Incorrect. Réponse : `ip a`.'; res.style.display='block';
      }
    }
  },
  /* ---------- SYSTÈMES ---------- */
  {
    id:'ex_ps_ad', category:'systemes', difficulty:'med', xp:100,
    title:'PowerShell — Utilisateur AD',
    video:'https://www.youtube.com/results?search_query=PowerShell+Active+Directory+New-ADUser+tutoriel',
    desc:'Crée l\'utilisateur Dupont dans l\'OU Users du domaine entreprise.local.',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Complète la commande PowerShell :</p>
        <div class="input-group"><label>New-ADUser ...</label><input type="text" id="ps_ans" placeholder="-Name 'Dupont' -SamAccountName ..."></div>
        <button class="btn pri" onclick="SISREx.checkPS()">Vérifier</button>
        <button class="btn out" style="margin-left:.5rem;" onclick="SISREx.showPSIndice()">Indice</button>
        <button class="btn out" style="margin-left:.5rem;" onclick="SISREx.showPSReponse()">Réponse</button>
        <div id="ps_res" class="feedback"></div>
        <div id="ps_indice" style="margin-top:.7rem;font-size:.8rem;color:var(--muted);display:none;"></div>
        <div id="ps_reponse" style="margin-top:.7rem;font-size:.8rem;color:var(--accent);display:none;"></div>
      `;
    },
    check(){
      const v = document.getElementById('ps_ans').value.toLowerCase();
      const res = document.getElementById('ps_res');
      const ok = v.includes('-name')&&v.includes('dupont')&&v.includes('samaccountname')&&v.includes('ou');
      if(ok){
        res.className='feedback ok'; res.textContent='Bonne structure de commande.'; res.style.display='block';
        SISR.completeExercise('ex_ps_ad', 100, 'systemes');
      } else {
        res.className='feedback err'; res.textContent='Il faut -Name, -SamAccountName et -Path (OU).'; res.style.display='block';
      }
    }
  },
  {
    id:'ex_chmod', category:'systemes', difficulty:'easy', xp:100,
    title:'Linux — chmod',
    video:'https://www.youtube.com/results?search_query=Linux+chmod+permissions+755+tutoriel',
    desc:'Tous les droits au propriétaire, lecture+exécution au groupe et aux autres.',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Quel code chmod appliquer ?</p>
        <div class="input-group"><label>chmod ___ fichier</label><input type="text" id="ch_ans" placeholder="755"></div>
        <button class="btn pri" onclick="SISREx.checkChmod()">Vérifier</button>
        <div id="ch_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('ch_ans').value.trim();
      const res = document.getElementById('ch_res');
      if(v==='755'){ res.className='feedback ok'; res.textContent='Correct ! 755 = rwxr-xr-x.'; res.style.display='block'; SISR.completeExercise('ex_chmod', 100, 'systemes'); }
      else { res.className='feedback err'; res.textContent='Incorrect. Réponse : 755.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_systemd', category:'systemes', difficulty:'med', xp:100,
    title:'Linux — systemd',
    video:'https://www.youtube.com/results?search_query=systemctl+enable+now+systemd+Linux+tutoriel',
    desc:'Quelle commande démarre et active un service au démarrage ?',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Ta commande :</p>
        <div class="input-group"><label>systemctl ...</label><input type="text" id="sd_ans" placeholder="enable --now nom_service"></div>
        <button class="btn pri" onclick="SISREx.checkSystemd()">Vérifier</button>
        <div id="sd_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('sd_ans').value.toLowerCase();
      const res = document.getElementById('sd_res');
      if(v.includes('enable')&&v.includes('now')){ res.className='feedback ok'; res.textContent='Correct ! `systemctl enable --now service`.'; res.style.display='block'; SISR.completeExercise('ex_systemd', 100, 'systemes'); }
      else { res.className='feedback err'; res.textContent='Utilise `systemctl enable --now nom_service`.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_ad_scen', category:'systemes', difficulty:'hard', xp:150,
    title:'Scénario Active Directory',
    video:'https://www.youtube.com/results?search_query=Active Directory+depannage+ouverture+session+utilisateur',
    desc:'Un utilisateur ne peut pas ouvrir sa session sur un poste domaine.',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Première chose à vérifier :</p>
        <div class="input-group"><label>Ta réponse</label><textarea id="ad_ans" rows="2" placeholder="Vérifier le compte, le contrôleur de domaine, le DNS..."></textarea></div>
        <button class="btn pri" onclick="SISREx.checkAD()">Vérifier</button>
        <div id="ad_res" class="feedback"></div>
        <div id="ad_corr" style="margin-top:.8rem;font-size:.8rem;color:var(--muted);display:none;"><strong>Correction :</strong> 1) Compte verrouillé/désactivé dans AD. 2) Connectivité vers un contrôleur de domaine. 3) DNS pointe vers le DC. 4) Heure synchronisée (Kerberos).</div>
      `;
    },
    check(){
      const v = document.getElementById('ad_ans').value.toLowerCase();
      const res = document.getElementById('ad_res');
      const corr = document.getElementById('ad_corr');
      const ok = v.includes('verrouill')||v.includes('désactiv')||v.includes('desactiv')||v.includes('compte')||v.includes('contrôleur')||v.includes('controleur')||v.includes('dns')||v.includes('connectivité')||v.includes('heure');
      if(ok){ res.className='feedback ok'; res.textContent='Bonne approche de dépannage.'; res.style.display='block'; SISR.completeExercise('ex_ad_scen', 150, 'systemes'); }
      else { res.className='feedback err'; res.textContent='Vérifie le compte, le DC et le DNS.'; res.style.display='block'; }
      corr.style.display='block';
    }
  },
  /* ---------- SÉCURITÉ ---------- */
  {
    id:'ex_backup', category:'securite', difficulty:'med', xp:100,
    title:'Règle de sauvegarde 3-2-1',
    video:'https://www.youtube.com/results?search_query=sauvegarde+3-2-1+informatique+tutoriel',
    desc:'Que signifient les chiffres 3, 2 et 1 ?',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Ta réponse :</p>
        <div class="input-group"><label>Explique la règle 3-2-1</label><textarea id="bk_ans" rows="2" placeholder="3 copies, 2 supports différents, 1 copie hors site..."></textarea></div>
        <button class="btn pri" onclick="SISREx.checkBackup()">Vérifier</button>
        <div id="bk_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('bk_ans').value.toLowerCase();
      const res = document.getElementById('bk_res');
      const ok = v.includes('3')&&v.includes('2')&&v.includes('1')&&(v.includes('copie')||v.includes('support')||v.includes('hors site'));
      if(ok){ res.className='feedback ok'; res.textContent='Correct ! 3 copies, 2 supports, 1 hors site.'; res.style.display='block'; SISR.completeExercise('ex_backup', 100, 'securite'); }
      else { res.className='feedback err'; res.textContent='Rappel : 3 copies, 2 supports différents, 1 copie hors site.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_rto_rpo', category:'securite', difficulty:'med', xp:100,
    title:'RTO vs RPO',
    video:'https://www.youtube.com/results?search_query=RTO+RPO+PRA+PPI+informatique+difference',
    desc:'Lequel correspond à la perte de données maximale acceptable ?',
    render(container){
      container.innerHTML = `
        <div class="input-group"><label>RTO ou RPO ?</label><select id="rr_ans"><option value="">Choisir</option><option value="RTO">RTO</option><option value="RPO">RPO</option></select></div>
        <button class="btn pri" onclick="SISREx.checkRtoRpo()">Vérifier</button>
        <div id="rr_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('rr_ans').value;
      const res = document.getElementById('rr_res');
      if(v==='RPO'){ res.className='feedback ok'; res.textContent='Correct ! RPO = perte de données max acceptable.'; res.style.display='block'; SISR.completeExercise('ex_rto_rpo', 100, 'securite'); }
      else { res.className='feedback err'; res.textContent='C est le RPO (Recovery Point Objective).'; res.style.display='block'; }
    }
  },
  {
    id:'ex_fw_port', category:'securite', difficulty:'easy', xp:100,
    title:'Port pare-feu',
    video:'https://www.youtube.com/results?search_query=pare-feu+port+HTTPS+443+regle+filtrage',
    desc:'Pour autoriser le trafic web sécurisé entrant, quel port ouvrir ?',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Numéro de port :</p>
        <div class="input-group"><label>Port</label><input type="number" id="fw_ans" min="1" max="65535"></div>
        <button class="btn pri" onclick="SISREx.checkFw()">Vérifier</button>
        <div id="fw_res" class="feedback"></div>
      `;
    },
    check(){
      const v = parseInt(document.getElementById('fw_ans').value);
      const res = document.getElementById('fw_res');
      if(v===443){ res.className='feedback ok'; res.textContent='Correct ! HTTPS = port 443.'; res.style.display='block'; SISR.completeExercise('ex_fw_port', 100, 'securite'); }
      else { res.className='feedback err'; res.textContent='Incorrect. Port HTTPS = 443.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_vpn', category:'securite', difficulty:'hard', xp:150,
    title:'Scénario VPN',
    video:'https://www.youtube.com/results?search_query=VPN+IPsec+site-a+site+tutoriel+francais',
    desc:'Relier deux sites distants de façon sécurisée sur Internet.',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Quel type de VPN recommandes-tu ?</p>
        <div class="input-group"><label>Ta réponse</label><input type="text" id="vpn_ans" placeholder="IPsec site-à-site ..."></div>
        <button class="btn pri" onclick="SISREx.checkVpn()">Vérifier</button>
        <div id="vpn_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('vpn_ans').value.toLowerCase();
      const res = document.getElementById('vpn_res');
      const ok = v.includes('ipsec')||v.includes('site')||v.includes('tunnel');
      if(ok){ res.className='feedback ok'; res.textContent='Correct ! VPN IPsec site-à-site.'; res.style.display='block'; SISR.completeExercise('ex_vpn', 150, 'securite'); }
      else { res.className='feedback err'; res.textContent='Recommande un VPN IPsec site-à-site.'; res.style.display='block'; }
    }
  },
  /* ---------- SCRIPTING ---------- */
  {
    id:'ex_bash', category:'scripting', difficulty:'med', xp:100,
    title:'Bash — Concaténation',
    video:'https://www.youtube.com/results?search_query=bash+script+concatener+variable+DATE+nom+de+fichier',
    desc:'Quel opérateur permet d\'insérer $DATE dans un nom de fichier ?',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Exemple : backup_$DATE.tar.gz</p>
        <div class="input-group"><label>Syntaxe</label><input type="text" id="ba_ans" placeholder="${DATE} ou $DATE"></div>
        <button class="btn pri" onclick="SISREx.checkBash()">Vérifier</button>
        <div id="ba_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('ba_ans').value;
      const res = document.getElementById('ba_res');
      if(v==='${DATE}'||v==='$DATE'){ res.className='feedback ok'; res.textContent='Correct ! $DATE ou ${DATE}.'; res.style.display='block'; SISR.completeExercise('ex_bash', 100, 'scripting'); }
      else { res.className='feedback err'; res.textContent='Utilise $DATE ou ${DATE}.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_ps_filter', category:'scripting', difficulty:'med', xp:100,
    title:'PowerShell — Filtrer services',
    video:'https://www.youtube.com/results?search_query=PowerShell+Where-Object+services+Running+tutoriel',
    desc:'Quelle cmdlet affiche uniquement les services en cours d\'exécution ?',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Get-Service | ...</p>
        <div class="input-group"><label>Filtre</label><input type="text" id="psf_ans" placeholder="Where-Object { $_.Status -eq 'Running' }"></div>
        <button class="btn pri" onclick="SISREx.checkPsFilter()">Vérifier</button>
        <div id="psf_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('psf_ans').value.toLowerCase();
      const res = document.getElementById('psf_res');
      const ok = v.includes('where-object')&&v.includes('status')&&v.includes('running');
      if(ok){ res.className='feedback ok'; res.textContent='Correct ! `Where-Object { $_.Status -eq "Running" }`.'; res.style.display='block'; SISR.completeExercise('ex_ps_filter', 100, 'scripting'); }
      else { res.className='feedback err'; res.textContent='Utilise `Where-Object { $_.Status -eq "Running" }`.'; res.style.display='block'; }
    }
  },
  /* ---------- EXPLOITATION ---------- */
  {
    id:'ex_niveau', category:'exploitation', difficulty:'easy', xp:100,
    title:'Niveaux de support',
    video:'https://www.youtube.com/results?search_query=niveaux+support+N1+N2+N3+informatique+helpdesk',
    desc:'À quel niveau appartient la résolution nécessitant l\'éditeur du logiciel ?',
    render(container){
      container.innerHTML = `
        <div class="input-group"><label>N1, N2 ou N3 ?</label><select id="nv_ans"><option value="">Choisir</option><option value="N1">N1</option><option value="N2">N2</option><option value="N3">N3</option></select></div>
        <button class="btn pri" onclick="SISREx.checkNiveau()">Vérifier</button>
        <div id="nv_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('nv_ans').value;
      const res = document.getElementById('nv_res');
      if(v==='N3'){ res.className='feedback ok'; res.textContent='Correct ! N3 = expert / éditeur.'; res.style.display='block'; SISR.completeExercise('ex_niveau', 100, 'exploitation'); }
      else { res.className='feedback err'; res.textContent='C est le niveau N3.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_ticket', category:'exploitation', difficulty:'easy', xp:100,
    title:'Outil de ticketing',
    video:'https://www.youtube.com/results?search_query=GLPI+gestion+de+parc+tickets+tutoriel+francais',
    desc:'Cite un logiciel open source de gestion de parc et de tickets utilisé en BTS SIO.',
    render(container){
      container.innerHTML = `
        <div class="input-group"><label>Nom du logiciel</label><input type="text" id="tk_ans" placeholder="GLPI ..."></div>
        <button class="btn pri" onclick="SISREx.checkTicket()">Vérifier</button>
        <div id="tk_res" class="feedback"></div>
      `;
    },
    check(){
      const v = document.getElementById('tk_ans').value.toLowerCase();
      const res = document.getElementById('tk_res');
      const ok = v.includes('glpi')||v.includes('osticket')||v.includes('jira');
      if(ok){ res.className='feedback ok'; res.textContent='Correct ! GLPI est très utilisé.'; res.style.display='block'; SISR.completeExercise('ex_ticket', 100, 'exploitation'); }
      else { res.className='feedback err'; res.textContent='Exemple attendu : GLPI, OSTicket ou Jira.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_terminal_game', category:'securite', difficulty:'hard', xp:250,
    title:'Jeu — Terminal Hacker',
    video:'https://www.youtube.com/results?search_query=terminal+hacker+linux+commandes+kali+tutoriel',
    desc:'Atteins le flag en tapant les bonnes commandes dans le terminal.',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Lance le jeu Terminal Hacker depuis l\'onglet <strong>Jeux</strong> pour valider cet exercice.</p>
        <button class="btn pri" onclick="SISR.showSection('jeux')">Aller aux jeux</button>
        <div id="tg_res" class="feedback"></div>
      `;
    },
    check(){
      const res = document.getElementById('tg_res');
      const score = SISR.state.completedGames['terminal'] || 0;
      if(score>0){ res.className='feedback ok'; res.textContent='Déjà validé ! Score : '+score; res.style.display='block'; }
      else { res.className='feedback err'; res.textContent='Termine le jeu Terminal Hacker pour valider.'; res.style.display='block'; }
    }
  },
  {
    id:'ex_subnet_game', category:'reseaux', difficulty:'med', xp:300,
    title:'Jeu — Subnet Sprint',
    video:'https://www.youtube.com/results?search_query=sous-reseautage+rapide+sprint+IPv4',
    desc:'Trouve le masque CIDR le plus vite possible avant la fin du chrono.',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Joue au Subnet Sprint depuis l\'onglet <strong>Jeux</strong>. Score requis : 500 pts.</p>
        <button class="btn pri" onclick="SISR.showSection('jeux')">Aller aux jeux</button>
        <div id="sg_res" class="feedback"></div>
      `;
    },
    check(){
      const res = document.getElementById('sg_res');
      const score = SISR.state.completedGames['subnet_sprint'] || 0;
      if(score>=500){ res.className='feedback ok'; res.textContent='Validé ! Score : '+score; res.style.display='block'; SISR.completeExercise('ex_subnet_game', 300, 'reseaux'); }
      else { res.className='feedback err'; res.textContent='Score actuel : '+score+' (500 requis).'; res.style.display='block'; }
    }
  },
  {
    id:'ex_port_game', category:'reseaux', difficulty:'med', xp:250,
    title:'Jeu — Port Matcher',
    video:'https://www.youtube.com/results?search_query=ports+reseau+protocoles+apprendre+matcher',
    desc:'Associe chaque protocole à son port.',
    render(container){
      container.innerHTML = `
        <p style="font-size:0.9rem;color:#9aa3b2;margin-bottom:.7rem;">Joue au Port Matcher depuis l\'onglet <strong>Jeux</strong> pour valider.</p>
        <button class="btn pri" onclick="SISR.showSection('jeux')">Aller aux jeux</button>
        <div id="pg_res" class="feedback"></div>
      `;
    },
    check(){
      const res = document.getElementById('pg_res');
      const score = SISR.state.completedGames['port_matcher'] || 0;
      if(score>0){ res.className='feedback ok'; res.textContent='Validé ! Score : '+score; res.style.display='block'; SISR.completeExercise('ex_port_game', 250, 'reseaux'); }
      else { res.className='feedback err'; res.textContent='Termine le jeu Port Matcher pour valider.'; res.style.display='block'; }
    }
  }
];

const SISREx = {
  exercises,
  curMaskQ: null,
  curPortQ: null,
  maskQuestions: [
    {net:'10.0.0.0', hosts:50, ans:6}, {net:'192.168.1.0', hosts:10, ans:4},
    {net:'172.16.0.0', hosts:500, ans:9}, {net:'192.168.10.0', hosts:1000, ans:8},
    {net:'10.10.0.0', hosts:2000, ans:7}
  ],
  portQuestions: [
    {proto:'HTTPS', port:443}, {proto:'HTTP', port:80}, {proto:'SSH', port:22},
    {proto:'DNS', port:53}, {proto:'DHCP', port:67}, {proto:'SMTP', port:25},
    {proto:'POP3', port:110}, {proto:'IMAP', port:143}, {proto:'RDP', port:3389},
    {proto:'SMB', port:445}, {proto:'NTP', port:123}, {proto:'SNMP', port:161}
  ],
  maskQuestion(){
    this.curMaskQ = this.maskQuestions[Math.floor(Math.random()*this.maskQuestions.length)];
    return this.curMaskQ;
  },
  newMaskQuest(){
    this.maskQuestion();
    document.getElementById('m_net').textContent = this.curMaskQ.net;
    document.getElementById('m_hosts').textContent = this.curMaskQ.hosts;
    document.getElementById('m_ans').value = '';
    document.getElementById('m_res').style.display = 'none';
  },
  portQuestion(){
    this.curPortQ = this.portQuestions[Math.floor(Math.random()*this.portQuestions.length)];
    return this.curPortQ;
  },
  newPortQuest(){
    this.portQuestion();
    document.getElementById('p_proto').textContent = this.curPortQ.proto;
    document.getElementById('p_ans').value = '';
    document.getElementById('p_res').style.display = 'none';
  },
  showPSIndice(){
    const el = document.getElementById('ps_indice');
    el.style.display='block';
    el.textContent = 'Indice : utilise -Name "Dupont" -SamAccountName "dupont" -Path "OU=Users,DC=entreprise,DC=local"';
  },
  showPSReponse(){
    const el = document.getElementById('ps_reponse');
    el.style.display='block';
    el.textContent = 'New-ADUser -Name "Dupont" -SamAccountName "dupont" -Path "OU=Users,DC=entreprise,DC=local" -AccountPassword (ConvertTo-SecureString "P@ssw0rd!" -AsPlainText -Force) -Enabled $true';
  },
  checkSubnet(){ exercises.find(e=>e.id==='ex_subnet').check(); },
  checkMask(){ exercises.find(e=>e.id==='ex_mask').check(); },
  checkPort(){ exercises.find(e=>e.id==='ex_port').check(); },
  checkLinuxCmd(){ exercises.find(e=>e.id==='ex_linux_cmd').check(); },
  checkPS(){ exercises.find(e=>e.id==='ex_ps_ad').check(); },
  checkChmod(){ exercises.find(e=>e.id==='ex_chmod').check(); },
  checkSystemd(){ exercises.find(e=>e.id==='ex_systemd').check(); },
  checkBackup(){ exercises.find(e=>e.id==='ex_backup').check(); },
  checkRtoRpo(){ exercises.find(e=>e.id==='ex_rto_rpo').check(); },
  checkFw(){ exercises.find(e=>e.id==='ex_fw_port').check(); },
  checkVpn(){ exercises.find(e=>e.id==='ex_vpn').check(); },
  checkBash(){ exercises.find(e=>e.id==='ex_bash').check(); },
  checkPsFilter(){ exercises.find(e=>e.id==='ex_ps_filter').check(); },
  checkNiveau(){ exercises.find(e=>e.id==='ex_niveau').check(); },
  checkTicket(){ exercises.find(e=>e.id==='ex_ticket').check(); },
  checkAD(){ exercises.find(e=>e.id==='ex_ad_scen').check(); },

  renderExercise(id, container){
    const ex = exercises.find(e=>e.id===id);
    if(!ex) return;
    container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem;flex-wrap:wrap;">
        <div>
          <div style="font-size:0.75rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;">${ex.category.toUpperCase()}</div>
          <h3 style="color:var(--accent);margin:.25rem 0 .5rem;">${ex.title}</h3>
          <p style="color:#9aa3b2;font-size:.9rem;">${ex.desc}</p>
        </div>
        <span class="ex-badge ${ex.difficulty}">${ex.difficulty} — ${ex.xp} XP</span>
      </div>
    `;
    const body = document.createElement('div');
    ex.render(body);
    container.appendChild(body);
    const vid = document.createElement('div');
    vid.className='ex-vid';
    vid.innerHTML = `<span class="ic">🎥</span><div><div style="font-size:.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;">Vidéo explicative</div><a class="video-link" href="${ex.video}" target="_blank">Regarder sur YouTube →</a></div>`;
    container.appendChild(vid);
  }
};
