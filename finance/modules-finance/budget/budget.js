import {

getMonthlyIncome,
getMonthlyExpenses

}
from "/core/finance_engine.js";

export function init(){

document
.getElementById("autoBudget")
.addEventListener(
"click",
autoBudget
);

categoryBudget();

aiAdvice();

}

function autoBudget(){

const budgetResult =
document.getElementById(
"budgetResult"
);

let income =
getMonthlyIncome();

let needs =
income*0.50;

let wants =
income*0.30;

let savings =
income*0.20;

budgetResult.innerHTML=

`
<p>Necessidades:
${needs.toFixed(2)} AOA</p>

<p>Variáveis:
${wants.toFixed(2)} AOA</p>

<p>Poupança:
${savings.toFixed(2)} AOA</p>
`;

}

function categoryBudget(){

let expenses =
JSON.parse(

localStorage.getItem(
"wela_finance_expenses"
)

)||[];

let map={};

expenses.forEach(e=>{

if(!map[e.category]){

map[e.category]=0;

}

map[e.category]+=e.amount;

});

let html="";

for(let cat in map){

html+=

`<p>

${cat}:

${map[cat]}

</p>`;

}

categoryBudget.innerHTML=html;

}


function behaviorAdjust(){

let income =
getMonthlyIncome();

let expenses =
getMonthlyExpenses();

let ratio =
expenses/income;

if(ratio>0.8){

return
"Despesas muito altas";

}

if(ratio>0.6){

return
"Otimizar gastos";

}

return
"Equilíbrio saudável";

}

function aiAdvice(){

let expenses=
JSON.parse(

localStorage.getItem(
"wela_finance_expenses"
)

)||[];

let advice=[];

expenses.forEach(e=>{

if(
e.category==="Lazer"
&&
e.amount>50000
){

advice.push(

"Reduzir lazer"

);

}

if(
e.category==="Serviços"
&&
e.amount>40000
){

advice.push(

"Otimizar serviços"

);

}

});

budgetAdvice.innerHTML=

advice.join("<br>");

}

