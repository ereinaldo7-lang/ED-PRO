export function init(){

loadIncome();

document
.getElementById("incomeForm")
.addEventListener("submit",saveIncome);

document
.getElementById("simulate")
.addEventListener("click",simulate);

document
.querySelectorAll("[data-years]")
.forEach(btn=>{

btn.onclick=()=>{

projection(btn.dataset.years);

};

});

}

function saveIncome(e){

e.preventDefault();

const income={

id:crypto.randomUUID(),

type:type.value,

source:source.value,

amount:Number(amount.value),

frequency:frequency.value,

growth:Number(growth.value)||0

};

let data=
JSON.parse(
localStorage.getItem("finance_income")
)||[];

data.push(income);

localStorage.setItem(
"finance_income",
JSON.stringify(data)
);

loadIncome();

}

function loadIncome(){

let data=
JSON.parse(
localStorage.getItem("finance_income")
)||[];

incomeList.innerHTML=
data.map(i=>

`<div class="income-item">

<strong>${i.type}</strong>

<p>${i.amount} €</p>

<small>${i.source}</small>

</div>`

).join("");

}

function simulate(){

let salary=
Number(simSalary.value);

let growth=
Number(simGrowth.value)/100;

let years=
Number(simYears.value);

let result="";

for(let i=1;i<=years;i++){

salary=salary*(1+growth);

result+=
`Ano ${i}: ${salary.toFixed(2)} € <br>`;

}

simulationResult.innerHTML=result;

}

function projection(years){

let data=
JSON.parse(
localStorage.getItem("finance_income")
)||[];

let total=0;

data.forEach(i=>{

let amount=i.amount;

if(i.frequency==="monthly"){

amount*=12;

}

total+=amount;

});

let projection=
total*years;

document.getElementById("projection")
.innerHTML=

`Projeção ${years} anos:

${projection.toFixed(2)} €`;

}