"use strict";

/* ---------------------------------------------------------------
   Copy. English lives in the HTML (default, what crawlers see);
   HU holds the Hungarian strings. STR holds text built at runtime.
   --------------------------------------------------------------- */
const HU = {
  "skip": "Ugrás a tartalomra",
  "nav.work": "Munkák",
  "nav.cv": "Önéletrajz",
  "nav.contact": "Kapcsolat",

  "hero.title": "Felhő-infrastruktúrát építek, ami a legjobb értelemben unalmas: reprodukálható, biztonságos és ingyen fut.",
  "hero.sub": "Cloud Kubernetes platformmérnök vagyok, a BME VIK mérnökinformatikus szakát 2027 januárjában fejezem be.",
  "hero.cv": "Önéletrajz letöltése",
  "hero.contact": "Írj nekem",

  "trace.title": "Így jutott el hozzád ez az oldal",
  "trace.note": "Most mérte a böngésződ",
  "trace.dns": "DNS · Cloudflare",
  "trace.connect": "Kapcsolat · TLS",
  "trace.edge": "CloudFront edge",
  "trace.download": "Letöltés",
  "trace.total": "Összesen",
  "trace.deployed": "Deploy",
  "trace.cost": "Üzemeltetés",
  "trace.costValue": "0 $ / hó",
  "trace.visitor": "Látogató",

  "work.title": "Válogatott munkák",
  "work.p1.title": "Ez a weboldal",
  "work.p1.body": "Statikus oldal privát S3 bucketben, CloudFront Free csomag mögött, végig Terraformban, a GitHub Actions OIDC-vel deployolja. Nincs hozzáférési kulcs, nincs publikus API.",
  "work.source": "Forráskód →",
  "work.thesis.title": "Tanulmányi előrehaladás-tervező (szakdolgozat)",
  "work.thesis.body": "Memóriában dolgozza fel a Neptun-törzslapot, és megmutatja a krediteket, a diplomához hiányzó követelményeket, a legkorábbi végzést és kiegyensúlyozott féléves terveket a BME VIK öt szakjára. Állapotmentes Go szolgáltatások NATS JetStreamen, React felület, Argo CD-vel Kubernetesre telepítve.",
  "work.p2.title": "Kubernetes mikroszolgáltatás-klaszter",
  "work.p2.body": "Saját üzemeltetésű klaszter, amit nyitott portok helyett Cloudflare Tunnel tesz elérhetővé. Redis Pub/Sub képfeldolgozó pipeline, élő telemetria WebSocketen, minden szolgáltatást Jenkins épít.",

  "cv.experience": "Tapasztalat",
  "cv.ibmRole": "Cloud Kubernetes Platform Engineer",
  "cv.ibmDetail": "2026. ápr. – jelenleg · Terraform CI, szolgáltatások VPC-klaszterre költöztetése, átállás NGINX-ről Traefikre",
  "cv.role": "Junior IT munkatárs",
  "cv.roleDetail": "2022. feb. – júl. · IT-támogatás, Active Directory és Jira adminisztráció",
  "cv.education": "Tanulmányok",
  "cv.degree": "Mérnökinformatikus BSc",
  "cv.degreeDetail": "Intelligens hálózatok · várhatóan 2027. január",
  "cv.tools": "Eszközök",
  "cv.languages": "Nyelvek",
  "cv.languagesValue": "Magyar (anyanyelv), angol (C1)",

  "foot.cv": "Önéletrajz",
};

const STR = {
  en: { cached: "cached", reused: "reused", local: "local preview", unknown: "unknown" },
  hu: { cached: "gyorsítótár", reused: "újrahasznált", local: "helyi előnézet", unknown: "ismeretlen" },
};

const META = {
  en: {
    title: "László Lóczi — Cloud & DevOps",
    description: "László Lóczi builds cloud infrastructure that is reproducible, secure and free to run. Computer Engineering student at BME VIK.",
    cv: "/assets/cv/laszlo-loczi-cv-en.pdf",
  },
  hu: {
    title: "Lóczi László — Cloud & DevOps",
    description: "Lóczi László reprodukálható, biztonságos és ingyen futó felhő-infrastruktúrát épít. Mérnökinformatikus hallgató a BME VIK-en.",
    cv: "/assets/cv/laszlo-loczi-cv-hu.pdf",
  },
};

// CloudFront edge locations are named after the nearest airport (IATA code).
const AIRPORTS = {
  AMS: "Amsterdam", ARN: "Stockholm", ATH: "Athens", BCN: "Barcelona", BER: "Berlin", BRU: "Brussels",
  BUD: "Budapest", CDG: "Paris", CPH: "Copenhagen", DUB: "Dublin", DUS: "Düsseldorf", FCO: "Rome",
  FRA: "Frankfurt", HAM: "Hamburg", HEL: "Helsinki", IAD: "Washington", JFK: "New York", LHR: "London",
  LIS: "Lisbon", MAD: "Madrid", MAN: "Manchester", MRS: "Marseille", MUC: "Munich", MXP: "Milan",
  NRT: "Tokyo", OSL: "Oslo", OTP: "Bucharest", PRG: "Prague", SFO: "San Francisco", SIN: "Singapore",
  SOF: "Sofia", TXL: "Berlin", VIE: "Vienna", WAW: "Warsaw", ZAG: "Zagreb", ZRH: "Zurich",
};

