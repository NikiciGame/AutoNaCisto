const MIN_LOADING_TIME = 1100;
const INITIAL_VISIBLE_RESULTS = 6;
const VISIBLE_INCREMENT = 3;

const state = {
  needTypes: ["used-car", "smell", "seats"],
  carType: "suv",
  dirtLevel: "special",
  location: "",
  deadline: "week",
  budget: "3000-5000",
  note: "Koupil jsem ojeté SUV. Interiér je cítit po psovi, jsou tam chlupy a fleky na zadních sedačkách.",
};

let rankedResults = [];
let visibleResults = INITIAL_VISIBLE_RESULTS;

const needOptions = [
  ["used-car", "Koupil jsem ojeté auto"],
  ["dirty-interior", "Špinavý interiér"],
  ["seats", "Fleky na sedačkách"],
  ["smell", "Zápach / kouř / pes"],
  ["quick", "Rychlé mytí"],
  ["complete", "Kompletní čištění"],
  ["detailing", "Detailing / ochrana laku"],
  ["advice", "Nevím, chci poradit"],
];

const selectOptions = {
  carType: [
    ["small", "Malé auto"],
    ["sedan", "Sedan"],
    ["wagon", "Kombi"],
    ["suv", "SUV"],
    ["van", "Dodávka"],
  ],
  dirtLevel: [
    ["light", "Lehce špinavé"],
    ["normal", "Běžně špinavé"],
    ["heavy", "Hodně špinavé"],
    ["extreme", "Extrémně špinavé"],
    ["special", "Pes / děti / kouř / fleky"],
  ],
  deadline: [
    ["today", "Dnes"],
    ["tomorrow", "Zítra"],
    ["week", "Tento týden"],
    ["next-week", "Příští týden"],
    ["anytime", "Nespěchá"],
  ],
  budget: [
    ["cheapest", "Co nejlevněji"],
    ["under-1500", "Do 1 500 Kč"],
    ["1500-3000", "1 500–3 000 Kč"],
    ["3000-5000", "3 000–5 000 Kč"],
    ["quality-first", "Kvalita je důležitější než cena"],
  ],
};

function labelFor(options, value) {
  return options.find((item) => item[0] === value)?.[1] || "";
}

function valueForLabel(options, label) {
  const normalizedLabel = String(label || "").trim();
  return options.find((item) => item[1] === normalizedLabel)?.[0] || "";
}

function getNeedLabels() {
  return state.needTypes.map((value) => labelFor(needOptions, value)).filter(Boolean);
}

function getInputData() {
  return {
    need_type: getNeedLabels().join(" | "),
    car_type: labelFor(selectOptions.carType, state.carType),
    dirt_level: labelFor(selectOptions.dirtLevel, state.dirtLevel),
    location: "",
    deadline: labelFor(selectOptions.deadline, state.deadline),
    budget: labelFor(selectOptions.budget, state.budget),
    note: state.note.trim(),
  };
}

function getCompanyDetailUrl(companyId) {
  const params = new URLSearchParams(getInputData());
  return `/zakaznik/mycka/${encodeURIComponent(companyId)}?${params.toString()}`;
}

function getReservationUrl(companyId) {
  const params = new URLSearchParams(getInputData());
  return `/zakaznik/rezervace/${encodeURIComponent(companyId)}?${params.toString()}`;
}

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function buildSummaryFromInputs() {
  const data = getInputData();
  return [
    data.need_type,
    data.car_type,
    data.dirt_level,
    data.deadline ? `termín: ${data.deadline}` : "",
    data.budget ? `rozpočet: ${data.budget}` : "",
    data.note ? `poznámka: ${data.note}` : "",
  ].filter(Boolean).join(", ");
}

function renderSelect(name, label, options) {
  return `
    <label class="intake-field">
      <span>${label}</span>
      <select data-state="${name}">
        ${options.map(([value, text]) => `
          <option value="${value}" ${state[name] === value ? "selected" : ""}>${text}</option>
        `).join("")}
      </select>
    </label>
  `;
}

