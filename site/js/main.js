"use strict";

/* ---------------------------------------------------------------
   Translations. English lives in the HTML itself (the default and
   what crawlers see); this table holds the Hungarian strings.
   --------------------------------------------------------------- */
const HU = {
  "skip": "Ugrás a tartalomra",
  "nav.work": "Munkák",
  "nav.experience": "Tapasztalat",
  "nav.skills": "Készségek",
  "nav.contact": "Kapcsolat",

  "hero.kicker": "Önéletrajz — Budapest",
  "hero.lede": "Mérnökinformatikus hallgató a BME VIK-en. Szerverless rendszereket, konténeres platformokat és az ezeket kiszállító pipeline-okat építek.",
  "facts.based": "Helyszín",
  "facts.basedValue": "Budapest",
  "facts.studying": "Tanulmányok",
  "facts.studyingValue": "Mérnökinformatikus BSc",
  "facts.graduating": "Diploma",
  "facts.graduatingValue": "2027. január",
  "facts.visitor": "Látogató",
  "facts.no": "#",
  "cta.cv": "Önéletrajz letöltése",

  "about.title": "Rólam",
  "about.p1": "Mérnökinformatikát tanulok a Budapesti Műszaki és Gazdaságtudományi Egyetemen, Intelligens hálózatok szakirányon. A szoftverek infrastruktúra-oldala vonz: felhőarchitektúrák, konténerek, és az az automatizálás, amitől egy git pushból futó rendszer lesz.",
  "about.p2": "Otthonosan mozgok Linux és Windows környezetben. Egyetemi és saját projektekben gyakorlatot szereztem AWS-sel, Dockerrel, Kubernetesszel, CI/CD pipeline-okkal és Gittel, emellett Pythonban, C#-ban, Javában és JavaScriptben fejlesztek. Precíz és célorientált vagyok, gyorsan tanulok, és jól dolgozom csapatban.",

  "work.title": "Válogatott munkák",
  "work.p1.title": "Ez a weboldal",
  "work.p1.sub": "Szerverless önéletrajz AWS-en, nulla futási költséggel.",
  "work.p1.body": "A statikus fájlok egy privát S3 bucketben vannak, CloudFront mögött. A látogatószámláló egy Lambda függvény, publikus végpont nélkül: a CloudFront minden /api kérést aláír, és a függvény csak aláírt hívásra válaszol. Minden erőforrás Terraformban van leírva, a GitHub Actions pedig rövid életű OIDC hitelesítéssel deployol, így sehol nincs eltárolt hozzáférési kulcs.",
  "work.p1.figure": "1. ábra — A kérések és a deploy útja. Minden, ami a képen van, Terraform.",
  "work.source": "Forráskód",
  "work.p2.title": "Kubernetes mikroszolgáltatás-klaszter",
  "work.p2.sub": "Eseményvezérelt rendszer saját üzemeltetésű klaszteren.",
  "work.p2.body": "Mikroszolgáltatások Kubernetesen, amelyeket nyitott portok helyett egy Cloudflare Tunnel tesz elérhetővé zero-trust belépési pontként. A képfeldolgozás aszinkron módon, Redis Pub/Sub-on keresztül történik, a klaszter élő CPU- és memóriatelemetriát közvetít WebSocketen, a szolgáltatásokat pedig Jenkins pipeline építi és telepíti.",

  "exp.title": "Tapasztalat",
  "exp.e1.when": "2022. feb. – júl.",
  "exp.e1.role": "Junior IT munkatárs",
  "exp.e1.b1": "Napi IT-támogatás és rendszergazdai feladatok.",
  "exp.e1.b2": "Felhasználó- és jogosultságkezelés Active Directoryban és Jirában.",
  "exp.e1.b3": "Projektcsapatok munkájában való részvétel az infrastruktúra-csapat mellett.",

  "edu.title": "Tanulmányok",
  "edu.e1.when": "Várhatóan 2027. jan.",
  "edu.e1.degree": "Mérnökinformatikus BSc",
  "edu.e1.school": "Budapesti Műszaki és Gazdaságtudományi Egyetem (BME VIK)",
  "edu.e1.body": "Intelligens hálózatok szakirány, felhőnatív rendszerekre, konténerizációra, Kubernetesre és AWS-re fókuszálva.",

  "skills.title": "Készségek",
  "skills.cloud": "Felhő",
  "skills.containers": "Konténerek",
  "skills.cicd": "CI/CD",
  "skills.code": "Programozás",
  "skills.systems": "Rendszerek",
  "skills.systemsValue": "Linux · Windows · Active Directory · Hálózati alapismeretek",
  "skills.languages": "Nyelvek",
  "skills.languagesValue": "Magyar (anyanyelv) · Angol (C1)",

  "contact.title": "Kapcsolat",
  "contact.lead": "Van egy pozíciód, egy projekted vagy egy kérdésed? Írj nekem.",

  "footer.stack": "S3 · CloudFront · Lambda · DynamoDB · Terraform — 0 $ / hó",
  "footer.top": "Vissza a tetejére ↑",
};

