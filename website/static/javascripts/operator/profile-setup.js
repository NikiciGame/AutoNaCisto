const profileForm = document.querySelector("#profile-form");

function setPreview(name, value) {
  const target = document.querySelector(`[data-preview="${name}"]`);

  if (target) {
    target.textContent = value;
  }
}

function getCheckedValues(groupName) {
  return Array.from(document.querySelectorAll(`[data-group="${groupName}"] input:checked`))
    .map((input) => input.value);
}

function renderTags(name, values) {
  const target = document.querySelector(`[data-preview="${name}"]`);

  if (!target) {
    return;
  }

  target.innerHTML = values.map((value) => `<span>${value}</span>`).join("");
}

function formatPrice(value) {
  const number = Number(value || 0);

  if (!number) {
    return "dle domluvy";
  }

  return `od ${new Intl.NumberFormat("cs-CZ").format(number)} Kč`;
}

function getPrices() {
  return Array.from(document.querySelectorAll("[data-price]")).map((input) => ({
    name: input.dataset.price,
    value: input.value,
  }));
}

function renderPrices() {
  const target = document.querySelector('[data-preview="prices"]');

  if (!target) {
    return;
  }

  target.innerHTML = getPrices().map((item) => `
    <div>
      <span>${item.name}</span>
      <strong>${formatPrice(item.value)}</strong>
    </div>
  `).join("");
}

function getLowestPriceLabel() {
  const prices = getPrices()
    .map((item) => Number(item.value || 0))
    .filter((value) => value > 0);

  if (prices.length === 0) {
    return "cena dle domluvy";
  }

  return formatPrice(Math.min(...prices));
}

function updatePreview() {
  document.querySelectorAll("[data-sync]").forEach((input) => {
    const key = input.dataset.sync;

    if (input.type === "checkbox") {
      if (key === "priceNote") {
        setPreview("priceNote", input.checked ? "Ceny jsou orientační a záleží na stavu auta." : "Ceny jsou pevné podle zvoleného balíčku.");
      }
      return;
    }

    setPreview(key, input.value);
  });

  setPreview("priceFrom", getLowestPriceLabel());
  renderTags("services", getCheckedValues("services"));
  renderTags("specializations", getCheckedValues("specializations"));
  renderTags("cars", getCheckedValues("cars"));
  renderPrices();
}

if (profileForm) {
  profileForm.addEventListener("input", updatePreview);
  profileForm.addEventListener("change", updatePreview);
  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const button = profileForm.querySelector('button[type="submit"]');
    button.textContent = "Profil připravený, pokračujte na poptávku";
    button.classList.add("is-ready");
  });

  updatePreview();
}
