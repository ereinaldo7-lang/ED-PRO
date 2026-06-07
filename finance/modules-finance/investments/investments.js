import {

getBalance,
getSavings,
getMonthlyIncome,
getMonthlyExpenses
}
from "/core/finance_engine.js";

export function init(){

loadPortfolio();

investmentCapacity();
investForm
.addEventListener(
"submit",
saveInvestment
);

calculateFire();

riskProfile();

}

function saveInvestment(e){

e.preventDefault();

const asset={

id:crypto.randomUUID(),

type:assetType.value,

name:assetName.value,

value:Number(assetValue.value),

monthly:Number(monthlyAdd.value),

returnRate:Number(returnRate.value)

};

let portfolio=
JSON.parse(

localStorage.getItem(
"wela_finance_investments"
)

)||[];

portfolio.push(asset);

localStorage.setItem(

"wela_finance_investments",

JSON.stringify(portfolio)

);

loadPortfolio();

}

function loadPortfolio(){

let assets=
JSON.parse(

localStorage.getItem(
"wela_finance_investments"
)

)||[];

const portfolioDiv =
document.getElementById("portfolio");

portfolioDiv.innerHTML=

assets.map(a=>`

<div>

<strong>${a.name}</strong>

<p>${a.value} AOA</p>

<p>${a.type}</p>

</div>

`).join("");

}

function compoundProjection(value,monthly,rate,years){

rate=rate/100;

let fv=
value*
Math.pow(
1+rate,
years
)
+
monthly*
(
(Math.pow(
1+rate,
years
)-1)
/
rate
);

return fv;

}

function calculateFire(){

let expenses=
getMonthlyExpenses()*12;

let fireTarget=
expenses*25;

let current=
getSavings();

fireResult.innerHTML=

`

FIRE target:

${fireTarget.toFixed(2)}

<br>

Atual:

${current}

`;

}

function riskProfile(){

const riskDiv =
document.getElementById("riskProfile");

let income =
getMonthlyIncome();

let savings =
getSavings();

let ratio =
savings/income;

let profile="";

if(ratio>2){

profile="Agressivo";

}

else if(ratio>1){

profile="Moderado";

}

else{

profile="Conservador";

}

riskDiv.innerHTML = profile;

}

function idealPortfolio(){

let profile=riskProfile();

if(profile==="Conservador"){

return
"Mais obrigações";

}

if(profile==="Moderado"){

return
"Portfolio equilibrado";

}

return
"Maior exposição ações";

}

function investmentCapacity(){

const capacity =
document.getElementById(
"investmentCapacity"
);

let balance =
getBalance();

let expenses =
getMonthlyExpenses();

let emergency =
expenses*0.10;

let investable =
balance-emergency;

if(investable<=0){

capacity.innerHTML=

`
Sem capacidade investimento.
Melhorar cashflow primeiro.
`;

return;

}

let ratio =
investable/getMonthlyIncome();

let status="";

if(ratio>0.30){

status="Excelente capacidade";

}
else if(ratio>0.15){

status="Boa capacidade";

}
else if(ratio>0.05){

status="Limitada";

}
else{

status="Baixa";

}

capacity.innerHTML=

`
<p>Saldo disponível:
${balance.toFixed(2)} AOA</p>

<p>Reserva emergência:
${emergency.toFixed(2)} AOA</p>

<p>Valor investível:
${investable.toFixed(2)} AOA</p>

<p>Capacidade:
${status}</p>
`;

}
