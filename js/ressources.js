window.NOORBIS_RESSOURCES = [
  {
    id: "dar-avocats",
    cat: "Avocats",
    badgeClass: "gold",
    badgeLabel: "AVOCAT • VEILLE JURIDIQUE",
    title: "Maître Virginie de Araújo-Recchia — DAR Avocats",
    subtitle: "Avocat au Barreau de Paris • Défense des libertés fondamentales et analyse des dérives institutionnelles",
    summary: "Prises de position juridiques, recours, rapports documentés sur l'état d'urgence, la souveraineté et les atteintes aux droits fondamentaux.",
    points: [
      "Analyse des mécanismes par lesquels l'exception permanente et les normes technocratiques rognent les libertés individuelles.",
      "Partage régulier de veilles juridiques, d'audiences, de tribunes et de dossiers sur son site officiel et son canal Telegram."
    ],
    links: [
      { label: "🌐 Site officiel — dar-avocats.com", url: "https://dar-avocats.com/", cls: "btn-gold" },
      { label: "✈️ Canal Telegram — @vdar_avocat", url: "https://t.me/vdar_avocat", cls: "btn-outline" }
    ]
  },
  {
    id: "fortabat-labatut",
    cat: "Livres",
    badgeClass: "gold",
    badgeLabel: "AVOCAT & OUVRAGE • SUPERCHERIE JURIDIQUE",
    title: "Maître Philippe Fortabat-Labatut — « Pas de Roi, pas de Loi »",
    subtitle: "Avocat, Docteur en droit • Enquête sur la « supercherie juridique » et la validité formelle des textes",
    summary: "Dans son ouvrage « Pas de Roi, pas de Loi » et ses travaux d'analyse juridique, Maître Fortabat-Labatut met en lumière les failles historiques de promulgation des textes, de séparation des pouvoirs et de légalité des procédures.",
    points: [
      "Ouvrage clé : « Pas de Roi, pas de Loi » — décryptage de ce qu'il nomme la supercherie juridique autour de l'article 1er du Code civil, des Bulletins des lois et des défauts de promulgation.",
      "Interventions et démonstrations détaillées sur l'illégalité de nombreux mécanismes administratifs ou judiciaires lorsque l'on vérifie la lettre exacte du droit positif."
    ],
    links: [
      { label: "▶️ Chaîne YouTube — @fortabat-labatut777", url: "https://www.youtube.com/@fortabat-labatut777", cls: "btn-gold" },
      { label: "📖 Chercher le livre « Pas de Roi, pas de Loi »", url: "https://www.google.com/search?q=%22Philippe+Fortabat-Labatut%22+%22Pas+de+Roi+pas+de+Loi%22", cls: "btn-outline" }
    ]
  },
  {
    id: "rousseau-contrat-credit-social",
    cat: "Rousseau",
    badgeClass: "rose",
    badgeLabel: "ANALYSE CRITIQUE • CONTRAT & CRÉDIT SOCIAL",
    title: "Du « Contrat social » de Jean-Jacques Rousseau aux dérives du crédit social",
    subtitle: "Consentement présumé, « volonté générale » et glissement vers le contrôle comportemental",
    summary: "Comment l'idée d'un contrat social jamais signé individuellement légitime l'aliénation totale des droits de chacun à la collectivité, ouvrant la voie aux systèmes modernes de conditionnalité et de crédit social.",
    points: [
      "Le piège du consentement fictif : dans « Du Contrat social », l'individu est réputé céder tous ses droits à la communauté ; quiconque refuse d'obéir à la « volonté générale » peut être « forcé d'être libre ».",
      "Du dogme philosophique au crédit social contemporain : remplacer la liberté naturelle (Droit Négatif) par des droits conditionnés à la conformité comportementale, numérique ou administrative.",
      "Lien avec la lucidité NOÖRBIS : un vrai contrat exige un accord libre, explicite et réciproque — jamais une adhésion automatique imposée au nom du collectif."
    ],
    links: [
      { label: "⚖️ Comparer avec le Droit Négatif (Dossier 03)", url: "autonomie-droit.html#droit-negatif-positif", cls: "btn-outline" }
    ]
  },
  {
    id: "rousseau-systeme-educatif",
    cat: "Rousseau",
    badgeClass: "rose",
    badgeLabel: "ANALYSE CRITIQUE • ÉDUCATION & FORMATAGE",
    title: "Le système éducatif français, l'héritage de Rousseau et la fabrique de l'obéissance",
    subtitle: "D'« Émile ou de l'éducation » à l'école normalisée : quand l'instruction remplace l'autonomie",
    summary: "Comprendre les contradictions profondes de l'héritage rousseauiste (l'auteur d'« Émile » ayant abandonné ses propres enfants tout en théorisant la prise en charge du citoyen par l'État) et l'impact d'une école conçue pour formater des sujets conformes.",
    points: [
      "Transfert de souveraineté éducative : façonner le futur « citoyen » selon un modèle unique défini par l'État plutôt que de cultiver l'esprit critique, la responsabilité personnelle et le discernement.",
      "Dépendance à l'autorité extérieure : l'habitude de demander la permission, d'attendre une note et de craindre l'erreur prépare directement l'adulte à rester « Alieni Iuris » (sous le droit d'autrui).",
      "Sortir du conditionnement : réapprendre à vérifier les sources, à lire les textes à la lettre et à exercer sa pensée libre."
    ],
    links: [
      { label: "🛡️ Voir les Pièges Cognitifs associés", url: "pieges-cognitifs.html", cls: "btn-outline" }
    ]
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const listEl = document.getElementById("ressources-list");
  if (!listEl) return;

  let activeCat = "ALL";
  const searchEl = document.getElementById("res-search");
  const countEl = document.getElementById("res-count");

  function render() {
    const q = (searchEl ? searchEl.value : "").toLowerCase().trim();
    const items = window.NOORBIS_RESSOURCES.filter(r => {
      const matchCat = activeCat === "ALL" || r.cat === activeCat;
      const hay = (r.title + " " + r.subtitle + " " + r.summary + " " + r.points.join(" ")).toLowerCase();
      return matchCat && (!q || hay.includes(q));
    });

    if (countEl) {
      countEl.textContent = items.length + " ressource(s) affichée(s) — Répertoire évolutif";
    }

    listEl.innerHTML = items.map(r => {
      const linksHtml = (r.links || []).map(l => {
        const isExt = /^https?:\/\//i.test(l.url);
        const attrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${l.url}" class="btn ${l.cls || 'btn-outline'} btn-sm"${attrs}>${l.label}</a>`;
      }).join(" ");

      return `
        <article id="${r.id}" class="card" style="margin-bottom:20px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
            <span class="badge ${r.badgeClass}">${r.badgeLabel}</span>
            <a href="#${r.id}" style="font-size:0.82rem;color:var(--muted)">#${r.id}</a>
          </div>
          <h2 style="margin:4px 0 6px;font-size:1.35rem">${r.title}</h2>
          <p style="color:var(--cyan);font-size:0.92rem;margin:0 0 12px;font-weight:500">${r.subtitle}</p>
          <p style="color:#E2E8F0;font-size:0.98rem;margin-bottom:14px">${r.summary}</p>
          <ul style="margin:0 0 16px;padding-left:20px;color:var(--muted)">
            ${r.points.map(pt => `<li style="margin-bottom:8px">${pt}</li>`).join("")}
          </ul>
          <div style="display:flex;flex-wrap:wrap;gap:10px">${linksHtml}</div>
        </article>
      `;
    }).join("");
  }

  document.querySelectorAll("[data-res-cat]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-res-cat]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeCat = btn.getAttribute("data-res-cat");
      render();
    });
  });

  if (searchEl) searchEl.addEventListener("input", render);
  render();
});
