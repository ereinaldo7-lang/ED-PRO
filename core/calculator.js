export function initCalculator(){

const toggle = document.getElementById("toggleCalculator");
const panel = document.getElementById("calculatorPanel");

toggle.addEventListener("click", () => {
   panel.classList.toggle("hidden");
});

document.getElementById("calcProfit").addEventListener("click", () => {

   const revenue = Number(document.getElementById("calcRevenue").value) || 0;
   const costs = Number(document.getElementById("calcCosts").value) || 0;
   const investment = Number(document.getElementById("calcInvestment").value) || 0;

   const profit = revenue - costs;
   const margin = revenue ? (profit / revenue) * 100 : 0;
   const roi = investment ? (profit / investment) * 100 : 0;

   document.getElementById("profitResult").textContent = profit.toFixed(2);
   document.getElementById("marginResult").textContent = margin.toFixed(2) + "%";
   document.getElementById("roiResult").textContent = roi.toFixed(2) + "%";

});

}