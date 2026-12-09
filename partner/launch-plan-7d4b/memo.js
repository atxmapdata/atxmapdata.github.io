"use strict";
const formatCash = (value, decimals = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
const fx = document.getElementById("fx");
const freight = document.getElementById("freight");
function updateLandedCost() {
  const exchange = Number(fx.value);
  const air = Number(freight.value);
  const allowancePerUnit = 0.75 + 1 + 0.25 + 0.6;
  document.getElementById("fx-val").textContent = exchange.toLocaleString("en-US");
  document.getElementById("freight-val").textContent = formatCash(air, Number.isInteger(air) ? 0 : 2);
  document.getElementById("lot-val").textContent = formatCash(
    (9240000 / exchange) * 1.2 + 123 * air + 480 * allowancePerUnit,
  );
  document.getElementById("cover-val").textContent = formatCash(
    (19600 / exchange) * 1.2 + 0.22 * air + allowancePerUnit,
    2,
  );
}
fx.addEventListener("input", updateLandedCost);
freight.addEventListener("input", updateLandedCost);
document.getElementById("reset").addEventListener("click", () => {
  fx.value = 1400;
  freight.value = 12;
  updateLandedCost();
});
const printButton = document.getElementById("print");
printButton.hidden = false;
printButton.addEventListener("click", () => window.print());
let closedDetails = [];
window.addEventListener("beforeprint", () => {
  closedDetails = [...document.querySelectorAll("details:not([open])")];
  closedDetails.forEach((item) => (item.open = true));
});
window.addEventListener("afterprint", () => {
  closedDetails.forEach((item) => (item.open = false));
  closedDetails = [];
});
