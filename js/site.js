window.NOORBIS_CONFIG = {
  playUrl: "/jouer/",
  apkReady: false, // Passez a true des que Noorbis.apk est publie sur GitHub Releases
  apkUrl: "https://github.com/diagauto974/remix-noorbis-web/releases/latest/download/Noorbis.apk",
  apkVersion: "v1.0",
  apkSize: "~8 Mo",
  apkSha256: "Empreinte SHA-256 publiee lors de la compilation Release signee",
  chatMode: "local", // Pret pour "nostr" ou "supabase"
  nostrRelays: ["wss://relay.damus.io", "wss://nos.lol"],
  telegramUrl: "https://t.me/",
  kofiUrl: "https://ko-fi.com/noorbis",
  demeurerUrl: "https://demeurer.noorbis.com",
  contactEmail: "contact@noorbis.com"
};

document.addEventListener("DOMContentLoaded", () => {
  // Menu burger mobile
  const burger = document.getElementById("nav-burger");
  const nav = document.getElementById("nav-links");
  if (burger && nav) {
    burger.addEventListener("click", () => nav.classList.toggle("open"));
  }

  // Pilotage centralise de la section APK (application.html)
  const cfg = window.NOORBIS_CONFIG;
  const apkBtn = document.getElementById("apk-download-btn");
  const apkStatus = document.getElementById("apk-status-badge");
  const apkMeta = document.getElementById("apk-meta-line");
  const apkSha = document.getElementById("apk-sha256");

  if (apkMeta) {
    apkMeta.textContent = "Version " + cfg.apkVersion + " • Taille " + cfg.apkSize + " • Android 8+ • Signe par noorbis.com";
  }
  if (apkSha) {
    apkSha.textContent = cfg.apkSha256;
  }
  if (apkBtn) {
    if (cfg.apkReady) {
      apkBtn.href = cfg.apkUrl;
      apkBtn.setAttribute("download", "Noorbis-" + cfg.apkVersion + ".apk");
      apkBtn.innerHTML = "&#128242; Telecharger Noorbis " + cfg.apkVersion + " (.apk officiel)";
      if (apkStatus) {
        apkStatus.textContent = "APK OFFICIEL DISPONIBLE";
        apkStatus.className = "badge emerald";
      }
    } else {
      apkBtn.href = "#pwa";
      apkBtn.innerHTML = "&#128230; APK " + cfg.apkVersion + " en preparation — Installer en PWA maintenant";
      if (apkStatus) {
        apkStatus.textContent = "COMPILATION RELEASE EN COURS";
        apkStatus.className = "badge gold";
      }
    }
  }

  // Lien Telegram configurable
  document.querySelectorAll("[data-noorbis-telegram]").forEach(el => {
    el.href = cfg.telegramUrl;
  });

  // Recherche & filtres sur pieges-cognitifs.html
  const searchInp = document.getElementById("trap-search");
  const chips = document.querySelectorAll("[data-trap-filter]");
  const cards = document.querySelectorAll("[data-trap-card]");
  let activeCat = "ALL";

  function filterTraps() {
    const q = (searchInp ? searchInp.value : "").toLowerCase().trim();
    let visible = 0;
    cards.forEach(c => {
      const cat = c.getAttribute("data-cat") || "";
      const txt = c.textContent.toLowerCase();
      const ok = (activeCat === "ALL" || cat === activeCat) && (!q || txt.includes(q));
      c.style.display = ok ? "" : "none";
      if (ok) visible++;
    });
    const counter = document.getElementById("trap-count");
    if (counter) counter.textContent = visible + " fiche(s) affichee(s)";
  }

  if (searchInp) searchInp.addEventListener("input", filterTraps);
  chips.forEach(ch => {
    ch.addEventListener("click", () => {
      chips.forEach(x => x.classList.remove("active"));
      ch.classList.add("active");
      activeCat = ch.getAttribute("data-trap-filter");
      filterTraps();
    });
  });

  // Boutons "Reveler la Parole Bouclier"
  document.querySelectorAll("[data-reveal-shield]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("data-reveal-shield"));
      if (!target) return;
      const open = target.classList.toggle("open");
      btn.innerHTML = open ? "&#128737; Masquer la Parole Bouclier" : "&#128737; Reveler la Parole Bouclier";
    });
  });
});
