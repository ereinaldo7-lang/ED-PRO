export function init(){

loadExpenses();

expenseForm
.addEventListener(
"submit",
saveExpense
);

}

function saveExpense(e){

e.preventDefault();

const id=
crypto.randomUUID();

const expense={

id,

type:type.value,

category:category.value,

name:notes.value,

frequency:frequency.value,

essential:true,

startDate:
new Date().toISOString(),

active:true

};

let expenses=
JSON.parse(

localStorage.getItem(
"wela_finance_expenses"
)

)||[];

expenses.push(expense);

localStorage.setItem(

"wela_finance_expenses",

JSON.stringify(expenses)

);

saveExpenseHistory(id);

loadExpenses();

}

function loadExpenses(){

let data=
JSON.parse(
localStorage.getItem(
"wela_finance_expenses"
)
)||[];

expenseList.innerHTML=

data.map(e=>

`<div class="income-item">

<strong>${e.category}</strong>

<p>${e.amount} AOA</p>

<small>${e.type}</small>

</div>`

).join("");

calculateMetrics();

}

function calculateMetrics(){

let expenses=
JSON.parse(
localStorage.getItem(
"wela_finance_expenses"
)
)||[];

let total=0;

expenses.forEach(e=>{

total+=e.amount;

});

expenseMetrics.innerHTML=

`Total despesas:

${total.toFixed(2)} AOA`;

}

function autoCategory(text){

text=text.toLowerCase();

if(text.includes("gasolina"))
return "Transporte";

if(text.includes("escola"))
return "Educação";

if(text.includes("comida"))
return "Alimentação";

if(text.includes("internet"))
return "Serviços";

return "Outros";

}

function detectWaste(){

let income=getTotalIncome();

let expenses=getTotalExpenses();

let ratio=
expenses/income;

if(ratio>0.8){

return "Risco financeiro";

}

if(ratio>0.6){

return "Atenção despesas";

}

return "Saudável";

}

function efficiencyScore(){

let income=getTotalIncome();

let expenses=getTotalExpenses();

let savings=
income-expenses;

let ratio=
savings/income;

return ratio;

}

function saveExpenseHistory(id){

let history=
JSON.parse(

localStorage.getItem(
"wela_finance_expense_history"
)

)||[];

history.push({

expenseId:id,

date:new Date()
.toISOString()
.slice(0,7),

amount:Number(amount.value)

});

localStorage.setItem(

"wela_finance_expense_history",

JSON.stringify(history)

);

}

function getMonthlyExpenses(){

let history=
JSON.parse(

localStorage.getItem(
"wela_finance_expense_history"
)

)||[];

let total=0;

history.forEach(h=>{

if(
h.date===
new Date()
.toISOString().slice(0,7)
){

total+=h.amount;

}

});

return total;

}

function wasteAnalysis(){

let expenses=
JSON.parse(

localStorage.getItem(
"wela_finance_expenses"
)

)||[];

let waste=0;

expenses.forEach(e=>{

if(
e.category==="Lazer"
||
e.category==="Outros"
){

waste++;

}

});

return waste;

}

function financialScore(){

let income=getMonthlyIncome();

let expenses=getMonthlyExpenses();

let savings=
income-expenses;

let ratio=
savings/income;

return ratio;

}

function classifyExpense(name){

name=name.toLowerCase();

const rules={

"gasolina":"Transporte",

"combustivel":"Transporte",

"propina":"Educação",

"escola":"Educação",

"comida":"Alimentação",

"supermercado":"Alimentação",

"internet":"Serviços",

"energia":"Serviços",

"água":"Serviços"

};

for(let key in rules){

if(name.includes(key)){

return rules[key];

}

}

return "Outros";

}