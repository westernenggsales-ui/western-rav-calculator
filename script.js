// Western Engineering RAV calculator.
// Supplied displacement values are the 100% pocket-filling baseline.
const RAV_MODELS = [
  { size: "100 NB", displacement: 0.00074, referenceRpm: 24, referenceM3Hr: 1.06 },
  { size: "150 NB", displacement: 0.0028, referenceRpm: 22, referenceM3Hr: 3.6 },
  { size: "200 NB", displacement: 0.0056, referenceRpm: 22, referenceM3Hr: 7.3 },
  { size: "250 NB", displacement: 0.011, referenceRpm: 22, referenceM3Hr: 14.5 },
  { size: "300 NB", displacement: 0.021, referenceRpm: 22, referenceM3Hr: 27.7 },
  { size: "350 NB", displacement: 0.031, referenceRpm: 20, referenceM3Hr: 36 },
  { size: "400 NB", displacement: 0.038, referenceRpm: 18, referenceM3Hr: 41 },
  { size: "500 NB", displacement: 0.094, referenceRpm: 18, referenceM3Hr: 101 }
];

// Replace with company WhatsApp number, country code included, digits only.
const WHATSAPP_NUMBER = "91XXXXXXXXXX";

const form = document.getElementById("rav-form");
const result = document.getElementById("result");
const referenceBody = document.getElementById("reference-body");
const modeTabs = [...document.querySelectorAll(".mode-tab")];
let currentMode = "capacity";

function fmt(n, decimals = 0) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: decimals }).format(n);
}
function getModel(size) { return RAV_MODELS.find(m => m.size === size); }

function renderReferenceTable() {
  referenceBody.innerHTML = RAV_MODELS.map((m, i) => `<tr><td>${i + 1}</td><td><strong>${m.size}</strong></td><td>${m.displacement}</td><td>${m.referenceRpm}</td><td>${m.referenceM3Hr}</td></tr>`).join("");
}

