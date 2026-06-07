import {

getBalance,
getMonthlyExpenses,
getSavings

}
from "/core/finance_engine.js";


export function init(){

document
.getElementById("homeForm")
.addEventListener(
"submit",
saveHome
);

document
.getElementById("inventoryForm")
.addEventListener(
"submit",
addInventory
);

document
.getElementById("simulateHouse")
.addEventListener(
"click",
simulateHouse
);

loadHome();

loadInventory();

}



function saveHome(e){

e.preventDefault();

const home={

type:homeType.value,

cost:Number(homeCost.value),

utilities:Number(utilities.value),

maintenance:Number(maintenance.value)

};

localStorage.setItem(

"wela_finance_home",

JSON.stringify(home)

);

loadHome();

}



function loadHome(){

const summary=
document.getElementById(
"homeSummary"
);

let home=
JSON.parse(

localStorage.getItem(
"wela_finance_home"
)

)||{};

let total=
(home.cost||0)
+
(home.utilities||0)
+
(home.maintenance||0);

summary.innerHTML=

`

<p>Habitação:
${home.cost||0}</p>

<p>Serviços:
${home.utilities||0}</p>

<p>Manutenção:
${home.maintenance||0}</p>

<p>Total mensal:

${total}</p>

`;

}



function addInventory(e){

e.preventDefault();

const item={

name:itemName.value,

value:Number(itemValue.value)

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_home_inventory"
)

)||[];

list.push(item);

localStorage.setItem(

"wela_finance_home_inventory",

JSON.stringify(list)

);

loadInventory();

}



function loadInventory(){

const listDiv=
document.getElementById(
"inventoryList"
);

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_home_inventory"
)

)||[];

let total=0;

listDiv.innerHTML=

list.map(i=>{

total+=i.value;

return`

<div>

${i.name}

${i.value}

</div>

`;

}).join("");

listDiv.innerHTML+=

`

<p>Valor total:

${total}</p>

`;

}



function simulateHouse(){

const result=
document.getElementById(
"houseSimulation"
);

let price=
Number(housePrice.value);

let entry=
Number(downPayment.value);

let interest=
Number(interest.value)/100;

let financed=
price-entry;

let monthly=
(financed*(1+interest))/240;

let balance=
getBalance();

let capacity=
balance*0.30;

let status="";

if(monthly<capacity){

status="Compra possível";

}

else{

status="Risco financeiro";

}

result.innerHTML=

`

<p>Valor financiado:

${financed}</p>

<p>Prestação estimada:

${monthly.toFixed(2)}</p>

<p>Capacidade mensal:

${capacity.toFixed(2)}</p>

<p>Status:

${status}</p>

`;

}