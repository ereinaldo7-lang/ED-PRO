import {

getSavings,
getMonthlyExpenses

}
from "/core/finance_engine.js";

export function init(){

document
.getElementById(
"calculateRetire"
)
.addEventListener(
"click",
calculateRetirement
);

passiveProjection();

}

function calculateRetirement(){

const result =
document.getElementById(
"retireResult"
);

let expenses =
Number(retireExpenses.value)
|| getMonthlyExpenses();

let annual =
expenses*12;

let target =
annual*25;

let current =
getSavings();

let gap =
target-current;

result.innerHTML=

`

<p>Capital necessário:

${target.toFixed(2)} AOA</p>

<p>Capital atual:

${current.toFixed(2)}</p>

<p>Falta:

${gap.toFixed(2)}</p>

`;

}

function inflationProjection(){

const inflationResult =
document.getElementById(
"inflationResult"
);

let inflation =
Number(
document.getElementById(
"inflation"
).value
)/100;

let years =
retireAge.value
-
currentAge.value;

let expenses =
getMonthlyExpenses();

let future =
expenses*
Math.pow(
1+inflation,
years
);

inflationResult.innerHTML=

`

Despesas futuras:

${future.toFixed(2)}

`;

}

function passiveProjection(){

const passive =
document.getElementById(
"passiveIncome"
);

let savings =
getSavings();

let passiveIncome =
(savings*0.04)/12;

passive.innerHTML=

`

Rendimento passivo mensal:

${passiveIncome.toFixed(2)} AOA

`;

}