import {

getMonthlyExpenses

}
from "/core/finance_engine.js";


export function init(){

document
.getElementById("coupleForm")
.addEventListener(
"submit",
calculateSplit
);

}



function calculateSplit(e){

e.preventDefault();

const result =
document.getElementById(
"coupleResult"
);

const balanceDiv =
document.getElementById(
"coupleBalance"
);

const adviceDiv =
document.getElementById(
"coupleAdvice"
);


let p1 =
document.getElementById(
"person1"
).value;

let p2 =
document.getElementById(
"person2"
).value;

let income1 =
Number(
document.getElementById(
"income1"
).value
);

let income2 =
Number(
document.getElementById(
"income2"
).value
);

let totalIncome =
income1+income2;

let expenses =
getMonthlyExpenses();

let ratio1 =
income1/totalIncome;

let ratio2 =
income2/totalIncome;

let pay1 =
expenses*ratio1;

let pay2 =
expenses*ratio2;


result.innerHTML=

`

<p>Total rendimento:

${totalIncome.toFixed(2)} AOA</p>

<p>Despesas conjuntas:

${expenses.toFixed(2)} AOA</p>

<p>${p1} deve contribuir:

${pay1.toFixed(2)} AOA</p>

<p>${p2} deve contribuir:

${pay2.toFixed(2)} AOA</p>

`;


let difference =
Math.abs(pay1-pay2);

let balanceStatus="";

if(difference<20000){

balanceStatus="Equilíbrio saudável";

}

else if(difference<80000){

balanceStatus="Equilíbrio aceitável";

}

else{

balanceStatus="Divisão desigual";

}


balanceDiv.innerHTML=

`

Equilíbrio:

${balanceStatus}

`;


let advice="";

if(income1>income2){

advice=

`${p1} pode assumir maior parte das despesas fixas.`;

}

else if(income2>income1){

advice=

`${p2} pode assumir maior parte das despesas fixas.`;

}

else{

advice=

"Divisão 50/50 adequada.";

}


if(expenses>totalIncome*0.7){

advice+=

"<br>Despesas altas para o rendimento.";

}


adviceDiv.innerHTML=

advice;


saveCoupleData(

p1,
income1,
p2,
income2,
pay1,
pay2

);

}



function saveCoupleData(

p1,
income1,
p2,
income2,
pay1,
pay2

){

const data={

person1:p1,

income1:income1,

person2:p2,

income2:income2,

contribution1:pay1,

contribution2:pay2,

date:Date.now()

};

localStorage.setItem(

"wela_finance_couple_profiles",

JSON.stringify(data)

);

}