function renderCompactBrief() {
  const data = getInputData();

  return `
    <div class="intake-compact">
      <div>
        <p class="eyebrow">Zadání</p>
        <strong>${data.need_type || "Čištění auta"}</strong>
        <span>${[data.car_type, data.dirt_level, data.deadline, data.budget].filter(Boolean).join(" · ")}</span>
        ${data.note ? `<p>${data.note}</p>` : ""}
      </div>
      <button class="intake-edit" type="button">Upravit zadání</button>
    </div>
  `;
}

function hydrateStateFromQuery() {
  const params = new URLSearchParams(window.location.search);

  if (!params.has("need_type")) {
    return false;
  }

  const needLabels = params.get("need_type").split("|").map((item) => item.trim());
  const needTypes = needLabels
    .map((label) => valueForLabel(needOptions, label))
    .filter(Boolean);

  if (needTypes.length) {
    state.needTypes = needTypes;
  }

  const carType = valueForLabel(selectOptions.carType, params.get("car_type"));
  const dirtLevel = valueForLabel(selectOptions.dirtLevel, params.get("dirt_level"));
  const deadline = valueForLabel(selectOptions.deadline, params.get("deadline"));
  const budget = valueForLabel(selectOptions.budget, params.get("budget"));

  if (carType) {
    state.carType = carType;
  }
  if (dirtLevel) {
    state.dirtLevel = dirtLevel;
  }
  if (deadline) {
    state.deadline = deadline;
  }
  if (budget) {
    state.budget = budget;
  }

  state.location = "";
  state.note = params.get("note") || state.note;

  return params.get("show_results") === "1";
}

function renderIntake() {
  const inputTarget = document.querySelector(".input");
  if (!inputTarget) {
    return;
  }

  inputTarget.innerHTML = `
    <div class="intake-shell">
      ${renderCompactBrief()}
      <div class="intake-expanded">
        <div class="intake-header">
          <div>
            <p class="eyebrow">Zákaznické demo</p>
            <h1>Popište auto. Doporučíme vhodné čištění.</h1>
          </div>
          <button class="intake-reset" type="button">Ukázkový problém</button>
        </div>

        <form class="intake-form">
          <section class="intake-step intake-step--wide">
            <div class="intake-step__heading">
              <span>01</span>
              <div>
                <h2>Co řešíte?</h2>
                <p>Vyberte klidně víc problémů. Právě kombinace dělá doporučení přesnější.</p>
              </div>
            </div>
            <div class="intake-chip-grid" data-chip-group="needTypes">
              ${needOptions.map(([value, label]) => `
                <button class="intake-chip ${state.needTypes.includes(value) ? "is-selected" : ""}" type="button" data-need="${value}" aria-pressed="${state.needTypes.includes(value)}">
                  ${label}
                </button>
              `).join("")}
            </div>
          </section>

          <section class="intake-step">
            <div class="intake-step__heading">
              <span>02</span>
              <div>
                <h2>Auto a stav</h2>
                <p>Typ auta a znečištění změní cenu i vhodnou službu.</p>
              </div>
            </div>
            <div class="intake-grid">
              ${renderSelect("carType", "Typ auta", selectOptions.carType)}
              ${renderSelect("dirtLevel", "Míra znečištění", selectOptions.dirtLevel)}
            </div>
          </section>

          <section class="intake-step">
            <div class="intake-step__heading">
              <span>03</span>
              <div>
              <h2>Termín a rozpočet</h2>
              <p>Lokace je v demu zamčená. V plné verzi bude jedním z hlavních filtrů.</p>
              </div>
            </div>
            <div class="intake-grid">
            <label class="intake-field">
              <span>Lokalita</span>
              <input class="is-disabled" type="text" value="V demu nedostupné" disabled>
              <small>Lokace v demu není dostupná. V plné verzi půjde vybírat město, část Prahy i okolí.</small>
            </label>
              ${renderSelect("deadline", "Kdy to chcete?", selectOptions.deadline)}
              ${renderSelect("budget", "Rozpočet", selectOptions.budget)}
            </div>
          </section>

          <section class="intake-step intake-step--wide">
            <div class="intake-step__heading">
              <span>04</span>
              <div>
                <h2>Popis vlastními slovy</h2>
                <p>Krátká poznámka pomůže vysvětlit, proč doporučujeme právě vybrané firmy.</p>
              </div>
            </div>
            <label class="intake-field">
              <span>Poznámka</span>
              <textarea data-state="note" rows="4" placeholder="Například: auto je po koupi z bazaru, interiér je cítit po cigaretách a sedačky jsou flekaté.">${state.note}</textarea>
            </label>
          </section>

          <div class="intake-summary">
            <div>
              <span>Vaše zadání</span>
              <strong>${buildSummaryFromInputs()}</strong>
            </div>
            <button class="btn btn--primary" type="submit">Najít vhodné čištění</button>
          </div>
        </form>
      </div>
    </div>
  `;

  bindIntakeEvents();
}

