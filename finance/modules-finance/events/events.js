

export function init(){

document
.getElementById("eventForm")
.addEventListener(
"submit",
saveEvent
);

document
.getElementById("eventSupplierForm")
.addEventListener(
"submit",
addSupplier
);

loadEvents();

loadSuppliers();

}



function saveEvent(e){

e.preventDefault();

const event={

id:crypto.randomUUID(),

name:eventName.value,

budget:Number(eventBudget.value),

guests:Number(eventGuests.value),

date:eventDate.value

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_events"
)

)||[];

list.push(event);

localStorage.setItem(

"wela_finance_events",

JSON.stringify(list)

);

loadEvents();

}



function loadEvents(){

const summary=
document.getElementById(
"eventSummary"
);

let events=
JSON.parse(

localStorage.getItem(
"wela_finance_events"
)

)||[];

summary.innerHTML=

events.map(e=>{

let costGuest=
e.guests>0
?
e.budget/e.guests
:0;

return`

<div>

<strong>${e.name}</strong>

<p>Orçamento:
${e.budget}</p>

<p>Convidados:
${e.guests}</p>

<p>Custo convidado:
${costGuest.toFixed(2)}</p>

</div>

`;

}).join("");

}



function addSupplier(e){

e.preventDefault();

const supplier={

name:supplierName.value,

service:service.value,

cost:Number(supplierCost.value)

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_event_suppliers"
)

)||[];

list.push(supplier);

localStorage.setItem(

"wela_finance_event_suppliers",

JSON.stringify(list)

);

loadSuppliers();

}



function loadSuppliers(){

const listDiv=
document.getElementById(
"eventSuppliers"
);

let suppliers=
JSON.parse(

localStorage.getItem(
"wela_finance_event_suppliers"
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

eventAnalysis(total);

}



function eventAnalysis(total){

const analysis=
document.getElementById(
"eventAnalysis"
);

let events=
JSON.parse(

localStorage.getItem(
"wela_finance_events"
)

)||[];

if(events.length===0){

analysis.innerHTML=
"Sem eventos";

return;

}

let event=
events[events.length-1];

let difference=
event.budget-total;

let status="";

if(difference>=0){

status="Dentro orçamento";

}

else{

status="Acima orçamento";

}

analysis.innerHTML=

`

Custo fornecedores:

${total}

<br>

Diferença:

${difference}

<br>

Estado:

${status}

`;

}