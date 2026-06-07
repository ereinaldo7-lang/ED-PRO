export function init(){

document
.getElementById("childForm")
.addEventListener(
"submit",
saveChild
);

loadChildren();

}



function saveChild(e){

e.preventDefault();

const child={

id:crypto.randomUUID(),

name:childName.value,

age:Number(childAge.value),

monthlyCost:Number(childCost.value),

educationFund:Number(educationFund.value),

allowance:Number(allowance.value),

targetAge:Number(targetAge.value)

};

let children=
JSON.parse(

localStorage.getItem(
"wela_finance_children"
)

)||[];

children.push(child);

localStorage.setItem(

"wela_finance_children",

JSON.stringify(children)

);

loadChildren();

}



function loadChildren(){

const list=
document.getElementById(
"childrenList"
);

let children=
JSON.parse(

localStorage.getItem(
"wela_finance_children"
)

)||[];

list.innerHTML=

children.map(c=>{

let yearsLeft=
c.targetAge-c.age;

let totalCost=
c.monthlyCost*
12*
yearsLeft;

return`

<div>

<strong>${c.name}</strong>

<p>Idade:
${c.age}</p>

<p>Custo mensal:
${c.monthlyCost}</p>

<p>Custo total:
${totalCost.toFixed(2)}</p>

<p>Anos restantes:
${yearsLeft}</p>

</div>

`;

}).join("");

projectCosts(children);

}



function projectCosts(children){

const projection=
document.getElementById(
"childProjection"
);

let total=0;

children.forEach(c=>{

let years=
c.targetAge-c.age;

total+=
c.monthlyCost*
12*
years;

});

projection.innerHTML=

`

Custo total filhos:

${total.toFixed(2)} AOA

`;

educationProjection(children);

}



function educationProjection(children){

const education=
document.getElementById(
"educationPlan"
);

let totalFund=0;

children.forEach(c=>{

totalFund+=
c.educationFund;

});

education.innerHTML=

`

Fundo educação atual:

${totalFund.toFixed(2)} AOA

`;

}