function setMode(mode) {
  currentMode = mode;
  document.getElementById("capacity-mode").hidden = mode !== "capacity";
  document.getElementById("model-mode").hidden = mode !== "model";
  modeTabs.forEach(tab => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.getElementById("requiredCapacity").required = mode === "capacity";
  document.getElementById("requiredCapacity").disabled = mode !== "capacity";
  document.getElementById("ravModel").required = mode === "model";
  document.getElementById("ravModel").disabled = mode !== "model";
  document.getElementById("calculate-button").innerHTML = mode === "capacity" ? 'Find suitable RAV <span aria-hidden="true">→</span>' : 'Calculate RAV output <span aria-hidden="true">→</span>';
  result.innerHTML = `<div class="result-placeholder"><span class="result-icon">↗</span><h3>${mode === "capacity" ? "Your RAV recommendation will appear here" : "Your selected-model output will appear here"}</h3><p>Enter your operating details and select Calculate.</p></div>`;
}
modeTabs.forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

function error(message) {
  result.innerHTML = `<div class="result-placeholder"><span class="result-icon">!</span><h3>Check your inputs</h3><p>${message}</p></div>`;
}
function calculateMassCapacity(model, rpm, density, efficiency) {
  const volumeM3Hr = model.displacement * rpm * 60 * efficiency / 100;
  return { volumeM3Hr, massKgHr: volumeM3Hr * density };
}
function renderResult(model, calc, rpm, density, efficiency, heading, note) {
  result.innerHTML = `<div>
    <p class="result-kicker">${heading}</p>
    <h3 class="result-model">${model.size}</h3>
    <p class="result-capacity">${fmt(calc.massKgHr)} kg/hr</p>
    <div class="result-details">
      <div class="detail"><span>Rotor speed entered</span><strong>${fmt(rpm, 2)} RPM</strong></div>
      <div class="detail"><span>Filling efficiency</span><strong>${fmt(efficiency, 1)}%</strong></div>
      <div class="detail"><span>Estimated volumetric flow</span><strong>${fmt(calc.volumeM3Hr, 3)} m³/hr</strong></div>
      <div class="detail"><span>Bulk density</span><strong>${fmt(density, 2)} kg/m³</strong></div>
    </div>
    <p class="result-message">${note}</p>
  </div>`;
}
function updateWhatsApp(capacity, density, rpm, efficiency, model, mode) {
  const link = document.getElementById("whatsapp-link");
  const message = `Hello Western Engineering,%0A%0ARAV enquiry (%20${mode}%20).%0ARequired capacity: ${capacity || "Not specified"} kg/hr%0AMaterial bulk density: ${density} kg/m3%0ARPM: ${rpm}%0AFilling efficiency: ${efficiency}%25%0ARAV model/result: ${model}`;
  if (/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
    link.textContent = "Enquire on WhatsApp";
  } else {
    link.href = "mailto:?subject=RAV%20Selection%20Enquiry&body=" + message;
    link.textContent = "Send enquiry by email";
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const density = Number(document.getElementById("bulkDensity").value);
  const rpm = Number(document.getElementById("rpm").value);
  const efficiency = Number(document.getElementById("efficiency").value);
  const required = Number(document.getElementById("requiredCapacity").value);
  if (![density, rpm, efficiency].every(Number.isFinite) || density <= 0 || rpm <= 0 || efficiency <= 0 || efficiency > 100) {
    error("Enter positive bulk density and RPM values. Filling efficiency must be greater than 0% and no more than 100%.");
    return;
  }

  if (currentMode === "model") {
    const selected = getModel(document.getElementById("ravModel").value);
    const calc = calculateMassCapacity(selected, rpm, density, efficiency);
    renderResult(selected, calc, rpm, density, efficiency, "ESTIMATED OUTPUT FOR SELECTED MODEL",
      "This estimate uses the selected model's supplied displacement and your entered RPM and filling efficiency. Confirm permissible RPM, material behaviour, pressure conditions and actual performance with Western Engineering before final selection.");
    updateWhatsApp("", density, rpm, efficiency, selected.size, "model-based output calculation");
    return;
  }

  if (!Number.isFinite(required) || required <= 0) {
    error("Enter a required capacity greater than zero.");
    return;
  }
  const candidates = RAV_MODELS.map(model => ({ model, calc: calculateMassCapacity(model, rpm, density, efficiency) }));
  const selected = candidates.find(item => item.calc.massKgHr >= required);
  if (!selected) {
    const largest = candidates[candidates.length - 1];
    result.innerHTML = `<div><p class="result-kicker">PRELIMINARY SELECTION RESULT</p><h3 class="result-model">No listed model meets capacity</h3><p class="result-capacity">Largest listed model: ${fmt(largest.calc.massKgHr)} kg/hr</p><div class="result-details"><div class="detail"><span>Largest model</span><strong>${largest.model.size}</strong></div><div class="detail"><span>Entered rotor speed</span><strong>${fmt(rpm, 2)} RPM</strong></div><div class="detail"><span>Filling efficiency</span><strong>${fmt(efficiency, 1)}%</strong></div><div class="detail"><span>Required capacity</span><strong>${fmt(required)} kg/hr</strong></div></div><p class="result-message">Please contact Western Engineering for an engineering review or a different operating arrangement. This is not a confirmed design selection.</p></div>`;
    updateWhatsApp(required, density, rpm, efficiency, "No listed model meets capacity", "capacity-based selection");
    return;
  }
  renderResult(selected.model, selected.calc, rpm, density, efficiency, "RECOMMENDED PRELIMINARY RAV MODEL",
    `Estimated capacity meets the required ${fmt(required)} kg/hr. The calculator recommends the smallest listed model that meets the entered requirement. Confirm model-specific permissible RPM and application suitability with Western Engineering.`);
  updateWhatsApp(required, density, rpm, efficiency, selected.model.size, "capacity-based selection");
});

form.addEventListener("reset", () => setTimeout(() => setMode(currentMode), 0));
document.getElementById("year").textContent = new Date().getFullYear();
renderReferenceTable();
setMode("capacity");
