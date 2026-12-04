const chat = document.getElementById("chat");
const input = document.getElementById("msgInput");
const btn = document.getElementById("btnEnviar");
let respuestasUsuario = [];
let puntaje = 0;

const sesionUsuario = JSON.parse(localStorage.getItem("usuario") || "null");
const nombreUsuario = sesionUsuario?.usuario || sesionUsuario?.username || "User0001";
const avatarUsuario = sesionUsuario?.foto_perfil || sesionUsuario?.foto || "till.jpeg";

let nivel = localStorage.getItem("nivelAntonio") || sesionUsuario?.nivel || sesionUsuario?.nivel_actual || "A1-A2";
const nivelTxt = document.getElementById("nivelTxt");
if (nivelTxt) nivelTxt.textContent = "Nivel: " + nivel;

const avatarBarra = document.querySelector(".avatar img");
const nombreBarra = document.querySelector(".avatar .username");
if (nombreBarra) nombreBarra.textContent = nombreUsuario;
if (avatarBarra) {
  avatarBarra.src = avatarUsuario;
  avatarBarra.addEventListener("error", function () {
    this.src = "till.jpeg";
  });
}
const layoutListening = document.getElementById("layoutListening");
const btnToggleMenu = document.getElementById("btnToggleMenu");

if (btnToggleMenu && layoutListening) {
  btnToggleMenu.addEventListener("click", () => {
    const oculto = layoutListening.classList.toggle("menu-oculto");
    btnToggleMenu.setAttribute("aria-expanded", String(!oculto));
    btnToggleMenu.textContent = oculto ? "☰ Mostrar menú" : "☰ Ocultar menú";
  });
}
let historiaId = null;
let indicePregunta = 0;
let paso = "elegir";