function bindIntakeEvents() {
  document.querySelectorAll("[data-need]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.need;
      const exists = state.needTypes.includes(value);
      state.needTypes = exists
        ? state.needTypes.filter((item) => item !== value)
        : [...state.needTypes, value];

      if (state.needTypes.length === 0) {
        state.needTypes = [value];
      }

      renderIntake();
    });
  });

  document.querySelectorAll("[data-state]").forEach((field) => {
    field.addEventListener("input", () => {
      state[field.dataset.state] = field.value;
      updateSummaryOnly();
    });
    field.addEventListener("change", () => {
      state[field.dataset.state] = field.value;
      updateSummaryOnly();
    });
  });

  document.querySelector(".intake-reset")?.addEventListener("click", () => {
    state.needTypes = ["used-car", "smell", "seats"];
    state.carType = "suv";
    state.dirtLevel = "special";
    state.location = "";
    state.deadline = "week";
    state.budget = "3000-5000";
    state.note = "Koupil jsem ojeté SUV. Interiér je cítit po psovi, jsou tam chlupy a fleky na zadních sedačkách.";
    renderIntake();
  });

  document.querySelector(".intake-edit")?.addEventListener("click", expandInput);

  document.querySelector(".intake-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    findMatches();
  });
}

function updateSummaryOnly() {
  const summary = document.querySelector(".intake-summary strong");
  if (summary) {
    summary.textContent = buildSummaryFromInputs();
  }
}

function collapseInput() {
  document.querySelector(".input")?.classList.add("input--collapsed");
}

