const companyDataElement = document.querySelector("#company-detail-data");
const companies = companyDataElement ? JSON.parse(companyDataElement.textContent) : [];
const detailShell = document.querySelector(".company-detail-shell");
const resultsToggle = document.querySelector(".company-results-toggle");
const resultsRestore = document.querySelector(".company-results-restore");

function getCompanyUrl(companyId) {
  return `/zakaznik/mycka/${encodeURIComponent(companyId)}${window.location.search}`;
}

function setText(selector, value) {
  const element = document.querySelector(selector);

  if (element) {
    element.textContent = value;
  }
}

function renderTags(selector, items) {
  const target = document.querySelector(selector);

  if (!target) {
    return;
  }

  target.innerHTML = items.map((item) => `<span>${item}</span>`).join("");
}

function renderList(selector, items) {
  const target = document.querySelector(selector);

  if (!target) {
    return;
  }

  target.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
}

function renderReasons(company) {
  const target = document.querySelector('[data-company-field="reasons"]');

  if (!target) {
    return;
  }

  if (!company.reasons || company.reasons.length === 0) {
    target.innerHTML = `
      <div>
        <span>01</span>
        <strong>Dobrý poměr ceny, dostupnosti a hodnocení</strong>
        <p>Pro tohle zadání zatím demo nenašlo konkrétnější shodu, takže ukazujeme základní vysvětlení.</p>
      </div>
    `;
    return;
  }

  target.innerHTML = company.reasons.map((reason, index) => `
    <div>
      <span>${String(index + 1).padStart(2, "0")}</span>
      <strong>${reason}</strong>
      <p>Tenhle důvod vznikl přímo ze shody mezi zadáním v chatu a daty vybrané firmy.</p>
    </div>
  `).join("");
}

function setActiveCompany(companyId) {
  document.querySelectorAll(".company-result-link").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.companyId === companyId);
  });
}

function renderCompany(company, updateUrl = true) {
  if (!company) {
    return;
  }

  setText('[data-company-field="badge"]', company.badge);
  setText('[data-company-field="name"]', company.name);
  setText('[data-company-field="rating"]', `${company.rating}/5`);
  setText('[data-company-field="price"]', company.price_label);
  setText('[data-company-field="availability"]', company.availability_label);
  setText('[data-company-field="location"]', company.location);
  renderTags('[data-company-field="services"]', company.services || []);
  renderList('[data-company-field="best-for"]', company.best_for || []);
  renderReasons(company);
  setActiveCompany(company.id);
  document.title = `${company.name} - AutoNaČisto`;

  if (updateUrl) {
    window.history.pushState({ companyId: company.id }, "", getCompanyUrl(company.id));
  }
}

function getCompanyFromPath() {
  const companyId = decodeURIComponent(window.location.pathname.split("/").pop() || "");

  return companies.find((company) => company.id === companyId);
}

document.querySelectorAll(".company-result-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    const company = companies.find((item) => item.id === link.dataset.companyId);

    if (!company) {
      return;
    }

    event.preventDefault();
    renderCompany(company);
  });
});

window.addEventListener("popstate", () => {
  renderCompany(getCompanyFromPath(), false);
});

if (resultsToggle && detailShell) {
  resultsToggle.addEventListener("click", () => {
    detailShell.classList.add("company-detail-shell--collapsed");
  });
}

if (resultsRestore && detailShell) {
  resultsRestore.addEventListener("click", () => {
    detailShell.classList.remove("company-detail-shell--collapsed");
  });
}