const BANCO = {
  sarah: {
    titulo: "Sarah's Morning",
    lectura: "Hi, my name is Sarah. I live in London. Every morning, I make myself a cup of coffee and go for a walk. Then I take a shower and put on my work uniform. Finally, I head off to work. I usually have a busy morning.",
    preguntas: [
      { pregunta: "Where does Sarah live?", claves: ["london"], pista: "Capital de Inglaterra" },
      { pregunta: "What does Sarah make every morning?", claves: ["coffee"], pista: "Bebida caliente" },
      { pregunta: "Complete: I usually have a  morning", claves: ["busy"], pista: "Mucho trabajo" },
      { pregunta: "What's the last thing Sarah does in the morning?", claves: ["go to work", "work"], pista: "Se va a trabajar" },
      { pregunta: "Where is Sarah's uniform from?", claves: ["work"], pista: "De su trabajo" }
    ]
  },
  tom: {
    titulo: "Tom's Pets",
    lectura: "Hi, my name is Tom, and I'm going to tell you about my cat, Mr. Whiskers. He's 5 years old, gray, and has fluffy fur. He's also a real sleepyhead. His favorite food is canned tuna. I love my cat.",
    preguntas: [
      { pregunta: "What kind of animal is Mr. Whiskers?", claves: ["cat"], pista: "Miau" },
      { pregunta: "How old is Mr. Whiskers?", claves: ["5", "5 years"], pista: "Numero 5" },
      { pregunta: "Mr. Whiskers fur, is it ?", claves: ["fluffy"], pista: "Suave y esponjoso" },
      { pregunta: "Does Tom love his cat?", claves: ["yes"], pista: "Si" },
      { pregunta: "What is Mr. Whiskers' favorite food?", claves: ["tuna"], pista: "Pescado" }
    ]
  },
  maria: {
    titulo: "Maria's family Diner",
    lectura: "Maria and her family prepare a special dinner every December 16th, since it's her parents' anniversary. Maria's mom buys the ingredients in the morning and starts cooking at noon with the help of Maria's brother. Maria's dad helps set the table, her sister puts on movies on TV, and Maria prepares the drinks. It's a family night.",
    preguntas: [
      { pregunta: "When is Maria's family dinner?", claves: ["december 16", "16th"], pista: "Diciembre" },
      { pregunta: "Who buys the ingredients?", claves: ["mom", "mother"], pista: "Su mama" },
      { pregunta: "Maria's mom makes dinner with the help of ?", claves: ["brother"], pista: "Su hermano" },
      { pregunta: "What does Maria's dad do?", claves: ["set the table", "table"], pista: "Pone la mesa" },
      { pregunta: "Is Maria's sister making the drinks?", claves: ["no"], pista: "No, es Maria" }
    ]
  },
  sua: {
    titulo: "What is Sua going to wear today?",
    lectura: "It's a cold day today. Sua doesn't know what to wear; she wanted to wear a white dress, but it's really cold today, so she decides to wear gray jeans, a white T-shirt, brown boots, and a red sweater instead. But she's still cold, so she also puts on a brown scarf and black gloves. Now she's not cold anymore.",
    preguntas: [
      { pregunta: "What color was the dress Sua originally wanted to wear?", claves: ["white"], pista: "Color blanco" },
      { pregunta: "Why did she decide not to wear the dress?", claves: ["cold"], pista: "Hacia frio" },
      { pregunta: "What did she choose instead of the dress?", claves: ["jeans", "sweater"], pista: "Jeans grises y sueter rojo" },
      { pregunta: "What extra items did she put on when she was still cold?", claves: ["scarf", "gloves"], pista: "Bufanda y guantes" },
      { pregunta: "How did she feel after putting on the scarf and gloves?", claves: ["not cold"], pista: "Ya no tenia frio" }
    ]
  },
  ivan: {
    titulo: "What did Ivan cook yesterday?",
    lectura: "Yesterday, Ivan was really cold, so he decided to make a delicious chocolate atole. He used 4 cups of milk, a quarter of a cup of cornstarch, a bar of chocolate, a quarter cup of sugar, and a cinnamon stick to make it. First, he heated the milk with the cinnamon and chocolate, stirring until it came to a boil. Then he dissolved the cornstarch in cold water and added it to the milk. Finally, he let it simmer over low heat for 8 minutes. He says it's his secret recipe.",
    preguntas: [
      { pregunta: "What was Ivan making yesterday?", claves: ["atole", "chocolate atole"], pista: "Bebida de chocolate" },
      { pregunta: "Why did he decide to make it?", claves: ["cold"], pista: "Tenia frio" },
      { pregunta: "How many cups of milk did he use?", claves: ["4", "four"], pista: "Numero 4" },
      { pregunta: "What did he heat first with the cinnamon and chocolate?", claves: ["milk"], pista: "Leche" },
      { pregunta: "How long did he let it simmer?", claves: ["8 minutes", "8"], pista: "8 minutos" }
    ]
  },
  sophia: {
    titulo: "Sophia's Dream Job",
    lectura: "Sophia, what's your dream job? Well, my dream job is to be an architect; it's something I've dreamed of since I was a little girl. My father was also an architect, and I used to help him draw up plans or build scale models. When I was eight, my parents gave me a huge Lego set. It was amazing. I spent my afternoons designing increasingly complex structures. I remember that time as one of the best parts of my childhood, and in fact, I'm currently studying hard to get into college next year.",
    preguntas: [
      { pregunta: "What is Sophia's dream job?", claves: ["architect"], pista: "Disena edificios" },
      { pregunta: "How did her father influence her?", claves: ["architect"], pista: "Su papa tambien era..." },
      { pregunta: "What gift did she receive when she was eight?", claves: ["lego"], pista: "Bloques para construir" },
      { pregunta: "How did Lego impact her childhood?", claves: ["designing", "structures"], pista: "Disenaba estructuras" },
      { pregunta: "What is Sophia doing now?", claves: ["studying"], pista: "Estudia mucho" }
    ]
  },
  hyuna: {
    titulo: "Hyuna's first trip Alone",
    lectura: "Last year, Hyuna decided to plan her first solo trip to Kyoto. Although she was a little nervous at first about traveling alone, she was eager to explore a different culture at her own pace. Months before leaving, she carefully researched the destination and booked a cozy hostel in the city center. During her stay, she visited ancient temples, sampled the local cuisine, and strolled through the historic streets at sunset. Without a doubt, the most valuable part of the experience was that she learned to trust herself and solve minor problems on her own. Since returning home, Hyuna has been planning her next adventure abroad.",
    preguntas: [
      { pregunta: "Where did Hyuna travel?", claves: ["kyoto"], pista: "Ciudad de Japon" },
      { pregunta: "How did Hyuna prepare?", claves: ["researched", "hostel"], pista: "Investigo y reservo" },
      { pregunta: "What did she enjoy in Kyoto?", claves: ["temples", "cuisine"], pista: "Templos y comida" },
      { pregunta: "What was the most valuable part?", claves: ["trust herself", "solve"], pista: "Confiar en ella" },
      { pregunta: "What has Hyuna been doing since she returned?", claves: ["planning"], pista: "Planeando su proximo viaje" }
    ]
  },
  antonio: {
    titulo: "Antonio's professional Proyect",
    lectura: "After years of working as a language teacher and software developer, Antonio decided to launch his own professional project: an innovative digital platform for learning English. He had realized that many traditional students became frustrated due to a lack of interactive and personalized practice, so he set out to transform that experience. The platform combines AI-powered lessons with real-time conversation sessions with native speakers. In addition, Antonio designed an analytics tool that assesses users' progress and tailors content based on their strengths and areas for improvement. Although he faced financial and technical challenges during the initial development phase, his perseverance enabled him to launch a functional beta version last month. Currently, Antonio's team is gathering feedback from early users to optimize the interface before the official launch.",
    preguntas: [
      { pregunta: "What inspired Antonio to launch his platform?", claves: ["frustration", "frustrated"], pista: "Frustracion de estudiantes" },
      { pregunta: "What are the key features?", claves: ["ai", "native"], pista: "IA y nativos" },
      { pregunta: "What challenges did he face?", claves: ["financial", "technical"], pista: "Dinero y tecnologia" },
      { pregunta: "What is his team doing before launch?", claves: ["feedback"], pista: "Recogiendo opiniones" },
      { pregunta: "What is the main goal?", claves: ["accessible", "quality"], pista: "Acceso global" }
    ]
  },
  school: {
    titulo: "Should school be online? school debate",
    lectura: "Emma thinks school should be online because students can learn at their own pace and save time on transportation. She says online classes give more freedom to organize homework. On the other hand, Liam thinks school should be in person because students learn better when they talk face to face with teachers and friends. He says in person classes help students concentrate and make friends. At the end, the teacher says both options have advantages and the best school is the one that combines both.",
    preguntas: [
      { pregunta: "Why does Emma think school should be online?", claves: ["own pace", "transportation"], pista: "Su propio ritmo" },
      { pregunta: "What does Emma say about homework?", claves: ["freedom"], pista: "Mas libertad" },
      { pregunta: "Why does Liam prefer in person school?", claves: ["face to face"], pista: "Cara a cara" },
      { pregunta: "What does Liam say about concentration?", claves: ["concentrate", "friends"], pista: "Concentrarse y amigos" },
      { pregunta: "What does the teacher conclude?", claves: ["both", "combines"], pista: "Ambas opciones" }
    ]
  },
  till: {
    titulo: "Till talks about climate change",
    lectura: "Till is worried about climate change. He says the planet is getting warmer because of pollution and deforestation. He explains that factories, cars and plastic waste are damaging the air, water and soil. Till also says we can help by recycling, using less plastic, planting trees and using public transportation. He believes that if young people take action now, we can still protect the planet for future generations.",
    preguntas: [
      { pregunta: "Why is Till worried?", claves: ["warmer", "pollution"], pista: "Planeta mas caliente" },
      { pregunta: "What three things are damaging the planet?", claves: ["factories", "cars", "plastic"], pista: "Fabricas, coches, plastico" },
      { pregunta: "What can we do to help?", claves: ["recycling", "planting", "plastic"], pista: "Reciclar, plantar arboles" },
      { pregunta: "What does Till believe about young people?", claves: ["take action", "protect"], pista: "Si actuan ahora" },
      { pregunta: "Who will benefit if we protect the planet?", claves: ["future generations", "future"], pista: "Generaciones futuras" }
    ]
  },
  odyssey: {
    titulo: "The Odyssey",
    lectura: "Following a decade of brutal attrition on the plains of Troy, Odysseus set his sights on a deceptively modest ambition: returning to Ithaca to reunite with his wife, Penelope, and his son, Telemachus. Yet in the unforgiving world of Greek myth, human determination rarely goes unchallenged by divine caprice. Having blinded the Cyclops Polyphemus—and, in a fatal lapse of pride, boasted of the deed—Odysseus incurred the relentless wrath of Poseidon, transforming what ought to have been a straightforward voyage into a ten-year ordeal of tempests, seductive traps, and agonizing delays. To view The Odyssey merely as a catalogue of mythical monsters, however, is to overlook its sharper psychological toll. Every triumph exacted a steep personal price: outwitting Polyphemus cost him the goodwill of the gods; resisting the intoxicating allure of the Sirens’ song meant binding himself to the mast in complete helplessness; and watching his entire crew perish forced him to weigh survival against devastating loss. By the time he finally washed ashore in Ithaca, the celebrated strategist of Troy had been whittled down to a solitary castaway, haunted as much by his own choices as by the deities who conspired against him. Nor did setting foot on native soil offer immediate sanctuary. Finding his household overrun by opportunistic suitors vying for Penelope’s hand, Odysseus had to swallow his royal pride and adopt the guise of a frail beggar, enduring their casual humiliation until the precise moment he could reclaim his home. Ultimately, Homer’s epic endures because it reframes homecoming not as a simple return to a place on a map, but as a hard-won reclamation of identity—made meaningful only by the enduring loyalty of the people who refuse to let our memory fade in our absence.",
    preguntas: [
      { pregunta: "What deeper meaning does the narrator give to Odysseus's desire to return home?", claves: ["identity", "reclamation", "home", "loyalty"], pista: "Reconstrucción de identidad y lealtad" },
      { pregunta: "How did Odysseus's own behavior worsen Poseidon's hostility toward him?", claves: ["pride", "boasted", "blinded", "polyphemus"], pista: "Orgullo al presumir y cegar al cíclope" },
      { pregunta: "Why does the passage argue that Odysseus's victories carried a steep psychological cost?", claves: ["crew", "loss", "sirens", "helplessness", "cost"], pista: "Pérdida de su tripulación y desamparo" },
      { pregunta: "Why did Odysseus disguise himself as a beggar instead of immediately confronting the suitors?", claves: ["beggar", "pride", "humiliation", "reclaim"], pista: "Contener el orgullo y esperar el momento" },
      { pregunta: "According to the conclusion, what truly defines homecoming beyond geography?", claves: ["loyalty", "memory", "people", "identity"], pista: "Lealtad de quienes conservan tu memoria" }
    ]
  },
  troy: {
    titulo: "The Fall of Troy",
    lectura: "For ten years, the Greek forces found themselves deadlocked before the impregnable fortifications of Troy, where brute siege tactics repeatedly yielded stalemate rather than conquest. The turning point arrived not through greater manpower, but through Odysseus’s calculated subterfuge: constructing a hollow wooden horse that exploited the Trojans’ reverence for divine omens. Mistaking a ruse of war for a sacred offering, the Trojans breached their own defenses and celebrated prematurely, leaving the city vulnerable from within under cover of darkness. Once the concealed Greeks emerged and unbarred the gates, decade-long resistance collapsed in a single night. Rather than celebrating raw might, the fall of Troy underscores how strategic deception and psychological misdirection can dismantle even seemingly insurmountable strength.",
    preguntas: [
      { pregunta: "Why did conventional military assaults fail during the first decade of the siege?", claves: ["fortifications", "walls", "impregnable", "stalemate", "defenses"], pista: "Defensas inexpugnables y punto muerto" },
      { pregunta: "What role did Odysseus play in breaking the deadlock outside Troy?", claves: ["subterfuge", "horse", "deception", "strategy", "odysseus"], pista: "Engaño estratégico con el caballo" },
      { pregunta: "Why were the Trojans willing to bring the wooden horse inside their city walls?", claves: ["omens", "sacred", "offering", "gift", "divine"], pista: "Lo interpretaron como ofrenda sagrada" },
      { pregunta: "How did the Greek soldiers inside the horse turn the night into a decisive advantage?", claves: ["gates", "unbarred", "opened", "defenses", "army"], pista: "Abrieron las puertas desde adentro" },
      { pregunta: "What broader thesis does the narrative advance regarding power and conflict?", claves: ["deception", "intelligence", "strategy", "strength", "misdirection"], pista: "La astucia supera a la fuerza bruta" }
    ]
  },
  black: {
    titulo: "The Black Death",
    lectura: "Sweeping across fourteenth-century Europe along commercial trade routes, the Black Death unleashed demographic devastation on an unprecedented scale, wiping out roughly a third of the population within a few years. Transmitted by fleas riding aboard rats on merchant vessels, the contagion overwhelmed medieval medicine, which lacked any coherent understanding of germ theory or effective treatment, leaving abandoned towns and fractured households in its wake. Yet paradoxically, such catastrophic mortality catalyzed profound structural shifts: acute labor shortages strengthened the bargaining position of surviving workers, scrutiny of ineffective remedies encouraged empirical inquiry, and widespread suffering challenged rigid medieval certainties. Ultimately, the epidemic endures as a stark reminder of human vulnerability alongside the necessity of evidence-based science.",
    preguntas: [
      { pregunta: "How did maritime commerce facilitate the spread of the plague in the fourteenth century?", claves: ["trade", "merchant", "ships", "vessels", "rats", "fleas"], pista: "Rutas comerciales y barcos con ratas/pulgas" },
      { pregunta: "Why were medieval physicians unable to halt the spread or lethality of the disease?", claves: ["medicine", "cure", "treatment", "germ", "understanding"], pista: "Falta de comprensión médica y cura" },
      { pregunta: "How did a massive drop in population alter economic leverage for surviving laborers?", claves: ["workers", "labor", "valuable", "bargaining", "shortages"], pista: "Escasez de mano de obra y mayor valor" },
      { pregunta: "In what ways did the crisis unsettle traditional medieval outlooks?", claves: ["beliefs", "certainties", "question", "inquiry", "medicine"], pista: "Cuestionamiento de creencias y dogmas" },
      { pregunta: "What two tensions does the passage highlight in its closing reflection?", claves: ["vulnerability", "fragile", "science", "evidence", "human"], pista: "Fragilidad humana y rigor científico" }
    ]
  },
  iliad: {
    titulo: "The Iliad",
    lectura: "Rather than chronicling the entire Trojan War, The Iliad zeroes in on a destructive spiral of honor, wounded pride, and wrath centered on Achilles, Greece’s foremost warrior. When King Agamemnon publicly confiscated Briseis—a war prize tied to Achilles’ prestige—Achilles withdrew from combat, allowing Greek forces to suffer severe reversals in his absence. Only when Patroclus, his closest companion, was killed on the battlefield did Achilles’ grievances shift from bruised honor to consuming grief and vengeance, driving him back into the fray to slay Hector. Far from a simple glorification of martial heroism, the epic dissects how unchecked pride and personal rage can unravel alliances and exact a devastating human toll.",
    preguntas: [
      { pregunta: "How did Agamemnon’s seizure of Briseis affect Achilles’ standing and reaction?", claves: ["pride", "honor", "prestige", "refused", "withdrew", "rage"], pista: "Afectó su honor y provocó su retiro" },
      { pregunta: "What consequence did Achilles’ absence have on the Greek campaign?", claves: ["lose", "reversals", "suffer", "defeat", "losing"], pista: "Reveses graves y derrotas griegas" },
      { pregunta: "What motivated Achilles to abandon his boycott and re-enter the war?", claves: ["patroclus", "killed", "died", "grief", "vengeance"], pista: "La muerte de Patroclo y el duelo" },
      { pregunta: "Why does the narrator argue that The Iliad is more than a war story?", claves: ["pride", "rage", "anger", "grief", "human", "toll"], pista: "Analiza orgullo, ira y costo humano" },
      { pregunta: "How does the nature of Achilles’ anger evolve over the course of the passage?", claves: ["pride", "honor", "grief", "vengeance", "rage"], pista: "De orgullo herido a duelo y venganza" }
    ]
  },
  hamlet: {
    titulo: "Hamlet: To Be or Not to Be",
    lectura: "Set in a court destabilized by regicide and hasty remarriage, Hamlet follows a Danish prince paralyzed not by a lack of motive, but by relentless moral and existential scrutiny after his uncle Claudius seizes the throne and marries Hamlet’s mother. Rather than acting impulsively, Hamlet weighs the ethical stakes of vengeance against the uncertainties of conscience and mortality. His famous soliloquy—'To be or not to be, that is the question'—frames suicide and endurance not as simple cowardice or bravery, but as a tense calculation between unbearable earthly suffering and dread of the unknown afterlife. Through Hamlet’s hesitation, the play suggests that our fiercest internal battles are often waged within our own intellect and conscience.",
    preguntas: [
      { pregunta: "What political and family disruptions at the Danish court trigger Hamlet’s inner turmoil?", claves: ["claudius", "throne", "married", "father", "mother"], pista: "Usurpación del trono y matrimonio de su madre" },
      { pregunta: "Why does Hamlet hesitate rather than immediately pursuing straightforward revenge?", claves: ["doubt", "moral", "conscience", "weighs", "uncertainties", "scrutiny"], pista: "Examen moral, duda y consecuencias" },
      { pregunta: "In the 'To be or not to be' dilemma, what two states is Hamlet weighing?", claves: ["suffering", "life", "death", "afterlife", "endure"], pista: "Sufrir en vida frente a lo desconocido tras morir" },
      { pregunta: "How does the passage characterize the tension behind Hamlet’s famous soliloquy?", claves: ["suffering", "unknown", "conscience", "mortality", "dread"], pista: "Entre el dolor presente y el temor a lo incierto" },
      { pregunta: "What central insight does the passage draw from Hamlet’s internal conflict?", claves: ["thoughts", "intellect", "conscience", "internal", "battles"], pista: "Las mayores luchas ocurren en la mente" }
    ]
  }
};

