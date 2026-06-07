import {

getMonthlyExpenses,
getSavings,
getBalance,
getMonthlyIncome
}
from "/core/finance_engine.js";

export function init(){

calculateEmergency();
savingRecommendation();
loadGoals();

goalForm
.addEventListener(
"submit",
saveGoal
);

document
.getElementById(
"simulateSave"
)
.addEventListener(
"click",
simulateSaving
);

}

function calculateEmergency(){

const emergencyFund =
document.getElementById(
"emergencyFund"
);

let expenses =
getMonthlyExpenses();

let ideal =
expenses*6;

let current =
getSavings();

emergencyFund.innerHTML=

`
<p>Ideal:
${ideal.toFixed(2)} AOA</p>

<p>Atual:
${current.toFixed(2)} AOA</p>

<p>Falta:
${(ideal-current).toFixed(2)}</p>
`;

}

function saveGoal(e){

e.preventDefault();

const goal={

id:crypto.randomUUID(),

name:goalName.value,

target:Number(goalTarget.value),

current:0,

monthly:Number(goalMonthly.value),

deadline:goalDeadline.value

};

let goals=
JSON.parse(

localStorage.getItem(
"wela_finance_goals"
)

)||[];

goals.push(goal);

localStorage.setItem(

"wela_finance_goals",

JSON.stringify(goals)

);

loadGoals();

}

function loadGoals(){

let goals=
JSON.parse(

localStorage.getItem(
"wela_finance_goals"
)

)||[];

goalsList.innerHTML=

goals.map(g=>{

let months=
(g.target-g.current)
/g.monthly;

return`

<div>

<strong>${g.name}</strong>

<p>Meta:
${g.target}</p>

<p>Meses:
${months.toFixed(1)}</p>

</div>

`;

}).join("");

}

function simulateSaving(){

let extra=
Number(extraSave.value);

let balance=
getBalance();

let newSave=
balance+extra;

simulation.innerHTML=

`
Poupança possível:

${newSave.toFixed(2)}

`;

}

function savingRecommendation(){

const advice =
document.getElementById(
"savingAdvice"
);

let income =
getMonthlyIncome();

let expenses =
getMonthlyExpenses();


let balance =
getBalance();

if(balance<=0){

advice.innerHTML=

`
Situação crítica.

Reduzir despesas antes de poupar.
`;

return;

}

let recommended =
balance*0.40;

let ratio =
balance/income;

if(ratio>0.4){

status="Excelente";

}

else if(ratio>0.25){

status="Bom";

}

else if(ratio>0.10){

status="Frágil";

}

else{

status="Risco";

}
advice.innerHTML=

`

<p>Saldo disponível:

${balance.toFixed(2)} AOA</p>

<p>Poupança recomendada:

${recommended.toFixed(2)} AOA</p>

<p>Percentagem ideal:

${(
(recommended/income)*100
).toFixed(1)}%</p>

`;

}

