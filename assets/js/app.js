function show(id){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.navlinks a').forEach(a=>a.classList.remove('active'));
  const act=document.querySelector('.navlinks a[href="#'+id+'"]');
  if(act) act.classList.add('active');
  window.scrollTo(0,0);
}
function toggleTheme(){
  document.body.classList.toggle('dark');
  const b=document.getElementById('themeBtn');
  b.textContent=document.body.classList.contains('dark')?'☀️ Clair':'🌙 Sombre';
}
let scoreTotal=0, maxScore=0;
function updateProgress(s,m){
  maxScore=m; scoreTotal=s;
  const pct=m?Math.round((s/m)*100):0;
  const f=document.getElementById('gFill'); const t=document.getElementById('gTxt');
  if(f){f.style.width=pct+'%';} if(t){t.textContent=pct+'%';}
}
updateProgress(0,0);

/* ---------- EX 1 : sous-reseau ---------- */
function calcSub(){
  const ip=document.getElementById('subIp').value;
  const mask=parseInt(document.getElementById('subMask').value);
  const res=document.getElementById('subRes'); const ans=document.getElementById('subAns');
  if(!ip||isNaN(mask)||mask<0||mask>32){res.className='feedback err';res.textContent='IP ou masque invalide.';res.style.display='block';return;}
  const parts=ip.split('.').map(Number);
  if(parts.some(p=>p<0||p>255)){res.className='feedback err';res.textContent='IP invalide.';res.style.display='block';return;}
  let mb='';
  for(let i=0;i<32;i++) mb+=i<mask?'1':'0';
  const mo=[mb.slice(0,8),mb.slice(8,16),mb.slice(16,24),mb.slice(24,32)].map(b=>parseInt(b,2));
  const net=parts.map((p,i)=>p&mo[i]);
  const inv=mo.map(m=>255^m);
  const bcast=net.map((n,i)=>n|inv[i]);
  const first=[...net]; first[3]+=1;
  const last=[...bcast]; last[3]-=1;
  const hosts=Math.pow(2,32-mask)-2;
  ans.innerHTML=`<strong>Réseau :</strong> ${net.join('.')}<br><strong>Masque :</strong> ${mo.join('.')}<br><strong>Broadcast :</strong> ${bcast.join('.')}<br><strong>1ère IP hôte :</strong> ${first.join('.')}<br><strong>Dernière IP hôte :</strong> ${last.join('.')}<br><strong>Nombre d'hôtes :</strong> ${hosts}`;
  res.className='feedback ok';res.textContent='Calcul effectué !';res.style.display='block';
  updateProgress(scoreTotal+1,maxScore+1);
}