const HISTORIAS = {
  "A1-A2": ["sarah", "tom", "maria", "sua", "ivan"],
  "B1-B2": ["sophia", "hyuna", "antonio", "school", "till"],
  "C1-C2": ["odyssey", "troy", "black", "iliad", "hamlet"]
};

const IMAGENES = {
  sarah: "sarah.jpeg",
  tom: "tom.jpeg",
  maria: "maria.jpeg",
  sua: "sua.jpeg",
  ivan: "ivan.jpeg",
  sophia: "sophia.jpeg",
  hyuna: "hyuna.jpeg",
  antonio: "libro-antonio.jpeg",
  school: "school.jpeg",
  till: "libro-till.jpeg",
  odyssey: "odyssey.jpeg",
  troy: "troy.jpeg",
  black: "black.jpeg",
  iliad: "iliad.jpeg",
  hamlet: "hamlet.jpeg"
};

function hablar(texto) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const voz = new SpeechSynthesisUtterance(texto);
  voz.lang = "en-US";
  voz.rate = 0.9;
  speechSynthesis.speak(voz);
}

function normalizar(t) {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function evaluar(respuesta, preguntaObj) {
  const resp = normalizar(respuesta);
  if (!resp) return false;
  return preguntaObj.claves.some(c => resp.includes(normalizar(c)));
}

function antonio(texto) {
  if (!chat) return;
  chat.innerHTML += `<div class="msg-antonio"><img src="Antonio pancita arriba.jpeg" alt="Antonio"><div class="bubble-antonio">Antonio: ${texto}</div></div>`;
  chat.scrollTop = chat.scrollHeight;
}

function usuario(texto) {
  if (!chat) return;
  chat.innerHTML += `
    <div class="msg-user">
      <div class="bubble-user">${nombreUsuario}: ${texto}</div>
      <img src="${avatarUsuario}" onerror="this.src='till.jpeg'" class="avatar-user" alt="${nombreUsuario}">
    </div>`;
  chat.scrollTop = chat.scrollHeight;
}

function cargarLibros() {
  if (!chat) return;
  const ids = HISTORIAS[nivel] || HISTORIAS["A1-A2"];
  let html = `<div class="books">`;
  ids.forEach(id => {
    html += `<div class="book"><img src="${IMAGENES[id]}" onerror="this.src='Antonio pancita arriba.jpeg'" alt="${BANCO[id].titulo}"><p>${BANCO[id].titulo}</p><button type="button" class="btn-choose" onclick="elegirLibro('${id}')">Choose</button></div>`;
  });
  html += `</div>`;
  chat.innerHTML += html;
  chat.scrollTop = chat.scrollHeight;
}

function elegirLibro(id) {
  historiaId = id;
  respuestasUsuario = [];
  puntaje = 0;
  indicePregunta = 0;
  usuario(`I choose ${BANCO[id].titulo}`);
  setTimeout(() => {
    antonio(`Good choice, now we're going to start our lesson. Tell me if you're ready by writing "yes" or "I'm ready" to start.`);
    paso = "listo";
  }, 500);
}

function hacerPregunta() {
  const lista = BANCO[historiaId].preguntas;
  if (indicePregunta >= lista.length) {
    mostrarResultados();
    return;
  }
  const p = lista[indicePregunta];
  antonio(`Question ${indicePregunta + 1}/${lista.length}: ${p.pregunta}`);
  hablar(`Question ${indicePregunta + 1}: ${p.pregunta}`);
  paso = "preguntando";
}

async function guardarProgresoListeningEnPHP(scoreFinal, total) {
  const actual = JSON.parse(localStorage.getItem("usuario") || "null");
  if (!actual || !actual.id_usuario || !historiaId) return;

  try {
    const res = await fetch("api.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accion: "guardar_listening",
        id_usuario: actual.id_usuario,
        id_historia: historiaId,
        aciertos: puntaje,
        total_preguntas: total,
        calificacion_sobre_100: scoreFinal
      })
    });

    const data = await res.json();
    if (res.ok && data.ok) {
      localStorage.setItem("usuario", JSON.stringify({
        ...actual,
        leccionesHechas: (actual.leccionesHechas || 0) + 1
      }));
    }
  } catch (err) {
    console.warn("No se pudo guardar el progreso de Listening en api.php:", err);
  }
}

