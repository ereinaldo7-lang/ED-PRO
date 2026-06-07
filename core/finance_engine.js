export function getMonthlyIncome(){

let history=
JSON.parse(

localStorage.getItem(
"wela_finance_income_history"
)

)||[];

let total=0;

let currentMonth=
new Date()
.toISOString()
.slice(0,7);

history.forEach(h=>{

if(h.date===currentMonth){

total+=h.amount;

}

});

return total;

}



export function getMonthlyExpenses(){

let history=
JSON.parse(

localStorage.getItem(
"wela_finance_expense_history"
)

)||[];

let total=0;

let currentMonth=
new Date()
.toISOString()
.slice(0,7);

history.forEach(h=>{

if(h.date===currentMonth){

total+=h.amount;

}

});

return total;

}



export function getBalance(){

return getMonthlyIncome()
-
getMonthlyExpenses();

}



export function getSavings(){

let incomeHistory=
JSON.parse(

localStorage.getItem(
"wela_finance_income_history"
)

)||[];

let expenseHistory=
JSON.parse(

localStorage.getItem(
"wela_finance_expense_history"
)

)||[];

let totalIncome=0;

let totalExpenses=0;

incomeHistory.forEach(i=>{

totalIncome+=i.amount;

});

expenseHistory.forEach(e=>{

totalExpenses+=e.amount;

});

return totalIncome-totalExpenses;

}



export function monthsSurvival(){

let savings=getSavings();

let expenses=getMonthlyExpenses();

if(expenses===0){

return "∞";

}

return (savings/expenses)
.toFixed(1);

}