const META = {
  en: {
    title: "László Lóczi — Cloud & DevOps",
    description: "László Lóczi — computer engineering student at BME VIK, building serverless systems, container platforms and the pipelines that ship them.",
    cv: "/assets/cv/laszlo-loczi-cv-en.pdf",
  },
  hu: {
    title: "Lóczi László — Cloud & DevOps",
    description: "Lóczi László — mérnökinformatikus hallgató a BME VIK-en. Szerverless rendszerek, konténeres platformok és CI/CD.",
    cv: "/assets/cv/laszlo-loczi-cv-hu.pdf",
  },
};

/* ---------- i18n ---------- */
const nodes = Array.from(document.querySelectorAll("[data-i18n]"));
const EN = Object.fromEntries(nodes.map((el) => [el.dataset.i18n, el.textContent]));

function setLanguage(lang) {
  const table = lang === "hu" ? HU : EN;
  for (const el of nodes) {
    const text = table[el.dataset.i18n];
    if (text !== undefined) el.textContent = text;
  }
  const meta = META[lang];
  document.documentElement.lang = lang;
  document.title = meta.title;
  document.querySelector('meta[name="description"]').setAttribute("content", meta.description);
  document.querySelectorAll("[data-cv]").forEach((a) => a.setAttribute("href", meta.cv));
  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang))
  );
  try { localStorage.setItem("lang", lang); } catch (e) { /* ignore */ }
}

document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", () => setLanguage(b.dataset.lang))
);
if (document.documentElement.lang === "hu") setLanguage("hu");

/* ---------- Visitor counter ----------
   Same-origin call: CloudFront routes /api/* to the Lambda origin and
   signs the request. A cookie set by the API keeps reloads from counting. */
async function loadVisitorCount() {
  const out = document.getElementById("visitor-count");
  if (!out || location.protocol === "file:") { if (out) out.textContent = "—"; return; }
  try {
    const res = await fetch("/api/visitors", { credentials: "same-origin", cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const { count } = await res.json();
    out.textContent = String(count).padStart(4, "0");
  } catch (err) {
    out.textContent = "—";
  }
}
loadVisitorCount();

/* ---------- Reveal on scroll ---------- */
const reveal = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  reveal.forEach((el) => io.observe(el));
} else {
  reveal.forEach((el) => el.classList.add("is-visible"));
}

/* ---------- Top bar border + active nav ---------- */
const topbar = document.querySelector(".topbar");
const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const navLinks = new Map(
  Array.from(document.querySelectorAll(".nav a")).map((a) => [a.getAttribute("href").slice(1), a])
);
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const link = navLinks.get(e.target.id);
      if (link && e.isIntersecting) {
        navLinks.forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
      }
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
}

document.getElementById("year").textContent = String(new Date().getFullYear());
