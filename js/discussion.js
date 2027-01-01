(() => {
  const KEY_PROFILE = "noorbis_sovereign_profile_v1";
  const KEY_POSTS = "noorbis_community_posts_v1";

  const CHANNELS = {
    jeu: { name: "Entraide App", desc: "135 secteurs, reliques, astuces et installation APK/PWA." },
    decodage: { name: "Decodage du reel", desc: "Soumettez une phrase, un courrier ou une situation pour la decoder ensemble." },
    autonomie: { name: "Autonomie & Droit", desc: "Methodes de lucidite, Droit Negatif, consentement et lectures." },
    local: { name: "Rencontres locales", desc: "Passer des ecrans a la realite : initiatives et entraide par territoire." }
  };

  const RADAR_RULES = [
    {
      sector: 6, title: "L'Inversion de la faute",
      patterns: [/susceptible/i, /tu fais toute une histoire/i, /c'est toi le probl/i, /tu exag/i, /parano/i],
      tip: "L'interlocuteur attaque votre reaction au lieu de repondre sur le fait concret.",
      shield: "Mon ressenti n'est pas le sujet. Revenons calmement au fait precis qui vient de se passer."
    },
    {
      sector: 9, title: "Le Flou volontaire",
      patterns: [/fais[- ]moi confiance/i, /on verra plus tard/i, /pas besoin d'[eé]crit/i, /d[eé]tails [eé]crits/i, /oralement/i],
      tip: "Laisser un accord dans le brouillard profite toujours a celui qui fixe les regles.",
      shield: "Justement parce que je tiens a une relation saine, j'ai besoin que les choses soient claires et ecrites des le depart."
    },
    {
      sector: 10, title: "L'Abus de fatigue",
      patterns: [/signe vite/i, /ce soir/i, /fatigu/i, /pour qu'on n'en parle plus/i, /tranquille/i],
      tip: "La fatigue mentale pousse a accepter un mauvais accord pour acheter la paix immediate.",
      shield: "Je suis trop fatigue pour juger lucidement maintenant. Je relirai cela a tete reposee demain."
    },
    {
      sector: 59, title: "Le Brouillard de jargon",
      patterns: [/trop technique/i, /tu ne peux pas comprendre/i, /c'est la proc[eé]dure/i, /rouages/i, /article \d+/i],
      tip: "Le jargon opaque sert souvent a decourager les questions simples.",
      shield: "Ce qui est bien compris s'explique clairement. Tant que je ne comprends pas l'essentiel, je ne valide pas."
    },
    {
      sector: 60, title: "L'Appel a la peur / Urgence artificielle",
      patterns: [/urgent/i, /imm[eé]diatement/i, /catastrophe/i, /sinon/i, /dernier d[eé]lai/i, /sanction/i, /amende/i, /menace/i],
      tip: "Agiter une menace imminente court-circuite la reflexion calme.",
      shield: "Plus on essaie de m'effrayer pour me presser, plus je prends du recul. Je verifie les faits et je decide calmement."
    },
    {
      sector: 78, title: "La Question piegee",
      patterns: [/oui ou par non/i, /oui ou non/i, /as-tu enfin arr/i, /avoue que/i],
      tip: "Une question fermee contenant deja une accusation vous piege quelle que soit la reponse.",
      shield: "Cette question part d'un presuppose faux. Je ne reponds pas par oui ou non a une accusation deguisee."
    },
    {
      sector: 99, title: "Le Chantage affectif",
      patterns: [/si tu m'aimais/i, /ne compte plus sur moi/i, /d[eé][cç]u de toi/i, /affection/i, /apr[eè]s tout ce que j'ai fait/i],
      tip: "Conditionner l'affection ou le soutien a l'obeissance vise a soumettre votre volonte.",
      shield: "Je tiens a notre lien, mais je n'acheterai jamais ton affection en renoncant a ma liberte."
    },
    {
      sector: 111, title: "La Soumission par confort",
      patterns: [/plus simple de laisser/i, /tout le monde fait/i, /ne fais pas de vague/i, /pas le choix/i],
      tip: "La domination durable repose souvent sur l'habitude et la passivite.",
      shield: "Je refuse de troquer ma liberte de penser contre une tranquillite passive. Je reste acteur de mes choix."
    },
    {
      sector: 118, title: "La Securite contre la liberte",
      patterns: [/pour votre s[eé]curit/i, /pour ton bien/i, /contr[oô]le total/i, /obligatoire pour prot/i],
      tip: "Une protection reelle ne demande jamais l'abandon des libertes fondamentales.",
      shield: "Je veux bien des regles raisonnables et proportionnees, mais je ne sacrifie pas ma liberte a une promesse de controle total."
    },
    {
      sector: 135, title: "La Negation de la souverainete",
      patterns: [/laisse-moi d[eé]cider/i, /ob[eé]is/i, /tu n'as pas ton mot/i, /contrat d'adh[eé]sion/i, /souverain/i],
      tip: "Toute emprise ultime cherche a vous faire ceder les cles de votre propre jugement.",
      shield: "Ma conscience m'appartient. Libre, lucide et en paix, je reste le gardien souverain de mes pensees et de mes choix."
    }
  ];

  const STARTER_POSTS = [
    {
      id: "seed-1", channel: "jeu", tag: "Astuce", author: "Sphera974", fp: "#7F2A", region: "La Reunion",
      createdAt: "Aujourd'hui",
      text: "Bienvenue dans l'espace NOORBIS ! Astuce sur le secteur 59 (Brouillard de jargon) : gardez votre energie pour purifier le neurone des qu'il apparait, puis lisez bien la Parole Bouclier dans l'inventaire.",
      reactions: { lucide: 4, utile: 7, source: 1 },
      replies: []
    },
    {
      id: "seed-2", channel: "decodage", tag: "Decodage", author: "Lucide_Nord", fp: "#3C91", region: "Metropole",
      createdAt: "Aujourd'hui",
      text: "Phrase recue par telephone d'un commercial : 'C'est urgent, il faut signer ce soir sinon l'offre disparait et vous aurez des frais supplementaires.' -> Testez le bouton Analyser ci-dessous pour voir le Radar a Pieges en action !",
      reactions: { lucide: 6, utile: 5, source: 2 },
      replies: [
        { author: "Veilleur", fp: "#B40E", text: "Double piege classique : Secteur 60 (Urgence / Peur) + Secteur 10 (Abus de fatigue). Reponse simple : 'Envoyez-moi tout par ecrit, je decide a tete reposee.'" }
      ]
    },
    {
      id: "seed-3", channel: "autonomie", tag: "Parole Bouclier", author: "DroitVivant", fp: "#91D4", region: "Francophonie",
      createdAt: "Aujourd'hui",
      text: "Rappel utile sur la charge de la preuve : avant de repondre sur le fond a une injonction floue, demandez calmement par ecrit sur quel texte precis et quel accord signe repose la demande.",
      reactions: { lucide: 9, utile: 8, source: 5 },
      replies: []
    },
    {
      id: "seed-4", channel: "local", tag: "Action locale", author: "AtelierLibre", fp: "#55AE", region: "La Reunion",
      createdAt: "Aujourd'hui",
      text: "Qui serait interesse pour monter un petit groupe local d'echange sur l'autonomie numerique, l'esprit critique et les tests radio hors-ligne (Meshtastic) dans le reel ?",
      reactions: { lucide: 3, utile: 6, source: 2 },
      replies: []
    }
  ];

  let activeChannel = "jeu";
  let activeTagFilter = "ALL";
  let lastRadarHit = null;

  function loadProfile() {
    try { return JSON.parse(localStorage.getItem(KEY_PROFILE) || "null"); } catch { return null; }
  }
  function saveProfile(p) {
    if (p) localStorage.setItem(KEY_PROFILE, JSON.stringify(p));
    else localStorage.removeItem(KEY_PROFILE);
  }
  function loadPosts() {
    try {
      const raw = localStorage.getItem(KEY_POSTS);
      if (raw) return JSON.parse(raw);
    } catch {}
    localStorage.setItem(KEY_POSTS, JSON.stringify(STARTER_POSTS));
    return STARTER_POSTS.slice();
  }
  function savePosts(list) {
    localStorage.setItem(KEY_POSTS, JSON.stringify(list));
  }

  function generateSovereignKey() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    const chars = Array.from(bytes, b => alphabet[b % alphabet.length]).join("");
    const key = "NRB-" + chars.slice(0,4) + "-" + chars.slice(4,8) + "-" + chars.slice(8,12) + "-" + chars.slice(12,16);
    const fp = "#" + chars.slice(12, 16);
    return { key, fp };
  }

  function analyzeText(txt) {
    const hits = [];
    for (const r of RADAR_RULES) {
      if (r.patterns.some(rx => rx.test(txt))) hits.push(r);
    }
    return hits;
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[m]));
  }

  function renderProfile() {
    const box = document.getElementById("sovereign-box");
    if (!box) return;
    const prof = loadProfile();
    if (!prof) {
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <span class="badge emerald">ACCES SOUVERAIN • 0 E-MAIL • 0 TELEPHONE</span>
            <h3 style="margin:8px 0 4px">Creer votre Cle Souveraine NOORBIS</h3>
          </div>
        </div>
        <p style="color:var(--muted);margin-top:0">Aucune identite civile n'est demandee. Votre cle cryptographique est generee uniquement sur votre appareil.</p>
        <div class="toolbar">
          <input id="inp-pseudo" class="input" placeholder="Choisir un pseudo (ex: Veilleur974)" style="flex:1;min-width:200px" />
          <input id="inp-region" class="input" placeholder="Territoire (facultatif)" style="min-width:180px" />
          <button id="btn-gen-key" class="btn btn-primary">&#128273; Generer ma Cle Souveraine</button>
        </div>
        <div class="toolbar" style="margin-bottom:12px">
          <input id="inp-restore-key" class="input" placeholder="Deja une cle ? Collez NRB-XXXX-XXXX-XXXX-XXXX" style="flex:1;min-width:240px" />
          <button id="btn-restore-key" class="btn btn-outline btn-sm">&#128275; Se reconnecter avec ma cle</button>
        </div>
        <div class="warn-box">
          <strong>Important (Prix de la souverainete) :</strong> Votre compte n'est lie a aucun e-mail ni numero de telephone. Conservez votre cle en lieu sur : en cas de perte, personne ne peut la recuperer.
        </div>
      `;
      document.getElementById("btn-gen-key").onclick = () => {
        const pseudo = (document.getElementById("inp-pseudo").value || "").trim() || "Explorateur";
        const region = (document.getElementById("inp-region").value || "").trim() || "Monde libre";
        const { key, fp } = generateSovereignKey();
        saveProfile({ pseudo, region, key, fp });
        renderProfile();
      };
      document.getElementById("btn-restore-key").onclick = () => {
        const raw = (document.getElementById("inp-restore-key").value || "").trim().toUpperCase();
        if (!/^NRB-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(raw)) {
          alert("Format attendu : NRB-XXXX-XXXX-XXXX-XXXX");
          return;
        }
        const pseudo = (document.getElementById("inp-pseudo").value || "").trim() || ("Souverain_" + raw.slice(-4));
        const region = (document.getElementById("inp-region").value || "").trim() || "Monde libre";
        saveProfile({ pseudo, region, key: raw, fp: "#" + raw.slice(-4) });
        renderProfile();
      };
    } else {
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
          <div>
            <span class="badge emerald">IDENTITE SOUVERAINE ACTIVE</span>
            <h3 style="margin:8px 0 2px">${esc(prof.pseudo)} <span style="color:var(--cyan);font-size:0.9rem">${esc(prof.fp)}</span></h3>
            <div style="color:var(--muted);font-size:0.86rem">Territoire : ${esc(prof.region)} • Mode reseau : <strong>${esc((window.NOORBIS_CONFIG && window.NOORBIS_CONFIG.chatMode) || "local")}</strong></div>
          </div>
          <div class="toolbar" style="margin:0">
            <button id="btn-copy-key" class="btn btn-outline btn-sm">&#128203; Copier ma cle</button>
            <button id="btn-dl-key" class="btn btn-gold btn-sm">&#128190; Sauvegarder (.txt)</button>
            <button id="btn-logout-key" class="btn btn-outline btn-sm">&#128682; Deconnexion</button>
          </div>
        </div>
        <div class="key-display" style="margin-top:12px">${esc(prof.key)}</div>
        <div class="warn-box" style="margin-top:10px">
          Conservez cette cle hors ligne (fichier .txt ou carnet). Aucune recuperation par e-mail n'existe sur NOORBIS.
        </div>
      `;
      document.getElementById("btn-copy-key").onclick = async () => {
        try { await navigator.clipboard.writeText(prof.key); alert("Cle Souveraine copiee !"); } catch { prompt("Copiez votre cle :", prof.key); }
      };
      document.getElementById("btn-dl-key").onclick = () => {
        const txt = "CLE SOUVERAINE NOORBIS\nPseudo : " + prof.pseudo + "\nEmpreinte : " + prof.fp + "\nCle : " + prof.key + "\n\nATTENTION : Conservez ce fichier en lieu sur. Aucune recuperation par e-mail ou telephone n'existe.\n";
        const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "noorbis-cle-souveraine-" + prof.pseudo.toLowerCase().replace(/[^a-z0-9]/g, "") + ".txt";
        a.click();
      };
      document.getElementById("btn-logout-key").onclick = () => {
        if (confirm("Deconnecter cette Cle Souveraine de ce navigateur ? Assurez-vous de l'avoir sauvegardee avant.")) {
          saveProfile(null);
          renderProfile();
        }
      };
    }
  }

  function updateRadar(txt) {
    const radar = document.getElementById("radar-box");
    if (!radar) return;
    const hits = analyzeText(txt);
    if (!hits.length) {
      radar.classList.remove("open");
      lastRadarHit = null;
      return;
    }
    lastRadarHit = hits[0];
    radar.classList.add("open");
    radar.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <strong style="color:#FDE68A">&#128269; Radar a Pieges — Piste detectee : Secteur ${lastRadarHit.sector} (${esc(lastRadarHit.title)})</strong>
        <button type="button" id="btn-insert-shield" class="btn btn-gold btn-sm">&#128737; Inserer la Parole Bouclier</button>
      </div>
      <p style="margin:6px 0 4px;font-size:0.9rem;color:#FEF3C7">${esc(lastRadarHit.tip)}</p>
      <p style="margin:0;font-size:0.88rem;color:#D1FAE5"><strong>Parole Bouclier :</strong> « ${esc(lastRadarHit.shield)} »</p>
    `;
    const btnIns = document.getElementById("btn-insert-shield");
    if (btnIns) {
      btnIns.onclick = () => {
        const ta = document.getElementById("post-text");
        if (!ta) return;
        ta.value = (ta.value.trim() ? ta.value.trim() + "\n\n" : "") + "Parole Bouclier (Secteur " + lastRadarHit.sector + ") : « " + lastRadarHit.shield + " »";
        ta.focus();
      };
    }
  }

  function renderFeed() {
    const feed = document.getElementById("posts-feed");
    const descEl = document.getElementById("channel-desc");
    if (!feed) return;
    if (descEl) descEl.textContent = CHANNELS[activeChannel].desc;

    const q = (document.getElementById("feed-search")?.value || "").toLowerCase().trim();
    const posts = loadPosts().filter(p =>
      p.channel === activeChannel &&
      (activeTagFilter === "ALL" || p.tag === activeTagFilter) &&
      (!q || p.text.toLowerCase().includes(q) || p.author.toLowerCase().includes(q))
    );

    if (!posts.length) {
      feed.innerHTML = `<div class="card"><p style="margin:0;color:var(--muted)">Aucun message dans ce salon pour ce filtre. Lancez la premiere discussion ci-dessus !</p></div>`;
      return;
    }

    feed.innerHTML = posts.map(p => {
      const repliesHtml = (p.replies || []).map(r => `
        <div class="reply-item">
          <div style="font-size:0.82rem;color:var(--cyan);margin-bottom:4px"><strong>${esc(r.author)}</strong> <span style="color:var(--muted)">${esc(r.fp)}</span></div>
          <div>${esc(r.text)}</div>
        </div>
      `).join("");

      return `
        <article class="card post-card" data-post-id="${esc(p.id)}">
          <div class="post-meta">
            <div><strong style="color:var(--text)">${esc(p.author)}</strong> <span style="color:var(--cyan)">${esc(p.fp)}</span> • ${esc(p.region || "Monde libre")} • ${esc(p.createdAt)}</div>
            <span class="badge">${esc(p.tag)}</span>
          </div>
          <div class="post-body">${esc(p.text)}</div>
          <div class="post-actions">
            <button class="chip" data-react="lucide" data-id="${esc(p.id)}">&#128161; Lucide (${p.reactions.lucide || 0})</button>
            <button class="chip" data-react="utile" data-id="${esc(p.id)}">&#128737; Utile (${p.reactions.utile || 0})</button>
            <button class="chip" data-react="source" data-id="${esc(p.id)}">&#128218; Source (${p.reactions.source || 0})</button>
            <button class="chip" data-analyze-id="${esc(p.id)}">&#129504; Analyser</button>
            <button class="chip" data-reply-id="${esc(p.id)}">&#8617; Repondre</button>
          </div>
          <div id="analysis-${esc(p.id)}" class="shield-box"></div>
          ${repliesHtml ? `<div class="reply-list">${repliesHtml}</div>` : ""}
        </article>
      `;
    }).join("");

    feed.querySelectorAll("[data-react]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-id");
        const k = btn.getAttribute("data-react");
        const all = loadPosts();
        const item = all.find(x => x.id === id);
        if (item) { item.reactions[k] = (item.reactions[k] || 0) + 1; savePosts(all); renderFeed(); }
      };
    });

    feed.querySelectorAll("[data-analyze-id]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-analyze-id");
        const item = loadPosts().find(x => x.id === id);
        const box = document.getElementById("analysis-" + id);
        if (!item || !box) return;
        const hits = analyzeText(item.text);
        box.classList.add("open");
        if (!hits.length) {
          box.innerHTML = "<strong>Radar a Pieges :</strong> Aucun declencheur automatique majeur detecte. Utilisez la methode en 4 temps (faits, ecrits, calme, question ouverte).";
        } else {
          box.innerHTML = hits.map(h =>
            `<div><strong>Secteur ${h.sector} — ${esc(h.title)} :</strong> ${esc(h.tip)}<br><em>Parole Bouclier :</em> « ${esc(h.shield)} »</div>`
          ).join("<hr style='border:0;border-top:1px solid rgba(255,255,255,0.12);margin:8px 0'>");
        }
      };
    });

    feed.querySelectorAll("[data-reply-id]").forEach(btn => {
      btn.onclick = () => {
        const prof = loadProfile();
        if (!prof) { alert("Generez d'abord votre Cle Souveraine en haut de la page (2 secondes, sans e-mail)."); return; }
        const txt = prompt("Votre reponse constructive :");
        if (!txt || !txt.trim()) return;
        const all = loadPosts();
        const item = all.find(x => x.id === btn.getAttribute("data-reply-id"));
        if (item) {
          item.replies = item.replies || [];
          item.replies.push({ author: prof.pseudo, fp: prof.fp, text: txt.trim() });
          savePosts(all);
          renderFeed();
        }
      };
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("sovereign-box")) return;
    renderProfile();
    renderFeed();

    document.querySelectorAll("[data-channel]").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll("[data-channel]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeChannel = btn.getAttribute("data-channel");
        renderFeed();
      };
    });

    document.querySelectorAll("[data-tag-filter]").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll("[data-tag-filter]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeTagFilter = btn.getAttribute("data-tag-filter");
        renderFeed();
      };
    });

    const search = document.getElementById("feed-search");
    if (search) search.addEventListener("input", renderFeed);

    const ta = document.getElementById("post-text");
    if (ta) ta.addEventListener("input", () => updateRadar(ta.value));

    const btnTestRadar = document.getElementById("btn-analyze-draft");
    if (btnTestRadar && ta) {
      btnTestRadar.onclick = () => {
        updateRadar(ta.value);
        if (!analyzeText(ta.value).length) {
          alert("Radar a Pieges : aucun mecanisme de manipulation evident detecte dans ce brouillon.");
        }
      };
    }

    const form = document.getElementById("post-form");
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const prof = loadProfile();
        if (!prof) { alert("Generez d'abord votre Cle Souveraine en haut de la page (0 e-mail, 0 telephone)."); return; }
        const text = (ta.value || "").trim();
        if (!text) return;
        const tag = document.getElementById("post-tag").value;
        const all = loadPosts();
        all.unshift({
          id: "post-" + Date.now(),
          channel: activeChannel,
          tag,
          author: prof.pseudo,
          fp: prof.fp,
          region: prof.region,
          createdAt: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
          text,
          reactions: { lucide: 0, utile: 0, source: 0 },
          replies: []
        });
        savePosts(all);
        ta.value = "";
        updateRadar("");
        renderFeed();
      });
    }
  });
})();

// --- NOORBIS_SUPABASE_LIVE_START ---
(() => {
  const SUPA_URL  = "https://zsbutxtrsgiejokbimjv.supabase.co";
  const SUPA_ANON = "sb_publishable_AehyVtCOPRLv0aCa32Fi2w_gTtn2L-R";
  const MAX_VOICE_SEC = 60;
  const ROOMS = [
    { id: "general",     label: "Salon g\u00e9n\u00e9ral" },
    { id: "autonomie",   label: "Autonomie & Sui Iuris" },
    { id: "pieges",      label: "Pi\u00e8ges cognitifs" },
    { id: "application", label: "Application NO\u00d6RBIS" }
  ];

  let activeRoom = "general";
  let liveMessages = [];
  let keyCardExpanded = false;

  // Etat enregistreur vocal + transcription en direct
  let mediaRec = null;
  let speechRec = null;
  let speechBaseText = "";
  let speechFinal = "";
  let recStream = null;
  let recChunks = [];
  let recBlob = null;
  let recMime = "audio/webm";
  let recExt = "webm";
  let recSec = 0;
  let recTimer = null;
  let recPreviewUrl = "";

  const esc = s => String(s || "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function readSovereignIdentity() {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const raw = localStorage.getItem(k) || "";
      if (raw.includes("NRB-")) {
        try {
          const obj = JSON.parse(raw);
          const key = obj.key || obj.cle || obj.id || obj.token || "";
          const pseudo = obj.pseudo || obj.name || obj.nom || obj.handle || "";
          if (key && String(key).includes("NRB-")) {
            return { name: pseudo || ("Membre " + String(key).slice(-4)), key: String(key) };
          }
        } catch (_) {
          const m = raw.match(/NRB-[A-Z0-9-]+/i);
          if (m) return { name: "Membre " + m[0].slice(-4), key: m[0] };
        }
      }
    }
    const bodyTxt = document.body ? document.body.innerText : "";
    const km = bodyTxt.match(/NRB-[A-Z0-9]{3,}-[A-Z0-9-]+/i);
    if (km) {
      const nm = bodyTxt.match(/([^\n]+)\s+#([A-Z0-9]{4})/);
      return { name: nm ? nm[1].trim() : ("Membre " + km[0].slice(-4)), key: km[0] };
    }
    return null;
  }

  function patchNetworkLabel() {
    if (!document.body) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (/Mode\s+r[e\u00e9]seau\s*:\s*local/i.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/Mode\s+r[e\u00e9]seau\s*:\s*local/i, "Mode r\u00e9seau : Supabase (en direct)");
      }
    }
  }

  function findLegacyContainer(pattern) {
    const live = document.getElementById("nb-live-supa-section");
    const candidates = Array.from(document.querySelectorAll("section, .card, main > div"));
    let best = null;
    for (const el of candidates) {
      if (live && (el === live || live.contains(el))) continue;
      if (el.id === "nb-compact-id-bar") continue;
      if (el.classList.contains("hero")) continue;
      const txt = el.textContent || "";
      if (pattern.test(txt)) {
        if (!best || el.contains(best) === false) best = el;
      }
    }
    return best;
  }

  function hideLegacyChatBlocks() {
    const live = document.getElementById("nb-live-supa-section");
    const patterns = [/Nouvelle contribution/i, /Analyser avec le Radar/i, /Paroles Bouclier/i];
    document.querySelectorAll("section, .card").forEach(el => {
      if (live && (el === live || live.contains(el))) return;
      if (el.classList.contains("hero")) return;
      const txt = el.textContent || "";
      if (patterns.some(p => p.test(txt)) && !/IDENTIT[E\u00c9]\s+SOUVERAINE\s+ACTIVE/i.test(txt)) {
        el.style.display = "none";
      }
    });
    ["#chat-section", "#local-chat", "#discussion-board", "#messages-panel"].forEach(sel => {
      const el = document.querySelector(sel);
      if (el && (!live || !live.contains(el))) el.style.display = "none";
    });
  }

  function syncCompactIdentityBar() {
    const id = readSovereignIdentity();
    const idBlock = findLegacyContainer(/IDENTIT[E\u00c9]\s+SOUVERAINE\s+ACTIVE|Cr[e\u00e9]er mon identit[e\u00e9]|Cl[e\u00e9] souveraine/i);
    let bar = document.getElementById("nb-compact-id-bar");

    if (!id) {
      if (bar) bar.style.display = "none";
      if (idBlock) idBlock.style.display = "";
      return;
    }

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "nb-compact-id-bar";
      bar.style.cssText = "max-width:1120px;margin:14px auto 0;padding:0 20px;";
      bar.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;border-radius:12px;background:rgba(15,23,42,0.86);border:1px solid rgba(16,185,129,0.40);">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:0.9rem;">
            <span style="color:#34d399;font-weight:700;">&#x25CF; Connect&eacute;</span>
            <strong id="nb-cid-name" style="color:#00e5ff;"></strong>
            <span style="color:var(--muted);font-size:0.82rem;">&bull; Supabase (en direct)</span>
          </div>
          <button id="nb-cid-toggle" type="button" class="btn btn-outline btn-sm" style="padding:5px 12px;font-size:0.82rem;">&#x1F511; Ma cl&eacute; / Compte &#x25BE;</button>
        </div>
      `;
      const liveSec = document.getElementById("nb-live-supa-section");
      if (liveSec && liveSec.parentNode) liveSec.parentNode.insertBefore(bar, liveSec);
      bar.querySelector("#nb-cid-toggle").addEventListener("click", () => {
        keyCardExpanded = !keyCardExpanded;
        syncCompactIdentityBar();
      });
    }

    bar.style.display = "";
    const nmEl = bar.querySelector("#nb-cid-name");
    if (nmEl) nmEl.textContent = id.name + " (" + id.key.slice(-4) + ")";
    const tgBtn = bar.querySelector("#nb-cid-toggle");
    if (tgBtn) {
      tgBtn.innerHTML = keyCardExpanded
        ? "&#x25B4; Masquer ma cl&eacute;"
        : "&#x1F511; Ma cl&eacute; / Compte &#x25BE;";
    }

    if (idBlock) {
      idBlock.style.display = keyCardExpanded ? "" : "none";
      if (keyCardExpanded && bar.parentNode && idBlock.parentNode === bar.parentNode) {
        bar.parentNode.insertBefore(idBlock, bar.nextSibling);
      }
    }
  }

  function authHeaders(contentType) {
    const h = { "apikey": SUPA_ANON };
    if (contentType) h["Content-Type"] = contentType;
    if (SUPA_ANON.startsWith("eyJ")) h["Authorization"] = "Bearer " + SUPA_ANON;
    return h;
  }

  async function supaFetch(path, opts = {}) {
    const headers = Object.assign(authHeaders("application/json"), opts.headers || {});
    const r = await fetch(SUPA_URL + "/rest/v1/" + path, Object.assign({}, opts, { headers }));
    if (!r.ok) {
      const txt = await r.text().catch(() => "");
      throw new Error("HTTP " + r.status + (txt ? " : " + txt.slice(0, 140) : ""));
    }
    return r.json().catch(() => []);
  }

  async function uploadVoiceBlob(blob, baseMime, ext, room) {
    const fname = room + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8) + "." + ext;
    const headers = authHeaders(baseMime);
    headers["x-upsert"] = "false";
    const r = await fetch(SUPA_URL + "/storage/v1/object/noorbis-vocaux/" + fname, {
      method: "POST",
      headers,
      body: blob
    });
    if (!r.ok) {
      const txt = await r.text().catch(() => "");
      throw new Error("Upload audio HTTP " + r.status + (txt ? " : " + txt.slice(0, 140) : ""));
    }
    return SUPA_URL + "/storage/v1/object/public/noorbis-vocaux/" + fname;
  }

  function clearVoiceDraft() {
    recBlob = null;
    recSec = 0;
    if (recPreviewUrl) { URL.revokeObjectURL(recPreviewUrl); recPreviewUrl = ""; }
    const wrap = document.getElementById("nb-voice-preview");
    if (wrap) wrap.style.display = "none";
    const aud = document.getElementById("nb-voice-audio");
    if (aud) aud.removeAttribute("src");
  }

  function stopSpeechLive() {
    if (speechRec) {
      try { speechRec.onend = null; speechRec.stop(); } catch (_) {}
      speechRec = null;
    }
  }

  function startSpeechLive() {
    if (/Firefox/i.test(navigator.userAgent || "")) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const inp = document.getElementById("nb-live-input");
    if (!SR || !inp) return;
    try {
      speechBaseText = inp.value.trim();
      speechFinal = "";
      speechRec = new SR();
      speechRec.lang = "fr-FR";
      speechRec.continuous = true;
      speechRec.interimResults = true;
      speechRec.onresult = (ev) => {
        let interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) speechFinal += piece + " ";
          else interim += piece;
        }
        const combined = (speechBaseText ? speechBaseText + " " : "") + (speechFinal + interim).trim();
        inp.value = combined.slice(0, 1950);
      };
      speechRec.onerror = () => {};
      speechRec.start();
    } catch (_) {
      speechRec = null;
    }
  }

  function stopMicStream() {
    stopSpeechLive();
    if (recTimer) { clearInterval(recTimer); recTimer = null; }
    if (recStream) { recStream.getTracks().forEach(t => t.stop()); recStream = null; }
  }

  function fmtSec(s) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + (r < 10 ? "0" + r : r);
  }

  async function toggleVoiceRecord() {
    const btn = document.getElementById("nb-voice-btn");
    const errEl = document.getElementById("nb-live-err");
    if (errEl) errEl.textContent = "";

    if (mediaRec && mediaRec.state === "recording") {
      stopSpeechLive();
      mediaRec.stop();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      if (errEl) errEl.textContent = "Votre navigateur ne supporte pas l'enregistrement vocal.";
      return;
    }

    try {
      clearVoiceDraft();
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      let mime = "";
      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) { mime = "audio/webm;codecs=opus"; recMime = "audio/webm"; recExt = "webm"; }
      else if (MediaRecorder.isTypeSupported("audio/webm")) { mime = "audio/webm"; recMime = "audio/webm"; recExt = "webm"; }
      else if (MediaRecorder.isTypeSupported("audio/mp4")) { mime = "audio/mp4"; recMime = "audio/mp4"; recExt = "m4a"; }
      else if (MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")) { mime = "audio/ogg;codecs=opus"; recMime = "audio/ogg"; recExt = "ogg"; }
      else { recMime = "audio/webm"; recExt = "webm"; }

      recChunks = [];
      recSec = 0;
      mediaRec = mime ? new MediaRecorder(recStream, { mimeType: mime, audioBitsPerSecond: 32000 }) : new MediaRecorder(recStream);

      mediaRec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
      };
      mediaRec.onstop = () => {
        stopMicStream();
        btn.innerHTML = "&#x1F3A4; Message vocal";
        btn.style.background = "";
        btn.style.borderColor = "";
        btn.style.color = "";
        if (recChunks.length) {
          recBlob = new Blob(recChunks, { type: recMime });
          recPreviewUrl = URL.createObjectURL(recBlob);
          const aud = document.getElementById("nb-voice-audio");
          const wrap = document.getElementById("nb-voice-preview");
          if (aud && wrap) {
            aud.src = recPreviewUrl;
            wrap.style.display = "flex";
          }
        }
      };

      mediaRec.start();
      startSpeechLive();
      btn.innerHTML = "&#x1F534; Arr&ecirc;ter (0:00 / 1:00)";
      btn.style.background = "rgba(220,38,38,0.22)";
      btn.style.borderColor = "#ef4444";
      btn.style.color = "#fca5a5";

      recTimer = setInterval(() => {
        recSec++;
        btn.innerHTML = "&#x1F534; Arr&ecirc;ter (" + fmtSec(recSec) + " / 1:00)";
        if (recSec >= MAX_VOICE_SEC && mediaRec && mediaRec.state === "recording") {
          stopSpeechLive();
          mediaRec.stop();
        }
      }, 1000);
    } catch (err) {
      stopMicStream();
      if (errEl) errEl.textContent = "Micro refus\u00e9 ou indisponible : " + err.message;
    }
  }

  function mountLivePanel() {
    if (document.getElementById("nb-live-supa-section")) return;
    const main = document.querySelector("main") || document.body;

    const sec = document.createElement("section");
    sec.id = "nb-live-supa-section";
    sec.style.cssText = "padding:14px 0 36px;";
    sec.innerHTML = `
      <div class="container">
        <div class="card" style="border-color:rgba(0,229,255,0.35);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
            <div>
              <span class="badge" style="background:rgba(16,185,129,0.16);color:#34d399;border:1px solid rgba(16,185,129,0.45);">&#x25CF; EN DIRECT &bull; SUPABASE</span>
              <h2 style="margin:8px 0 4px;font-size:1.35rem;">Espace d'&eacute;changes de la Communaut&eacute;</h2>
              <p id="nb-live-status" style="margin:0;font-size:0.88rem;color:var(--muted);">Connexion au fil communautaire...</p>
            </div>
            <button id="nb-live-refresh" type="button" class="btn btn-outline btn-sm">&#x21BB; Actualiser</button>
          </div>

          <div id="nb-live-rooms" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
            ${ROOMS.map(r => `<button type="button" class="chip ${r.id === activeRoom ? "active" : ""}" data-room="${r.id}">${r.label}</button>`).join("")}
          </div>

          <form id="nb-live-form" style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">
            <textarea id="nb-live-input" class="input" rows="3" maxlength="2000" placeholder="&Eacute;crivez votre message ou cliquez sur Message vocal (transcription automatique)..." style="width:100%;resize:vertical;"></textarea>

            <div id="nb-voice-preview" style="display:none;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 12px;border-radius:10px;background:rgba(0,229,255,0.08);border:1px solid rgba(0,229,255,0.30);">
              <span style="font-size:0.82rem;color:#00e5ff;font-weight:600;">&#x1F3A4; Vocal pr&ecirc;t :</span>
              <audio id="nb-voice-audio" controls style="height:34px;flex:1;min-width:200px;"></audio>
              <button id="nb-voice-del" type="button" class="btn btn-outline btn-sm" style="padding:4px 10px;font-size:0.78rem;border-color:#ef444466;color:#f87171;">&#x1F5D1; Annuler</button>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <span id="nb-live-id-hint" style="font-size:0.85rem;color:var(--muted);"></span>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button id="nb-voice-btn" type="button" class="btn btn-outline btn-sm">&#x1F3A4; Message vocal</button>
                <button id="nb-live-send" type="submit" class="btn btn-primary btn-sm">Publier dans le salon</button>
              </div>
            </div>
            <div id="nb-live-err" style="font-size:0.85rem;color:#f87171;"></div>
          </form>

          <div id="nb-live-feed" style="display:flex;flex-direction:column;gap:12px;"></div>
        </div>
      </div>
    `;

    const hero = document.querySelector(".hero");
    if (hero && hero.parentNode) {
      hero.parentNode.insertBefore(sec, hero.nextSibling);
    } else if (main.firstElementChild) {
      main.insertBefore(sec, main.firstElementChild);
    } else {
      main.appendChild(sec);
    }

    sec.querySelectorAll("[data-room]").forEach(b => {
      b.addEventListener("click", () => {
        sec.querySelectorAll("[data-room]").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        activeRoom = b.getAttribute("data-room");
        loadMessages();
      });
    });

    document.getElementById("nb-live-refresh").addEventListener("click", loadMessages);
    document.getElementById("nb-voice-btn").addEventListener("click", toggleVoiceRecord);
    document.getElementById("nb-voice-del").addEventListener("click", clearVoiceDraft);

    document.getElementById("nb-live-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("nb-live-err");
      const inp   = document.getElementById("nb-live-input");
      const btn   = document.getElementById("nb-live-send");
      errEl.textContent = "";

      if (mediaRec && mediaRec.state === "recording") {
        errEl.textContent = "Cliquez d'abord sur Arr\u00eater pour terminer votre enregistrement vocal.";
        return;
      }

      const id = readSovereignIdentity();
      if (!id) {
        errEl.textContent = "Activez d'abord votre Identit\u00e9 Souveraine pour publier.";
        return;
      }
      let content = inp.value.trim();
      if (!content && !recBlob) return;
      if (!content && recBlob) {
        content = "\uD83C\uDFA4 Message vocal" + (recSec > 0 ? " (" + recSec + " s)" : "") + " \u2014 transcription IA en cours...";
      } else if (recBlob && !content.startsWith("\uD83C\uDFA4")) {
        content = "\uD83C\uDFA4 " + content;
      }

      btn.disabled = true;
      btn.textContent = recBlob ? "Envoi audio..." : "Envoi...";
      try {
        let audioUrl = null;
        if (recBlob) {
          audioUrl = await uploadVoiceBlob(recBlob, recMime, recExt, activeRoom);
        }
        await supaFetch("noorbis_messages", {
          method: "POST",
          headers: { "Prefer": "return=representation" },
          body: JSON.stringify({
            room: activeRoom,
            author_name: id.name.slice(0, 60),
            author_key: id.key.slice(0, 64),
            content: content.slice(0, 1990),
            audio_url: audioUrl,
            is_admin: false,
            hidden: false
          })
        });
        inp.value = "";
        clearVoiceDraft();
        await loadMessages();
      } catch (err) {
        errEl.textContent = "Erreur d'envoi : " + err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = "Publier dans le salon";
      }
    });

    syncAllUI();
    loadMessages();
    setInterval(() => {
      syncAllUI();
      loadMessages(true);
    }, 10000);
  }

  function syncIdentityHint() {
    const hint = document.getElementById("nb-live-id-hint");
    if (!hint) return;
    const id = readSovereignIdentity();
    if (id) {
      hint.innerHTML = 'Connect&eacute; en tant que <strong style="color:var(--cyan);">' + esc(id.name) + '</strong> (' + esc(id.key.slice(0, 12)) + '...)';
    } else {
      hint.textContent = "Cr\u00e9ez ou chargez votre Identit\u00e9 Souveraine ci-dessous pour publier.";
    }
  }

  function syncAllUI() {
    patchNetworkLabel();
    hideLegacyChatBlocks();
    syncCompactIdentityBar();
    syncIdentityHint();
  }

  async function loadMessages(silent = false) {
    const feed   = document.getElementById("nb-live-feed");
    const status = document.getElementById("nb-live-status");
    if (!feed) return;
    if (!silent && !liveMessages.length) {
      feed.innerHTML = '<div style="color:var(--muted);padding:12px;">Chargement des messages...</div>';
    }
    try {
      const q = "noorbis_messages?select=id,created_at,room,author_name,author_key,content,is_admin,parent_id,audio_url&hidden=eq.false&room=eq." + encodeURIComponent(activeRoom) + "&order=created_at.desc&limit=80";
      liveMessages = await supaFetch(q);
      if (status) {
        status.textContent = liveMessages.length + " message(s) dans ce salon \u2022 Synchronis\u00e9 en direct";
      }
      renderMessages();
    } catch (err) {
      if (status) status.textContent = "Erreur r\u00e9seau Supabase : " + err.message;
    }
  }

  function renderMessages() {
    const feed = document.getElementById("nb-live-feed");
    if (!feed) return;
    if (!liveMessages.length) {
      feed.innerHTML = '<div style="text-align:center;color:var(--muted);padding:24px;">Aucun message dans ce salon pour le moment. Soyez le premier &agrave; &eacute;crire ou envoyer un vocal !</div>';
      return;
    }
    const byId = new Map(liveMessages.map(m => [m.id, m]));
    feed.innerHTML = liveMessages.map(m => {
      const isAdm = !!m.is_admin;
      const dt = m.created_at ? new Date(m.created_at).toLocaleString("fr-FR") : "";
      const parent = m.parent_id ? byId.get(m.parent_id) : null;
      const replyCtx = parent
        ? `<div style="font-size:0.8rem;color:var(--muted);border-left:2px solid rgba(0,229,255,0.45);padding-left:8px;margin-bottom:8px;">En r&eacute;ponse &agrave; <strong>${esc(parent.author_name)}</strong> : &laquo; ${esc(parent.content.slice(0, 110))} &raquo;</div>`
        : "";
      const audioHtml = m.audio_url
        ? `<div style="margin-top:8px;"><audio controls preload="none" src="${esc(m.audio_url)}" style="width:100%;max-width:420px;height:38px;"></audio></div>`
        : "";
      return `
        <article style="padding:14px 16px;border-radius:12px;background:${isAdm ? "rgba(245,158,11,0.10)" : "rgba(15,23,42,0.72)"};border:1px solid ${isAdm ? "rgba(245,158,11,0.55)" : "rgba(148,163,184,0.20)"};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <strong style="color:${isAdm ? "#fbbf24" : "#00e5ff"};">${isAdm ? "&#9733; " : ""}${esc(m.author_name)}</strong>
              ${isAdm ? '<span class="badge gold" style="font-size:0.7rem;padding:2px 8px;">OFFICIEL</span>' : ""}
            </div>
            <span style="font-size:0.8rem;color:var(--muted);">${esc(dt)}</span>
          </div>
          ${replyCtx}
          <div style="color:#E2E8F0;white-space:pre-wrap;word-break:break-word;font-size:0.95rem;">${esc(m.content)}</div>
          ${audioHtml}
        </article>
      `;
    }).join("");
  }

  function init() {
    mountLivePanel();
    [150, 500, 1200, 2200].forEach(ms => setTimeout(syncAllUI, ms));
    document.addEventListener("click", () => setTimeout(syncAllUI, 250), true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
// --- NOORBIS_SUPABASE_LIVE_END ---

// --- NOORBIS_KEY_DRAWER_START ---
(() => {
  function findIdentityEntries() {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const raw = localStorage.getItem(k) || "";
      if (raw.includes("NRB-")) {
        out.push({ key: k, raw });
      }
    }
    return out;
  }

  function extractIdentityInfo() {
    const entries = findIdentityEntries();
    for (const e of entries) {
      try {
        const obj = JSON.parse(e.raw);
        const key = obj.key || obj.cle || obj.id || obj.token || "";
        const pseudo = obj.pseudo || obj.name || obj.nom || obj.handle || "";
        if (String(key).includes("NRB-")) {
          return { pseudo: pseudo || "NOÖRBIS", key: String(key), storageKey: e.key };
        }
      } catch (_) {
        const m = e.raw.match(/NRB-[A-Z0-9-]+/i);
        if (m) return { pseudo: "NOÖRBIS", key: m[0], storageKey: e.key };
      }
    }
    return null;
  }

  function ensureDrawer() {
    const bar = document.getElementById("nb-compact-id-bar");
    if (!bar) return;

    let drawer = document.getElementById("nb-key-drawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "nb-key-drawer";
      drawer.style.cssText = "display:none;margin-top:8px;padding:14px 16px;border-radius:12px;background:rgba(7,19,28,0.96);border:1px solid rgba(0,229,255,0.35);color:#e2e8f0;font-size:0.9rem;";
      drawer.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <strong style="color:#00e5ff;">Identité Souveraine</strong>
            <span id="nb-kd-pseudo" style="margin-left:8px;color:#cbd5e1;"></span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="nb-kd-copy" type="button" class="btn btn-outline btn-sm" style="padding:4px 10px;font-size:0.8rem;">Copier ma clé</button>
            <button id="nb-kd-logout" type="button" class="btn btn-outline btn-sm" style="padding:4px 10px;font-size:0.8rem;border-color:#ef444466;color:#f87171;">Déconnexion</button>
          </div>
        </div>
        <div id="nb-kd-key" style="font-family:monospace;padding:8px 12px;border-radius:8px;background:#020617;border:1px dashed rgba(0,229,255,0.45);color:#38bdf8;word-break:break-all;"></div>
        <div id="nb-kd-msg" style="margin-top:6px;font-size:0.8rem;color:#34d399;min-height:18px;"></div>
      `;
      bar.appendChild(drawer);

      drawer.querySelector("#nb-kd-copy").addEventListener("click", async () => {
        const info = extractIdentityInfo();
        if (!info) return;
        try {
          await navigator.clipboard.writeText(info.key);
          drawer.querySelector("#nb-kd-msg").textContent = "Clé copiée dans le presse-papiers.";
        } catch (_) {
          drawer.querySelector("#nb-kd-msg").textContent = "Copie impossible : sélectionnez la clé ci-dessus.";
        }
      });

      drawer.querySelector("#nb-kd-logout").addEventListener("click", () => {
        const toRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          const raw = localStorage.getItem(k) || "";
          if (raw.includes("NRB-") || /noorbis.*id|identite|sovereign/i.test(k)) {
            toRemove.push(k);
          }
        }
        toRemove.forEach(k => localStorage.removeItem(k));
        location.reload();
      });
    }

    const toggle = bar.querySelector("#nb-cid-toggle");
    if (toggle && !toggle.dataset.nbDrawerBound) {
      toggle.dataset.nbDrawerBound = "1";
      toggle.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const isOpen = drawer.style.display === "block";
        drawer.style.display = isOpen ? "none" : "block";
        const info = extractIdentityInfo();
        drawer.querySelector("#nb-kd-pseudo").textContent = info ? info.pseudo : "Non détectée";
        drawer.querySelector("#nb-kd-key").textContent = info ? info.key : "Aucune clé NRB- trouvée dans le navigateur.";
        toggle.innerHTML = isOpen ? "&#x1F511; Ma clé / Compte &#x25BE;" : "&#x25B4; Masquer ma clé";
      }, true);
    }
  }

  const obs = new MutationObserver(() => ensureDrawer());
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
  }
  [200, 700, 1500, 3000].forEach(ms => setTimeout(ensureDrawer, ms));
})();
// --- NOORBIS_KEY_DRAWER_END ---