function expandInput() {
  document.querySelector(".input")?.classList.remove("input--collapsed");
  document.querySelector(".input")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderLoading() {
  const result = document.querySelector(".result");
  if (!result) {
    return;
  }

  collapseInput();
  result.classList.add("result-visible");
  result.innerHTML = `
    <div class="thinking-panel">
      <div>
        <p class="eyebrow">Přemýšlím</p>
        <h2>Porovnávám zadání s demo firmami.</h2>
        <p>Beru v potaz služby, specializaci, dostupnost, cenu, lokalitu a typ auta.</p>
      </div>
      <div class="thinking-steps" aria-label="Průběh vyhodnocení">
        <span>Čtu problém: zápach, pes, fleky</span>
        <span>Hledám ozon, tepování a interiér</span>
        <span>Řadím podle termínu a rozpočtu</span>
      </div>
      <div class="result-loading" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;
  result.scrollIntoView({ behavior: "smooth", block: "start" });
}

function createReasonList(item) {
  if (!item.reasons?.length) {
    return "";
  }

  return `
    <ul class="ranked-card__reasons">
      ${item.reasons.slice(0, 3).map((reason) => `<li>${reason}</li>`).join("")}
    </ul>
  `;
}

function getRankLabel(index, item) {
  if (index === 0) {
    return "Nejlepší shoda";
  }

  if (index === 1) {
    return "Silná alternativa";
  }

  if (index === 2) {
    return "Doporučeno";
  }

  return item.badge;
}

function createResultCard(item, index) {
  const isTop = index < 3;

  return `
    <article class="ranked-card ${isTop ? "ranked-card--top" : ""}">
      <div class="ranked-card__rank">
        <strong>${String(index + 1).padStart(2, "0")}</strong>
        <span>${getRankLabel(index, item)}</span>
      </div>
      <div class="ranked-card__body">
        <div class="ranked-card__header">
          <div>
            <h3>${item.name}</h3>
            <p>${item.description}</p>
          </div>
          <span class="ranked-card__score">${item.score}%</span>
        </div>
        <div class="ranked-card__meta">
          <span>${item.location}</span>
          <span>${item.price_label}</span>
          <span>${item.availability_label}</span>
          <span>${item.rating}/5</span>
        </div>
        <div class="ranked-card__services">
          ${item.services.slice(0, 5).map((service) => `<span>${service}</span>`).join("")}
        </div>
        ${createReasonList(item)}
        <div class="ranked-card__actions">
          <a class="btn btn--secondary" href="${getCompanyDetailUrl(item.id)}">Zobrazit detail</a>
          <a class="btn btn--primary" href="${getReservationUrl(item.id)}">Ověřit termín</a>
        </div>
      </div>
    </article>
  `;
}

function renderRankedResults() {
  const result = document.querySelector(".result");
  if (!result) {
    return;
  }

  const data = getInputData();
  const shownResults = rankedResults.slice(0, visibleResults);
  const remaining = Math.max(0, rankedResults.length - shownResults.length);

  result.innerHTML = `
    <div class="result-shell">
      <section class="thinking-panel thinking-panel--done">
        <div>
          <p class="eyebrow">Vyhodnoceno</p>
          <h2>Seřadil jsem firmy podle vašeho zadání.</h2>
          <p>${data.note || "Výběr je seřazený podle shody služeb, dostupnosti, rozpočtu a typu auta."}</p>
        </div>
        <div class="thinking-steps">
          <span>Vybráno ${rankedResults.length} demo firem</span>
          <span>Top 3 zvýrazněné</span>
          <span>Další výsledky podle skóre</span>
        </div>
      </section>

      <section class="ranked-results" aria-label="Seřazené firmy">
        ${shownResults.map(createResultCard).join("")}
      </section>

      <div class="result-actions">
        ${remaining ? `<button class="load-more-results" type="button">Načíst další (${remaining})</button>` : ""}
        <button class="result-edit" type="button">Upravit zadání</button>
      </div>
    </div>
  `;

  result.querySelector(".load-more-results")?.addEventListener("click", () => {
    visibleResults += VISIBLE_INCREMENT;
    renderRankedResults();
  });
  result.querySelector(".result-edit")?.addEventListener("click", expandInput);
}

function drawResults(results) {
  rankedResults = results;
  visibleResults = INITIAL_VISIBLE_RESULTS;
  renderRankedResults();
}

async function fetchResults(inputData) {
  const response = await fetch("/consumer/api/list", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(inputData),
  });

  if (!response.ok) {
    throw new Error("Nepodařilo se načíst výsledky.");
  }

  return response.json();
}

async function findMatches() {
  renderLoading();

  try {
    const [data] = await Promise.all([
      fetchResults(getInputData()),
      delay(MIN_LOADING_TIME),
    ]);

    drawResults(data.results);
  } catch (error) {
    const result = document.querySelector(".result");
    if (result) {
      result.innerHTML = `
        <div class="result-shell">
          <section class="thinking-panel">
            <p class="eyebrow">Chyba</p>
            <h2>${error.message}</h2>
            <button class="result-edit" type="button">Upravit zadání</button>
          </section>
        </div>
      `;
      result.querySelector(".result-edit")?.addEventListener("click", expandInput);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const shouldShowResults = hydrateStateFromQuery();
  renderIntake();

  if (shouldShowResults) {
    findMatches();
  }
});