async function mostrarResultados() {
  paso = "final";
  const total = BANCO[historiaId].preguntas.length;
  const scoreFinal = Math.round((puntaje / total) * 100);

  antonio(`Good job ${nombreUsuario}, you're improving your ear with each lesson. Your score is: ${puntaje}/${total} - ${scoreFinal}/100`);

  let tabla = `
    <div class="resultados">
      <table class="tabla-score">
        <tr><th>Questions</th><th>Your answer</th><th>Score</th></tr>`;

  respuestasUsuario.forEach((r, i) => {
    tabla += `<tr>
      <td>Question ${i + 1}: ${r.pregunta}</td>
      <td>${r.respuesta}</td>
      <td>${r.correcta ? "20" : "00"}</td>
    </tr>`;
  });
  tabla += `</table></div>`;
  if (chat) {
    chat.innerHTML += tabla;
    chat.scrollTop = chat.scrollHeight;
  }

  await guardarProgresoListeningEnPHP(scoreFinal, total);

  setTimeout(() => {
    antonio(`Fantastic, remember that you can improve over time. To exit the lesson, type exit. Remember that if you want to keep talking with me, you can try Antonio's Speaking mode.`);
    hablar(`Fantastic, remember that you can improve over time. To exit the lesson, type exit.`);
  }, 800);
}

