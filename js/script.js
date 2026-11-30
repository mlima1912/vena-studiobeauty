const WA="5511976091086"; // WhatsApp: (11) 97609-1086
const RESERVA="35,00"; // valor da reserva do horário (R$)
const S=[["Volume Brasileiro","2H30","70","Tufos leves de 3 a 4 fios que criam preenchimento marcante e macio. Ideal para quem gosta do olhar cheio.","★"],["Volume Luxo","2H45","80","Fios ultrafinos em tufos mais densos, para um olhar intenso, sofisticado e com acabamento impecável.","✧"],["Volume Foxy","2H30","70","Efeito alongado e levantado no canto externo, que desenha o olhar de gatinha com leveza e personalidade.","◆"],["Manutenção","1H30","50","Limpeza dos fios naturais, retirada das extensões soltas e preenchimento dos espaços vazios. A cada 15 a 21 dias.","↻"]];
const F=[["Quanto tempo dura o alongamento?","Os fios caem junto com o ciclo natural dos seus cílios. Com manutenção a cada 15 a 21 dias, o resultado se mantém bonito continuamente."],["O que preciso ter em casa no dia do atendimento?","Apenas uma mesa, uma cadeira e uma tomada perto de um cantinho tranquilo. Levo a iluminação de lupa e todo o material."],["Quais regiões você atende?","Atendo a cidade e região. O deslocamento está incluso em até 10 km; para distâncias maiores, combinamos a taxa no agendamento."],["Dói ou incomoda durante a aplicação?","Não. Você fica deitada com os olhos fechados e pode até cochilar. Faço pausas sempre que precisar."],["Posso molhar os cílios?","Após as primeiras 24 horas, sim. Basta evitar esfregar e produtos oleosos; envio todas as orientações no atendimento."],["Como funciona o pagamento?","Para garantir o horário, é feita uma reserva de R$ 35,00 via Pix, combinada pelo WhatsApp depois que eu confirmo a disponibilidade. O pagamento do serviço é feito no dia do atendimento, em Pix, dinheiro ou cartão."]];
const $=s=>document.querySelector(s),sel=$("#s");
sel.innerHTML='<option value="">Escolha o serviço</option>'+S.map(x=>`<option>${x[0]}</option>`).join("");
$("#sl").innerHTML=S.map(x=>`<div class="card"><div class="top"><span class="ic">${x[4]}</span><span class="tm">◷ ${x[1]}</span></div><h3>${x[0]}</h3><p>${x[3]}</p><div class="ft"><b>R$${x[2]}</b><a class="btn" href="#agendar" data-s="${x[0]}">Agendar</a></div></div>`).join("");
$("#fq").innerHTML=F.map(x=>`<div class="q"><button type="button">${x[0]}</button><div>${x[1]}</div></div>`).join("");
document.querySelectorAll(".q button").forEach(b=>b.onclick=()=>{const q=b.parentNode,o=q.classList.contains("open");document.querySelectorAll(".q").forEach(e=>e.classList.remove("open"));if(!o)q.classList.add("open")});
document.addEventListener("click",e=>{const a=e.target.closest("[data-s],[data-obs]");if(a){if(a.dataset.s)sel.value=a.dataset.s;if(a.dataset.obs&&!$("#o").value)$("#o").value=a.dataset.obs;}if(e.target.closest("nav a"))$("#nv").classList.remove("on")});
$("#mb").onclick=()=>$("#nv").classList.toggle("on");
$("#d").min=new Date().toISOString().split("T")[0];
$("#w").oninput=e=>{let v=e.target.value.replace(/\D/g,"").slice(0,11);e.target.value=v.length>6?`(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`:v.length>2?`(${v.slice(0,2)}) ${v.slice(2)}`:v};
$("#fm").onsubmit=e=>{e.preventDefault();const v=i=>$("#"+i).value.trim(),m=$("#ms");
if(!v("n")||v("w").replace(/\D/g,"").length<10||!sel.value||!v("d")||!v("b")){m.style.color="#a23b3b";m.textContent="Preencha nome, WhatsApp, serviço, data e bairro.";return}
if(!$("#ck").checked){m.style.color="#a23b3b";m.textContent="Marque a ciência da reserva de R$ "+RESERVA+" para garantir o horário.";return}
if(v("e")&&!/^\S+@\S+\.\S+$/.test(v("e"))){m.textContent="E-mail inválido.";return}
const dt=v("d").split("-").reverse().join("/");
const t=`Olá! Quero agendar.\n*Nome:* ${v("n")}\n*WhatsApp:* ${v("w")}\n*E-mail:* ${v("e")||"-"}\n*Serviço:* ${sel.value}\n*Período:* ${v("p")}\n*Data:* ${dt}\n*Local:* ${v("b")}\n*Obs.:* ${v("o")||"-"}\n*Reserva do horário:* R$ ${RESERVA} via Pix (ciente)`;
m.style.color="#527a52";m.textContent="Abrindo o WhatsApp para enviar sua solicitação…";window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,"_blank")};
/* ===== Avaliações ===== */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const card=r=>`<div class="card new"><div class="st">${"★".repeat(r.nota)}${"☆".repeat(5-r.nota)}</div><q>“${esc(r.texto)}”</q><footer>${esc(r.nome)}<small>${esc(r.servico)}</small></footer></div>`;
$("#rs").innerHTML='<option value="">Escolha o serviço</option>'+S.map(x=>`<option>${x[0]}</option>`).join("");
const LB=["","Ruim","Regular","Bom","Muito bom","Excelente"];let nota=0;
const sb=$("#stars");sb.innerHTML=[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="false" aria-label="${i} ${i>1?"estrelas":"estrela"}" data-n="${i}">★</button>`).join("");
const paint=n=>sb.querySelectorAll("button").forEach(b=>b.classList.toggle("on",+b.dataset.n<=n));
sb.querySelectorAll("button").forEach(b=>{const n=+b.dataset.n;
 b.onclick=()=>{nota=n;paint(n);sb.querySelectorAll("button").forEach(x=>x.setAttribute("aria-checked",+x.dataset.n===n));$("#stl").textContent=n+" de 5 — "+LB[n]};
 b.onmouseenter=()=>paint(n);b.onmouseleave=()=>paint(nota)});
$("#rvb").onclick=()=>{const f=$("#rvf"),o=f.hidden;f.hidden=!o;$("#rvb").setAttribute("aria-expanded",o);if(o)f.scrollIntoView({behavior:"smooth",block:"center"})};
$("#rvf").onsubmit=async e=>{e.preventDefault();const m=$("#rm"),n=$("#rn").value.trim(),s=$("#rs").value,t=$("#rt").value.trim();m.style.color="#a23b3b";
 if(!nota){m.textContent="Escolha a sua nota de 1 a 5 estrelas.";return}
 if(!n||!s||t.length<10){m.textContent="Preencha seu nome, o serviço e escreva seu depoimento (mín. 10 caracteres).";return}
 const bt=e.target.querySelector("button[type=submit]");bt.disabled=true;m.style.color="#527a52";m.textContent="Enviando…";
 try{const d=await api("depoimento",{nome:n,servico:s,texto:t,nota,site:$("#hp").value});
  m.textContent=d.publicado?"Obrigada! Seu depoimento já está no site.":"Obrigada pela avaliação! Seu depoimento foi recebido e aparece no site assim que for aprovado.";
  e.target.reset();nota=0;paint(0);$("#stl").textContent="Toque nas estrelas para avaliar";await carregarDep();if(tok&&!forcar)carregarAdmDep()}
 catch(x){m.style.color="#a23b3b";m.textContent=x.message}finally{bt.disabled=false}};

/* ===== Galeria / Administrador =====
   As fotos ficam na pasta img/galeria do site (com o índice galeria.json). Qualquer alteração feita
   pelo administrador é gravada lá pelo api.php, então todos os visitantes veem a galeria atualizada. */
const API="api/api.php",LISTA="img/galeria/galeria.json",KA="vena_token",FALL=[{src:"img/eye.jpg"},{src:"img/eye.jpg"},{src:"img/eye.jpg"}];
let G=[],tok="",modo="add",idx=0,forcar=false;
try{tok=sessionStorage.getItem(KA)||""}catch(e){}
const status=(t,ok)=>{const m=$("#ast");m.style.color=ok?"#527a52":"#a23b3b";m.textContent=t||""};
async function carregar(){
 try{const r=await fetch(LISTA+"?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0;const d=await r.json();G=(d.fotos||[]).map(x=>({id:x.id,src:x.src+"?v="+x.v}))}
 catch(e){G=FALL.slice()}
 gal()}
function gal(){
 const adm=!!tok&&!forcar;
 $("#gl").innerHTML=G.length?G.map((g,i)=>`<figure><img src="${g.src}" alt="Resultado ${i+1}" loading="lazy">${adm&&g.id?`<div class="ctl"><button type="button" data-a="t" data-id="${g.id}">Trocar</button><button type="button" data-a="d" data-id="${g.id}">Apagar</button></div>`:""}</figure>`).join(""):'<p class="sm">Nenhuma foto na galeria.</p>';
 const antes=$("#dadm").hidden;$("#dadm").hidden=!adm;$("#adm").hidden=!adm;if(adm&&antes)carregarAdmDep()}
const comp=f=>new Promise(r=>{const fr=new FileReader();fr.onerror=()=>r(null);fr.onload=()=>{const im=new Image();im.onerror=()=>r(null);im.onload=()=>{const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);r(c.toDataURL("image/jpeg",.85))};im.src=fr.result};fr.readAsDataURL(f)});
function sair(){tok="";try{sessionStorage.removeItem(KA)}catch(x){}gal()}
async function api(acao,b){
 if(location.protocol==="file:")throw new Error("Abra o site pelo endereço da hospedagem (http ou https). Direto do arquivo no computador o administrador não funciona.");
 let r,t,d;
 try{r=await fetch(`${API}?acao=${acao}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...b,token:tok})});t=await r.text()}
 catch(e){throw new Error("Sem conexão com o servidor. Verifique a internet e tente de novo.")}
 try{d=JSON.parse(t)}
 catch(e){throw new Error(r.status===404?"O arquivo api/api.php não foi encontrado. Envie a pasta api inteira para o mesmo local do index.html.":"A hospedagem não executou o api/api.php (resposta inesperada, código "+r.status+"). Ela precisa ter PHP. Abra o endereço api/verificar.php no navegador para ver o diagnóstico.")}
 if(r.status===401&&tok){sair();throw new Error("Sessão expirada. Entre novamente.")}
 if(!r.ok)throw new Error(d.erro||"Erro no servidor.");return d}
