

import {

getMonthlyIncome,
getSavings,
getBalance

}
from "/core/finance_engine.js";


export function init(){

document
.getElementById("homeBuyForm")
.addEventListener(
"submit",
simulateBuy
);

calculateCapacity();

}



function simulateBuy(e){

e.preventDefault();

const result=
document.getElementById(
"homeBuyResult"
);

let price=
Number(housePrice.value);

let entry=
Number(downPayment.value);

let rate=
Number(interest.value)/100;

let years=
Number(years.value);

let financed=
price-entry;

let months=
years*12;

let monthly=
(financed*(1+rate))
/
months;

result.innerHTML=

`

Valor financiado:

${financed}

<br>

Prestação mensal:

${monthly.toFixed(2)}

`;

entryProjection(entry);

rentComparison(monthly);

}



function calculateCapacity(){

const capacity=
document.getElementById(
"buyCapacity"
);

let income=
getMonthlyIncome();

let max=
income*0.30;

capacity.innerHTML=

`

Prestação segura:

${max.toFixed(2)}

`;

}



function entryProjection(entry){

const projection=
document.getElementById(
"entryProjection"
);

let savings=
getSavings();

let balance=
getBalance();

let missing=
entry-savings;

let months=
balance>0
?
missing/balance
:0;

projection.innerHTML=

`

Entrada necessária:

${entry}

<br>

Atual:

${savings}

<br>

Falta:

${missing}

<br>

Meses necessários:

${months.toFixed(1)}

`;

}



function rentComparison(monthly){

const compare=
document.getElementById(
"rentCompare"
);

let rent=
Number(rent.value);

let diff=
monthly-rent;

let status="";

if(diff<0){

status="Comprar mais barato";

}

else{

status="Renda mais barata";

}

compare.innerHTML=

`

Prestação:

${monthly.toFixed(2)}

<br>

Renda:

${rent}

<br>

Diferença:

${diff.toFixed(2)}

<br>

Conclusão:

${status}

`;

}