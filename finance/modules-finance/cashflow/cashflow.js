import {

getMonthlyIncome,
getMonthlyExpenses,
getBalance,
getSavings,
monthsSurvival

}
from "../../../core/finance_engine.js";


export function init(){

calculateCashflow();

riskAnalysis();

initSimulations();

}



function calculateCashflow(){

const cashSummary =
document.getElementById("cashSummary");

let income =
getMonthlyIncome();

let expenses =
getMonthlyExpenses();

let balance =
getBalance();

let savings =
getSavings();

let survival =
monthsSurvival();

cashSummary.innerHTML =

`

<p>Rendimento mensal:
${income} AOA</p>

<p>Despesas mensais:
${expenses} AOA</p>

<p>Saldo mensal:
${balance} AOA</p>

<p>Poupança total:
${savings} AOA</p>

<p>Sobrevivência sem rendimento:
${survival} meses</p>

`;

}



function riskAnalysis(){

const risk =
document.getElementById("riskAnalysis");

let balance =
getBalance();

if(balance<0){

risk.innerHTML=
"⚠ Risco saldo negativo";

return;

}

if(balance<50000){

risk.innerHTML=
"Atenção margem baixa";

return;

}

risk.innerHTML=
"Situação estável";

}



function initSimulations(){

document
.querySelectorAll("[data-sim]")
.forEach(btn=>{

btn.onclick=()=>{

simulate(
btn.dataset.sim
);

};

});

}



function simulate(type){

const result =
document.getElementById(
"scenarioResult"
);

let income =
getMonthlyIncome();

let expenses =
getMonthlyExpenses();


if(type==="jobLoss"){

income*=0.2;

}


if(type==="rentIncrease"){

expenses*=1.25;

}


if(type==="inflation"){

expenses*=1.15;

}


let balance =
income-expenses;

result.innerHTML =

`Saldo cenário:

${balance.toFixed(2)} AOA`;

}