function enviar() {
  if (!input) return;
  const texto = input.value.trim();
  if (!texto) return;
  usuario(texto);
  input.value = "";
  const bajo = texto.toLowerCase();

  if (bajo === "exit") {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    antonio(`See you soon ${nombreUsuario}! Choose another book to continue.`);
    paso = "elegir";
    setTimeout(() => cargarLibros(), 500);
    return;
  }

  if (paso === "final") {
    antonio(`Type "exit" to go back and choose another book.`);
    return;
  }

  if (paso === "listo") {
    if (bajo.includes("yes") || bajo.includes("ready")) {
      antonio(`Okay, I'm going to start reading, listen carefully`);
      setTimeout(() => {
        hablar(BANCO[historiaId].lectura);
        antonio(`"${BANCO[historiaId].lectura}"`);
        setTimeout(() => {
          antonio(`Tell me if you understood what I read or write 'no' to repeat the reading`);
          paso = "entendiste";
        }, 800);
      }, 600);
    } else {
      antonio(`Write "yes" when you're ready to start.`);
    }
    return;
  }

  if (paso === "entendiste") {
    if (bajo === "no" || bajo.includes("no")) {
      antonio(`Okay, let's repeat. Listen carefully`);
      hablar(BANCO[historiaId].lectura);
      setTimeout(() => antonio(`Tell me if you understood what I read or write 'no' to repeat the reading`), 1000);
    } else {
      indicePregunta = 0;
      antonio(`Perfect! Now let's check what you understood.`);
      setTimeout(() => hacerPregunta(), 600);
    }
    return;
  }

  if (paso === "preguntando") {
    const p = BANCO[historiaId].preguntas[indicePregunta];
    const correcta = evaluar(texto, p);
    respuestasUsuario.push({ pregunta: p.pregunta, respuesta: texto, correcta: correcta });
    if (correcta) puntaje++;

    const feedback = correcta ? "Correct! Excellent listening skills." : `Not quite. Hint: ${p.pista}. The key word was: ${p.claves[0]}`;
    antonio(feedback);
    hablar(feedback);
    indicePregunta++;
    setTimeout(() => hacerPregunta(), 2500);
  }
}

if (btn) btn.addEventListener("click", enviar);
if (input) input.addEventListener("keydown", e => { if (e.key === "Enter") enviar(); });

antonio(`Hello ${nombreUsuario} to start, choose one of the following books`);
cargarLibros();

document.querySelectorAll(".menubtn").forEach(btnMenu => {
  btnMenu.addEventListener("click", function (e) {
    if (paso === "elegir" || paso === "final") return;
    const salir = confirm("Are you sure you want to leave the lesson? You will lose your progress.");
    if (!salir) {
      e.preventDefault();
    } else {
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      paso = "elegir";
    }
  });
});

window.addEventListener("beforeunload", function (e) {
  if (paso !== "elegir" && paso !== "final") {
    e.preventDefault();
  }
});