const abrir=()=>{$("#lg").hidden=false;$("#lm").textContent="";$("#lu").focus()};
const fechar=()=>{$("#lg").hidden=true;$("#lgf").reset()};
$("#al").onclick=()=>{if(tok&&!forcar)location.hash="galeria";else abrir()};
$("#lc").onclick=fechar;$("#lg").onclick=e=>{if(e.target.id==="lg")fechar()};
$("#lgf").onsubmit=async e=>{e.preventDefault();const m=$("#lm");m.style.color="#a23b3b";m.textContent="Entrando…";
 try{const d=await api("login",{usuario:$("#lu").value.trim(),senha:$("#lp").value});tok=d.token;fechar();
  if(d.trocar){forcar=true;gal();abrirPg(true)}else{try{sessionStorage.setItem(KA,tok)}catch(x){}gal();location.hash="galeria"}}
 catch(x){m.textContent=x.message}};
/* troca de login e senha (obrigatória no primeiro acesso) */
const abrirPg=f=>{$("#pt").textContent=f?"Primeiro acesso: crie seu novo login":"Alterar login e senha";$("#pd").textContent=f?"Por segurança, troque o login e a senha provisórios antes de continuar.":"Defina o novo usuário e a nova senha do administrador.";$("#pm").textContent="";$("#pg").hidden=false;$("#nu").focus()};
const fecharPg=()=>{$("#pg").hidden=true;$("#pgf").reset()};
$("#pc").onclick=()=>{fecharPg();if(forcar){forcar=false;sair()}};
$("#pg").onclick=e=>{if(e.target.id==="pg"&&!forcar)fecharPg()};
$("#pw").onclick=()=>{forcar=false;abrirPg(false)};
$("#pgf").onsubmit=async e=>{e.preventDefault();const m=$("#pm");m.style.color="#a23b3b";const u=$("#nu").value.trim(),s=$("#ns").value;
 if(!/^[A-Za-z0-9._@-]{3,40}$/.test(u)){m.textContent="Usuário: de 3 a 40 letras, números, ponto, hífen ou @.";return}
 if(s.length<8){m.textContent="A senha precisa ter pelo menos 8 caracteres.";return}
 if(s!==$("#ns2").value){m.textContent="As senhas não são iguais.";return}
 try{const d=await api("acesso",{usuario:u,senha:s});tok=d.token;forcar=false;try{sessionStorage.setItem(KA,tok)}catch(x){}fecharPg();gal();status("Novo login e senha salvos.",1);location.hash="galeria"}
 catch(x){m.textContent=x.message}};
