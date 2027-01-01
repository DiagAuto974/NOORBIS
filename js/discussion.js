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
