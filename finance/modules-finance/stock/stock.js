export function init(){

document
.getElementById("stockForm")
.addEventListener(
"submit",
addProduct
);

loadStock();

}



function addProduct(e){

e.preventDefault();

const product={

id:crypto.randomUUID(),

name:productName.value,

quantity:Number(productQty.value),

unit:unit.value,

location:location.value,

expiry:expiry.value,

purchaseDate:new Date(),

monthlyConsumption:0

};

let stock=
JSON.parse(

localStorage.getItem(
"wela_finance_stock"
)

)||[];

stock.push(product);

localStorage.setItem(

"wela_finance_stock",

JSON.stringify(stock)

);

loadStock();

}



function loadStock(){

const list=
document.getElementById(
"stockList"
);

let stock=
JSON.parse(

localStorage.getItem(
"wela_finance_stock"
)

)||[];

list.innerHTML=

stock.map(p=>`

<div>

<strong>${p.name}</strong>

<p>${p.quantity} ${p.unit}</p>

<p>${p.location}</p>

<p>Validade:

${p.expiry}</p>

</div>

`).join("");

forecastConsumption(stock);

detectWaste(stock);

}



function forecastConsumption(stock){

const forecast=
document.getElementById(
"consumptionForecast"
);

let text="";

stock.forEach(p=>{

let avg=2;

let months=
p.quantity/avg;

text+=

`

<p>${p.name} dura:

${months.toFixed(1)} meses</p>

`;

});

forecast.innerHTML=text;

shoppingSuggestion(stock);

}



function shoppingSuggestion(stock){

const shopping=
document.getElementById(
"shoppingList"
);

let list=[];

stock.forEach(p=>{

if(p.quantity<2){

list.push(p.name);

}

});

shopping.innerHTML=

list.join("<br>");

}



function detectWaste(stock){

const waste=
document.getElementById(
"wasteAlert"
);

let today=
new Date();

let alert="";

stock.forEach(p=>{

let exp=
new Date(p.expiry);

let diff=
(exp-today)/86400000;

if(diff<7){

alert+=

`

<p>${p.name}
expira em breve</p>

`;

}

});

waste.innerHTML=alert;

}