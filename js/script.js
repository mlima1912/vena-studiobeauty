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
$("#rs").innerHTML='<option value="">Escolha o serviço</option>'+S.map(x=>`<option>${x[0]}</option>`).join("");
const LB=["","Ruim","Regular","Bom","Muito bom","Excelente"];let nota=0;
const sb=$("#stars");sb.innerHTML=[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="false" aria-label="${i} ${i>1?"estrelas":"estrela"}" data-n="${i}">★</button>`).join("");
const paint=n=>sb.querySelectorAll("button").forEach(b=>b.classList.toggle("on",+b.dataset.n<=n));
sb.querySelectorAll("button").forEach(b=>{const n=+b.dataset.n;
 b.onclick=()=>{nota=n;paint(n);sb.querySelectorAll("button").forEach(x=>x.setAttribute("aria-checked",+x.dataset.n===n));$("#stl").textContent=n+" de 5 — "+LB[n]};
 b.onmouseenter=()=>paint(n);b.onmouseleave=()=>paint(nota)});
$("#rvb").onclick=()=>{const f=$("#rvf"),o=f.hidden;f.hidden=!o;$("#rvb").setAttribute("aria-expanded",o);if(o)f.scrollIntoView({behavior:"smooth",block:"center"})};
$("#rvf").onsubmit=e=>{e.preventDefault();const m=$("#rm"),n=$("#rn").value.trim(),s=$("#rs").value,t=$("#rt").value.trim();
 m.style.color="#a23b3b";
 if(!nota){m.textContent="Escolha a sua nota de 1 a 5 estrelas.";return}
 if(!n||!s||t.length<10){m.textContent="Preencha seu nome, o serviço e escreva seu depoimento (mín. 10 caracteres).";return}
 const msg=`Novo depoimento ⭐\n*Nota:* ${nota}/5 (${LB[nota]})\n*Nome:* ${n}\n*Serviço:* ${s}\n*Depoimento:* ${t}\n\n— HTML pronto para o site —\n<div class="card"><div class="st">${"★".repeat(nota)}${"☆".repeat(5-nota)}</div><q>“${t.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}”</q><footer>${n.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}<small>${s}</small></footer></div>`;
 m.style.color="#527a52";m.textContent="Obrigada pela avaliação! Abrindo o WhatsApp para enviar…";
 window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,"_blank");
 e.target.reset();nota=0;paint(0);$("#stl").textContent="Toque nas estrelas para avaliar"};