const state = { lang: "en", timing: null, build: null, pop: null, local: location.protocol === "file:" };

/* ---------- i18n ---------- */
const nodes = Array.from(document.querySelectorAll("[data-i18n]"));
const EN = Object.fromEntries(nodes.map((el) => [el.dataset.i18n, el.textContent]));

function setLanguage(lang) {
  state.lang = lang;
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
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  try { localStorage.setItem("lang", lang); } catch (e) { /* storage blocked */ }
  renderTrace();
}

document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => setLanguage(b.dataset.lang)));

/* ---------- Trace: measure this page load ---------- */
const trace = document.querySelector(".trace");
const t = (key) => STR[state.lang][key];
const ms = (v) => `${Math.max(0, Math.round(v))} ms`;

function measure() {
  const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (!nav || !nav.responseEnd) return null;
  const tlsStart = nav.secureConnectionStart > 0 ? nav.secureConnectionStart : nav.connectStart;
  return {
    dns: { start: nav.domainLookupStart, dur: nav.domainLookupEnd - nav.domainLookupStart },
    connect: { start: nav.connectStart, dur: nav.connectEnd - nav.connectStart, tls: nav.connectEnd - tlsStart },
    edge: { start: nav.requestStart, dur: nav.responseStart - nav.requestStart },
    download: { start: nav.responseStart, dur: nav.responseEnd - nav.responseStart },
    total: nav.responseEnd - nav.startTime,
  };
}

function relativeTime(iso) {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return null;
  const rtf = new Intl.RelativeTimeFormat(state.lang, { numeric: "auto" });
  const s = Math.round((then - Date.now()) / 1000);
  const units = [["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [unit, size] of units) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit);
  return rtf.format(s, "second");
}

function renderTrace() {
  const m = state.timing;
  if (m) {
    const total = Math.max(m.total, 1);
    for (const row of trace.querySelectorAll(".row")) {
      const step = m[row.dataset.step];
      const bar = row.querySelector(".row__bar");
      const value = row.querySelector(".row__value");
      const quiet = step.dur < 0.5 && (row.dataset.step === "dns" || row.dataset.step === "connect");
      bar.style.setProperty("--start", `${(step.start / total) * 100}%`);
      bar.style.setProperty("--size", quiet ? "0px" : `max(3px, ${(step.dur / total) * 100}%)`);
      value.textContent = quiet ? t(row.dataset.step === "dns" ? "cached" : "reused") : ms(step.dur);
      value.classList.toggle("is-quiet", quiet);
    }
    document.getElementById("trace-total").textContent = ms(m.total);
    requestAnimationFrame(() => trace.classList.add("is-measured"));
  }

  const popEl = document.getElementById("trace-pop");
  if (state.pop) {
    const code = state.pop.slice(0, 3).toUpperCase();
    popEl.textContent = `· ${AIRPORTS[code] || code} (${state.pop.split("-")[0]})`;
  }

  const deployEl = document.getElementById("trace-deploy");
  if (state.build && state.build.commit) {
    const when = relativeTime(state.build.deployedAt);
    deployEl.textContent = `${state.build.commit.slice(0, 7)}${when ? " · " + when : ""}`;
  } else if (state.local) {
    deployEl.textContent = t("local");
  }
}

async function loadEdgeAndBuild() {
  if (state.local) return;
  try {
    const res = await fetch("/build.json", { cache: "no-store" });
    state.pop = res.headers.get("x-amz-cf-pop");
    if (res.ok) state.build = await res.json();
  } catch (e) { /* stays "—" */ }
  renderTrace();
}

async function loadVisitor() {
  const wrap = document.getElementById("trace-visitor-wrap");
  if (state.local) { wrap.hidden = true; return; }
  try {
    const res = await fetch("/api/visitors", { credentials: "same-origin", cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const { count } = await res.json();
    document.getElementById("trace-visitor").textContent = `#${String(count).padStart(4, "0")}`;
  } catch (e) {
    wrap.hidden = true;
  }
}

/* ---------- Start ---------- */
if (document.documentElement.lang === "hu") setLanguage("hu");

function onLoaded() {
  // responseEnd is final once the load event has fired.
  setTimeout(() => {
    state.timing = measure();
    renderTrace();
  }, 0);
}
if (document.readyState === "complete") onLoaded();
else window.addEventListener("load", onLoaded, { once: true });

loadEdgeAndBuild();
loadVisitor();
