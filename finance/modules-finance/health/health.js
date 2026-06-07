import {

getMonthlyIncome,
getSavings

}
from "/core/finance_engine.js";


export function init(){

document
.getElementById("healthForm")
.addEventListener(
"submit",
saveHealth
);

document
.getElementById("medicalForm")
.addEventListener(
"submit",
addMedical
);

document
.getElementById("medForm")
.addEventListener(
"submit",
addMedication
);

loadHealth();

loadMedical();

loadMedication();

}



function saveHealth(e){

e.preventDefault();

const data={

insurance:Number(insurance.value),

gym:Number(gym.value),

beauty:Number(beauty.value),

medicalFund:Number(medicalFund.value)

};

localStorage.setItem(

"wela_finance_health",

JSON.stringify(data)

);

loadHealth();

}



function loadHealth(){

const summary=
document.getElementById(
"healthSummary"
);

let data=
JSON.parse(

localStorage.getItem(
"wela_finance_health"
)

)||{};

let total=
(data.insurance||0)
+
(data.gym||0)
+
(data.beauty||0);

summary.innerHTML=

`

Seguro:
${data.insurance||0}

<br>

Ginásio:
${data.gym||0}

<br>

Bem-estar:
${data.beauty||0}

<br>

Total mensal:
${total}

`;

healthRisk();

}



function addMedical(e){

e.preventDefault();

const item={

type:medicalType.value,

cost:Number(medicalCost.value),

date:new Date()

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_health_expenses"
)

)||[];

list.push(item);

localStorage.setItem(

"wela_finance_health_expenses",

JSON.stringify(list)

);

loadMedical();

}



function loadMedical(){

const listDiv=
document.getElementById(
"medicalList"
);

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_health_expenses"
)

)||[];

let total=0;

listDiv.innerHTML=

list.map(m=>{

total+=m.cost;

return`

<div>

${m.type}

${m.cost}

</div>

`;

}).join("");

listDiv.innerHTML+=

`

Total despesas médicas:

${total}

`;

}



function addMedication(e){

e.preventDefault();

const med={

name:medName.value,

monthlyCost:Number(medCost.value)

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_health_medication"
)

)||[];

list.push(med);

localStorage.setItem(

"wela_finance_health_medication",

JSON.stringify(list)

);

loadMedication();

}



function loadMedication(){

const listDiv=
document.getElementById(
"medList"
);

let meds=
JSON.parse(

localStorage.getItem(
"wela_finance_health_medication"
)

)||[];

let total=0;

listDiv.innerHTML=

meds.map(m=>{

total+=m.monthlyCost;

return`

<div>

${m.name}

${m.monthlyCost}

</div>

`;

}).join("");

listDiv.innerHTML+=

`

Custo mensal medicação:

${total}

`;

}



function healthRisk(){

const risk=
document.getElementById(
"healthRisk"
);

let income=
getMonthlyIncome();

let meds=
JSON.parse(

localStorage.getItem(
"wela_finance_health_medication"
)

)||[];

let totalMed=0;

meds.forEach(m=>{

totalMed+=m.monthlyCost;

});

let ratio=
totalMed/income;

let status="";

if(ratio>0.20){

status="Risco alto";

}

else if(ratio>0.10){

status="Atenção";

}

else{

status="Controlado";

}

risk.innerHTML=

`

Impacto saúde:

${(ratio*100).toFixed(1)}%

<br>

Estado:

${status}

`;

}