/* ---------- EX 2 : masque pour hôtes ---------- */
const hostQuestions=[{net:'10.0.0.0',hosts:50,ans:6},{net:'192.168.1.0',hosts:10,ans:4},{net:'172.16.0.0',hosts:500,ans:9},{net:'192.168.10.0',hosts:1000,ans:8},{net:'10.10.0.0',hosts:2000,ans:7}];
let curHostQ=0;
function newMaskQuest(){
  curHostQ=Math.floor(Math.random()*hostQuestions.length);
  const q=hostQuestions[curHostQ];
  document.getElementById('netQ').textContent=q.net;
  document.getElementById('hostQ').textContent=q.hosts;
  document.getElementById('maskAns').value='';
  document.getElementById('maskRes').style.display='none';
}
function checkMask(){
  const q=hostQuestions[curHostQ];
  const v=parseInt(document.getElementById('maskAns').value);
  const r=document.getElementById('maskRes');
  maxScore++;
  if(v===q.ans){r.className='feedback ok';r.textContent='Correct ! /'+q.ans+' = '+(Math.pow(2,32-q.ans)-2)+' hôtes.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Incorrect. Réponse : /'+q.ans+'.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}
newMaskQuest();

/* ---------- EX 3 : commande Linux ---------- */
function checkLinuxCmd(){
  const v=document.getElementById('linuxCmd').value.trim().toLowerCase();
  const r=document.getElementById('linuxRes');
  maxScore++;
  if(v==='ip a'||v==='ip addr'||v.includes('ip a')||v.includes('ip addr')){r.className='feedback ok';r.textContent='Correct ! `ip a`.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Incorrect. Réponse : `ip a`.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 4 : ports ---------- */
const protoQuestions=[{proto:'HTTPS',port:443},{proto:'HTTP',port:80},{proto:'SSH',port:22},{proto:'DNS',port:53},{proto:'DHCP',port:67},{proto:'SMTP',port:25},{proto:'RDP',port:3389},{proto:'SMB',port:445},{proto:'NTP',port:123},{proto:'SNMP',port:161}];
let curProtoQ=0;
function newProtoQuest(){
  curProtoQ=Math.floor(Math.random()*protoQuestions.length);
  document.getElementById('protoQ').textContent=protoQuestions[curProtoQ].proto;
  document.getElementById('portAns').value='';
  document.getElementById('portRes').style.display='none';
}
function checkPort(){
  const q=protoQuestions[curProtoQ];
  const v=parseInt(document.getElementById('portAns').value);
  const r=document.getElementById('portRes');
  maxScore++;
  if(v===q.port){r.className='feedback ok';r.textContent='Correct ! '+q.proto+' = port '+q.port+'.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Incorrect. '+q.proto+' = port '+q.port+'.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}
newProtoQuest();

/* ---------- EX 5 : PowerShell AD ---------- */
function checkPS(){
  const v=document.getElementById('psAns').value.toLowerCase();
  const r=document.getElementById('psRes');
  maxScore++;
  const ok=v.includes('-name')&&v.includes('dupont')&&v.includes('samaccountname')&&v.includes('ou');
  if(ok){r.className='feedback ok';r.textContent='Bonne structure.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Il faut -Name, -SamAccountName et -Path (OU).';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}
function showPSIndice(){document.getElementById('psIndice').style.display='block';document.getElementById('psIndice').textContent='Indice : utilise -Name "Dupont" -SamAccountName "dupont" -Path "OU=Users,DC=entreprise,DC=local"';}
function showPSReponse(){document.getElementById('psReponse').style.display='block';document.getElementById('psReponse').textContent='New-ADUser -Name "Dupont" -SamAccountName "dupont" -Path "OU=Users,DC=entreprise,DC=local" -AccountPassword (ConvertTo-SecureString "P@ssw0rd!" -AsPlainText -Force) -Enabled $true';}

/* ---------- EX 6 : chmod ---------- */
function checkChmod(){
  const v=document.getElementById('chmodAns').value.trim();
  const r=document.getElementById('chmodRes');
  maxScore++;
  if(v==='755'){r.className='feedback ok';r.textContent='Correct ! 755 = rwxr-xr-x.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Incorrect. Réponse : 755.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 7 : systemd ---------- */
function checkSysd(){
  const v=document.getElementById('sysdAns').value.toLowerCase();
  const r=document.getElementById('sysdRes');
  maxScore++;
  if(v.includes('enable')&&v.includes('now')){r.className='feedback ok';r.textContent='Correct ! `systemctl enable --now service`.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Utilise `systemctl enable --now nom_service`.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 8 : scenario AD ---------- */
function checkAD(){
  const v=document.getElementById('adScen').value.toLowerCase();
  const r=document.getElementById('adRes'); const corr=document.getElementById('adCorrection');
  maxScore++;
  const ok=v.includes('verrouill')||v.includes('désactiv')||v.includes('desactiv')||v.includes('compte')||v.includes('contrôleur')||v.includes('controleur')||v.includes('dns')||v.includes('connectivité')||v.includes('heure');
  if(ok){r.className='feedback ok';r.textContent='Bonne approche.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Vérifie le compte, le DC et le DNS.';r.style.display='block';}
  corr.style.display='block';
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 9 : sauvegarde ---------- */
function checkBackup(){
  const v=document.getElementById('backupAns').value.toLowerCase();
  const r=document.getElementById('backupRes');
  maxScore++;
  const ok=v.includes('3')&&v.includes('2')&&v.includes('1')&&(v.includes('copie')||v.includes('support')||v.includes('hors site'));
  if(ok){r.className='feedback ok';r.textContent='Correct ! 3 copies, 2 supports, 1 hors site.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Rappel : 3 copies, 2 supports différents, 1 hors site.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 10 : RTO/RPO ---------- */
function checkRtoRpo(){
  const v=document.getElementById('rtoRpo').value;
  const r=document.getElementById('rtoRpoRes');
  maxScore++;
  if(v==='RPO'){r.className='feedback ok';r.textContent='Correct ! RPO = perte de données max.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='C est le RPO (Recovery Point Objective).';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 11 : pare-feu ---------- */
function checkFw(){
  const v=parseInt(document.getElementById('fwPort').value);
  const r=document.getElementById('fwRes');
  maxScore++;
  if(v===443){r.className='feedback ok';r.textContent='Correct ! HTTPS = port 443.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Incorrect. Port HTTPS = 443.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 12 : VPN ---------- */
function checkVpn(){
  const v=document.getElementById('vpnAns').value.toLowerCase();
  const r=document.getElementById('vpnRes');
  maxScore++;
  const ok=v.includes('ipsec')||v.includes('site')||v.includes('tunnel');
  if(ok){r.className='feedback ok';r.textContent='Correct ! VPN IPsec site-à-site.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Recommande un VPN IPsec site-à-site.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 13 : Bash ---------- */
function checkBash(){
  const v=document.getElementById('bashConcat').value;
  const r=document.getElementById('bashRes');
  maxScore++;
  if(v==='${DATE}'||v==='$DATE'){r.className='feedback ok';r.textContent='Correct ! $DATE ou ${DATE}.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Utilise $DATE ou ${DATE}.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 14 : PowerShell filter ---------- */
function checkPsFilter(){
  const v=document.getElementById('psFilter').value.toLowerCase();
  const r=document.getElementById('psFilterRes');
  maxScore++;
  if(v.includes('where-object')&&v.includes('status')&&v.includes('running')){r.className='feedback ok';r.textContent='Correct ! `Where-Object { $_.Status -eq "Running" }`.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Utilise `Where-Object { $_.Status -eq "Running" }`.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 15 : niveaux ---------- */
function checkNiveau(){
  const v=document.getElementById('niveau').value;
  const r=document.getElementById('niveauRes');
  maxScore++;
  if(v==='N3'){r.className='feedback ok';r.textContent='Correct ! N3 = expert / éditeur.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='C est le niveau N3.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- EX 16 : ticketing ---------- */
function checkTicket(){
  const v=document.getElementById('ticketAns').value.toLowerCase();
  const r=document.getElementById('ticketRes');
  maxScore++;
  if(v.includes('glpi')||v.includes('osticket')||v.includes('jira')){r.className='feedback ok';r.textContent='Correct ! GLPI très utilisé en BTS SIO.';r.style.display='block';scoreTotal++;}
  else{r.className='feedback err';r.textContent='Exemple attendu : GLPI, OSTicket ou Jira.';r.style.display='block';}
  updateProgress(scoreTotal,maxScore);
}

/* ---------- QUIZ ---------- */
const quizData=[
  {q:"Quelle adresse IPv4 est une adresse privée de classe C ?",o:["10.0.0.1","172.16.0.1","192.168.1.1","8.8.8.8"],a:2},
  {q:"Quel rôle Windows gère l'annuaire centralisé ?",o:["DNS","DHCP","AD DS","RDS"],a:2},
  {q:"Quelle commande Linux affiche les interfaces ?",o:["ipconfig","ip a","netstat","ifconfig /all"],a:1},
  {q:"Que signifie RTO ?",o:["Recovery Time Objective","Recovery Point Objective","Rapid Technical Op","Real Time Op"],a:0},
  {q:"Quel protocole résout les noms de domaine en IP ?",o:["DHCP","DNS","ARP","NTP"],a:1},
  {q:"Quel hyperviseur est Type 1 ?",o:["VirtualBox","VMware ESXi","VMware Workstation","Parallels"],a:1},
  {q:"Règle de sauvegarde 3-2-1 ?",o:["3 copies, 2 supports, 1 hors site","3 sauvegardes/jour","2 serveurs, 1 cloud","1 copie sur 3 disques"],a:0},
  {q:"Port SSH par défaut ?",o:["21","22","23","80"],a:1},
  {q:"Cmdlet PowerShell installer AD DS ?",o:["Install-WindowsFeature AD-Domain-Services","Install-ADDSForest","Add-ADDomainController","Enable-ADDS"],a:0},
  {q:"Principe du moindre privilège ?",o:["Tous admin","Chaque utilisateur n'a que les droits nécessaires","Seul le DSI a des droits","Personne n'a de droits"],a:1}
];
let quizAnswers=new Array(quizData.length).fill(null);
function initQuiz(){
  const c=document.getElementById('quizContainer'); c.innerHTML='';
  quizData.forEach((it,i)=>{
    const d=document.createElement('div'); d.className='qbox';
    d.innerHTML=`<p>${i+1}. ${it.q}</p><div class="opts" id="qopts${i}"></div>`;
    it.o.forEach((op,oi)=>{
      const l=document.createElement('label');
      l.innerHTML=`<input type="radio" name="q${i}" value="${oi}" onchange="quizSel(${i},${oi})"> ${op}`;
      d.querySelector('.opts').appendChild(l);
    });
    c.appendChild(d);
  });
}
function quizSel(q,o){quizAnswers[q]=o;}
function verifierQuiz(){
  let score=0;
  quizData.forEach((it,i)=>{if(quizAnswers[i]===it.a)score++;});
  const r=document.getElementById('quizResult');
  r.style.display='block';
  r.className='quiz-res';
  r.style.background=score>=7?'#d1fae5':score>=4?'#fef3c7':'#fee2e2';
  r.style.color=score>=7?'#065f46':score>=4?'#92400e':'#991b1b';
  r.textContent=`Score : ${score} / ${quizData.length}`+(score===quizData.length?' — Excellent !':score>=7?' — Très bien.':score>=4?' — Bien, révisez.':' — Revoyez les modules.');
  updateProgress(scoreTotal+score,maxScore+quizData.length);
}
initQuiz();