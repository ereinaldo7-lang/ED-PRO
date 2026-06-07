import {

getBalance

}
from "/core/finance_engine.js";


export function init(){

document
.getElementById("travelForm")
.addEventListener(
"submit",
saveTravel
);

document
.getElementById("travelCostForm")
.addEventListener(
"submit",
addCost
);

loadTravel();

loadCosts();

}



function saveTravel(e){

e.preventDefault();

const travel={

id:crypto.randomUUID(),

destination:destination.value,

budget:Number(travelBudget.value),

days:Number(days.value),

saved:Number(saved.value),

date:travelDate.value

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_travel"
)

)||[];

list.push(travel);

localStorage.setItem(

"wela_finance_travel",

JSON.stringify(list)

);

loadTravel();

}



function loadTravel(){

const summary=
document.getElementById(
"travelSummary"
);

let travels=
JSON.parse(

localStorage.getItem(
"wela_finance_travel"
)

)||[];

summary.innerHTML=

travels.map(t=>{

let daily=
t.days>0
?
t.budget/t.days
:0;

return`

<div>

<strong>${t.destination}</strong>

<p>Orçamento:
${t.budget}</p>

<p>Dias:
${t.days}</p>

<p>Custo diário:
${daily.toFixed(2)}</p>

</div>

`;

}).join("");

travelProjection(travels);

}



function addCost(e){

e.preventDefault();

const cost={

type:costType.value,

value:Number(costValue.value)

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_travel_expenses"
)

)||[];

list.push(cost);

localStorage.setItem(

"wela_finance_travel_expenses",

JSON.stringify(list)

);

loadCosts();

}



function loadCosts(){

const listDiv=
document.getElementById(
"travelCosts"
);

let costs=
JSON.parse(

localStorage.getItem(
"wela_finance_travel_expenses"
)

)||[];

let total=0;

listDiv.innerHTML=

costs.map(c=>{

total+=c.value;

return`

<div>

${c.type}

${c.value}

</div>

`;

}).join("");

listDiv.innerHTML+=

`

Total custos:

${total}

`;

travelAnalysis(total);

}



function travelProjection(travels){

const projection=
document.getElementById(
"travelProjection"
);

if(travels.length===0){

projection.innerHTML=
"Sem viagens";

return;

}

let t=
travels[travels.length-1];

let today=
new Date();

let event=
new Date(t.date);

let months=
(event-today)
/
(1000*60*60*24*30);

let remaining=
t.budget-t.saved;

let monthly=
months>0
?
remaining/months
:0;

projection.innerHTML=

`

Meses restantes:

${months.toFixed(1)}

<br>

Poupança mensal necessária:

${monthly.toFixed(2)}

`;

}



function travelAnalysis(total){

const analysis=
document.getElementById(
"travelAnalysis"
);

let balance=
getBalance();

let ratio=
total/balance;

let status="";

if(ratio>3){

status="Impacto alto";

}

else if(ratio>1){

status="Impacto moderado";

}

else{

status="Impacto controlado";

}

analysis.innerHTML=

`

Impacto financeiro:

${status}

`;

}