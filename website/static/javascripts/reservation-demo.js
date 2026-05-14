const requestForm = document.querySelector(".reservation-request-form");

function getFieldValue(formData, name) {
  return String(formData.get(name) || "").trim();
}

if (requestForm) {
  requestForm.addEventListener("submit", () => {
    const formData = new FormData(requestForm);
    const companyName = requestForm.dataset.companyName || "vybraná firma";
    const summary = [
      `Firma: ${companyName}`,
      `Jméno: ${getFieldValue(formData, "customer_name")}`,
      `Telefon: ${getFieldValue(formData, "phone") || "neuveden"}`,
      `Preferovaný termín: ${getFieldValue(formData, "preferred_term")}`,
      `Služba: ${getFieldValue(formData, "service")}`,
      `Poznámka: ${getFieldValue(formData, "customer_note") || "bez poznámky"}`,
    ].join("\n");

    requestForm.querySelector('input[name="note"]').value = summary;
  });
}
