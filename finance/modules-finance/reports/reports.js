import {

getMonthlyIncome,
getMonthlyExpenses,
getSavings,
getBalance

}
from "/core/finance_engine.js";


export function init(){

monthlyReport();

annualReport();

netWorth();

financialRates();

growthAnalysis();

}



function monthlyReport(){

const report=
document.getElementById(
"monthlyReport"
);

let income=
getMonthlyIncome();

let expenses=
getMonthlyExpenses();

let balance=
getBalance();

report.innerHTML=

`

Rendimento mensal:
${income}

<br>

Despesas:
${expenses}

<br>

Saldo:
${balance}

`;

}



function annualReport(){

const report=
document.getElementById(
"yearReport"
);

let income=
getMonthlyIncome()*12;

let expenses=
getMonthlyExpenses()*12;

let savings=
income-expenses;

report.innerHTML=

`

Rendimento anual:

${income}

<br>

Despesas anuais:

${expenses}

<br>

Poupança anual:

${savings}

`;

}



function netWorth(){

const worth=
document.getElementById(
"netWorth"
);

let savings=
getSavings();

let investments=
JSON.parse(

localStorage.getItem(
"wela_finance_investments"
)

)||[];

let vehicles=
JSON.parse(

localStorage.getItem(
"wela_finance_vehicles"
)

)||[];

let homeInventory=
JSON.parse(

localStorage.getItem(
"wela_finance_home_inventory"
)

)||[];

let investTotal=0;

investments.forEach(i=>{

investTotal+=i.value||0;

});

let vehicleTotal=0;

vehicles.forEach(v=>{

vehicleTotal+=v.value||0;

});

let inventoryTotal=0;

homeInventory.forEach(i=>{

inventoryTotal+=i.value||0;

});

let total=

savings+
investTotal+
vehicleTotal+
inventoryTotal;

worth.innerHTML=

`

Poupanças:
${savings}

<br>

Investimentos:
${investTotal}

<br>

Veículos:
${vehicleTotal}

<br>

Inventário:
${inventoryTotal}

<br>

Património total:

${total}

`;

}



function financialRates(){

const rates=
document.getElementById(
"financialRates"
);

let income=
getMonthlyIncome();

let savings=
getSavings();

let balance=
getBalance();

let savingRate=
income>0
?
(balance/income)*100
:0;

let fiRate=
income>0
?
(savings/(income*12))*100
:0;

rates.innerHTML=

`

Taxa poupança:

${savingRate.toFixed(1)}%

<br>

Taxa independência:

${fiRate.toFixed(1)}%

`;

}



function growthAnalysis(){

const growth=
document.getElementById(
"growth"
);

let savings=
getSavings();

let investments=
JSON.parse(

localStorage.getItem(
"wela_finance_investments"
)

)||[];

let totalInvest=0;

investments.forEach(i=>{

totalInvest+=i.value||0;

});

let growthRate=
savings+totalInvest;

growth.innerHTML=

`

Ativos acumulados:

${growthRate}

<br>

Tendência:

Crescimento positivo

`;

}