$("#out").onclick=sair;
$("#addf").onclick=()=>{modo="add";$("#fi").multiple=true;$("#fi").click()};
$("#gl").onclick=async e=>{const b=e.target.closest("[data-a]");if(!b)return;const id=+b.dataset.id;
 if(b.dataset.a==="t"){modo="t";idx=id;$("#fi").multiple=false;$("#fi").click();return}
 if(!confirm("Apagar esta foto da galeria?"))return;
 try{status("Apagando…",1);await api("apagar",{id});status("Foto apagada.",1);await carregar()}catch(x){status(x.message)}};
$("#fi").onchange=async e=>{const fs=[...e.target.files];e.target.value="";if(!fs.length)return;
 try{status("Salvando na pasta img/galeria…",1);let ok=0;
  for(const f of fs){const d=await comp(f);if(!d)continue;if(modo==="t")await api("trocar",{id:idx,imagem:d});else await api("adicionar",{imagem:d});ok++}
  status(ok?(modo==="t"?"Foto trocada e salva na pasta img/galeria.":ok+" foto(s) salva(s) na pasta img/galeria."):"Nenhum arquivo de imagem válido.",ok);await carregar()}
 catch(x){status(x.message)}};
$("#rst").onclick=async()=>{if(!confirm("Restaurar a galeria original? As fotos atuais serão apagadas."))return;
 try{await api("restaurar",{});status("Galeria original restaurada.",1);await carregar()}catch(x){status(x.message)}};
