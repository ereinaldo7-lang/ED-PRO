export function init(){

document
.getElementById("vehicleForm")
.addEventListener(
"submit",
saveVehicle
);

document
.getElementById("fuelForm")
.addEventListener(
"submit",
saveFuel
);

loadVehicles();

}



function saveVehicle(e){

e.preventDefault();

const vehicle={

id:crypto.randomUUID(),

brand:brand.value,

model:model.value,

year:Number(year.value),

value:Number(value.value),

km:Number(km.value),

insurance:Number(insurance.value),

tax:Number(tax.value)

};

let list=
JSON.parse(

localStorage.getItem(
"wela_finance_vehicles"
)

)||[];

list.push(vehicle);

localStorage.setItem(

"wela_finance_vehicles",

JSON.stringify(list)

);

loadVehicles();

}



function loadVehicles(){

const listDiv=
document.getElementById(
"vehicleList"
);

let vehicles=
JSON.parse(

localStorage.getItem(
"wela_finance_vehicles"
)

)||[];

listDiv.innerHTML=

vehicles.map(v=>`

<div>

<strong>${v.brand} ${v.model}</strong>

<p>KM:
${v.km}</p>

<p>Valor:
${v.value}</p>

</div>

`).join("");

}



function saveFuel(e){

e.preventDefault();

const fuel={

cost:Number(fuelCost.value),

liters:Number(liters.value),

km:Number(fuelKm.value),

date:new Date()

};

let data=
JSON.parse(

localStorage.getItem(
"wela_finance_vehicle_fuel"
)

)||[];

data.push(fuel);

localStorage.setItem(

"wela_finance_vehicle_fuel",

JSON.stringify(data)

);

fuelAnalysis();

}



function fuelAnalysis(){

const stats=
document.getElementById(
"fuelStats"
);

let fuel=
JSON.parse(

localStorage.getItem(
"wela_finance_vehicle_fuel"
)

)||[];

let totalLiters=0;

let totalCost=0;

fuel.forEach(f=>{

totalLiters+=f.liters;

totalCost+=f.cost;

});

let avgCost=
totalCost/totalLiters;

stats.innerHTML=

`

Custo médio litro:

${avgCost.toFixed(2)}

`;

vehicleCosts();

}



function vehicleCosts(){

const costs=
document.getElementById(
"vehicleCosts"
);

let fuel=
JSON.parse(

localStorage.getItem(
"wela_finance_vehicle_fuel"
)

)||[];

let total=0;

fuel.forEach(f=>{

total+=f.cost;

});

let kmTotal=
fuel.length>0
?
fuel[fuel.length-1].km
-
fuel[0].km
:0;

let costKm=
kmTotal>0
?
total/kmTotal
:0;

costs.innerHTML=

`

Custo total combustível:

${total}

<br>

Custo por KM:

${costKm.toFixed(2)}

`;

vehicleDecision(costKm);

}



function vehicleDecision(costKm){

const decision=
document.getElementById(
"vehicleDecision"
);

let threshold=2;

let result="";

if(costKm>threshold){

result="Carro caro manter";

}

else{

result="Manter veículo";

}

decision.innerHTML=result;

}