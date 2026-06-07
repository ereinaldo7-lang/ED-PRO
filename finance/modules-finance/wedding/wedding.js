import {

getBalance

}
from "/core/finance_engine.js";


export function init(){

document
.getElementById("weddingForm")
.addEventListener(
"submit",
saveWedding
);

document
.getElementById("supplierForm")
.addEventListener(
"submit",
addSupplier
);

document
.getElementById("simulateWedding")
.addEventListener(
"click",
simulateWedding
);

loadWedding();

loadSuppliers();

}



function saveWedding(e){

e.preventDefault();

const data={

budget:Number(weddingBudget.value),

date:weddingDate.value,

guests:Number(guests.value),

saved:Number(savedAmount.value)

};

localStorage.setItem(

"wela_finance_wedding",

JSON.stringify(data)

);

loadWedding();

}



function loadWedding(){

const summary=
document.getElementById(
"weddingSummary"
);

let data=
JSON.parse(

localStorage.getItem(
"wela_finance_wedding"
)

)||{};

let remaining=
(data.budget||0)
-
(data.saved||0);

summary.innerHTML=

`

Orçamento:
${data.budget||0}

<br>

Poupado:
${data.saved||0}

<br>

Falta:
${remaining}

<br>

Convidados:
${data.guests||0}

`;

savingProjection(data);

}



function addSupplier(e){

e.preventDefault();

const supplier={

name:supplierName.value,

service:service.value,

cost:Number(supplierCost.value),

paid:0,

remaining:Number(supplierCost.value)

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_wedding_suppliers"
)

)||[];

list.push(supplier);

localStorage.setItem(

"wela_finance_wedding_suppliers",

JSON.stringify(list)

);

loadSuppliers();

}



function loadSuppliers(){

const listDiv=
document.getElementById(
"supplierList"
);

let suppliers=
JSON.parse(

localStorage.getItem(
"wela_finance_wedding_suppliers"
)

)||[];

let total=0;

listDiv.innerHTML=

suppliers.map(s=>{

total+=s.cost;

return`

<div>

<strong>${s.name}</strong>

<p>${s.service}</p>

<p>${s.cost}</p>

</div>

`;

}).join("");

listDiv.innerHTML+=

`

Total fornecedores:

${total}

`;

}



function savingProjection(data){

const projection=
document.getElementById(
"savingProjection"
);

let today=
new Date();

let event=
new Date(data.date);

let months=
(event-today)
/
(1000*60*60*24*30);

let remaining=
data.budget-data.saved;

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



function simulateWedding(){

const result=
document.getElementById(
"simulationResult"
);

let reduce=
Number(guestReduction.value);

let data=
JSON.parse(

localStorage.getItem(
"wela_finance_wedding"
)

)||{};

let costPerGuest=150;

let saving=
reduce*costPerGuest;

result.innerHTML=

`

Redução custo:

${saving}

<br>

Novo orçamento:

${data.budget-saving}

`;

}