carregar().then(()=>{if(location.hash==="#admin"){if(tok&&!forcar)location.hash="galeria";else abrir()}});
addEventListener("hashchange",()=>{if(location.hash==="#admin"){if(tok&&!forcar)location.hash="galeria";else abrir()}});
/* ===== Depoimentos salvos (api/dados/depoimentos.json) ===== */
async function carregarDep(){
 try{const d=await api("depoimentos",{});document.querySelectorAll("#rv .dyn").forEach(x=>x.remove());
  $("#rv").insertAdjacentHTML("beforeend",d.itens.map(r=>card(r).replace('class="card new"','class="card new dyn"')).join(""))}catch(x){}}
async function carregarAdmDep(){
 try{const d=await api("dep_lista",{});
  $("#dlist").innerHTML=d.itens.length?d.itens.map(r=>`<div class="dit"><div class="dh"><span class="st">${"★".repeat(r.nota)}${"☆".repeat(5-r.nota)}</span><span class="tag ${r.ok?"on":""}">${r.ok?"Publicado":"Pendente"}</span></div><q>${esc(r.texto)}</q><div class="sm"><b>${esc(r.nome)}</b> · ${esc(r.servico)} · ${esc(r.data||"")}</div><div class="da">${r.ok?"":`<button class="btn" type="button" data-d="ap" data-id="${r.id}">Aprovar</button>`}<button class="btn o" type="button" data-d="ex" data-id="${r.id}">Apagar</button></div></div>`).join(""):'<p class="sm">Nenhum depoimento recebido ainda.</p>'}
 catch(x){$("#dlist").innerHTML=`<p class="msg">${esc(x.message)}</p>`}}
$("#dlist").onclick=async e=>{const b=e.target.closest("[data-d]");if(!b)return;const id=+b.dataset.id;
 if(b.dataset.d==="ex"&&!confirm("Apagar este depoimento?"))return;
 try{await api(b.dataset.d==="ap"?"dep_aprovar":"dep_apagar",{id});await carregarAdmDep();await carregarDep()}catch(x){alert(x.message)}};
carregarDep();
