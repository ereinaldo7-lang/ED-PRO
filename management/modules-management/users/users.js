const MODULES = [

"dashboard",
"business",
"stores",
"stock",
"sales",
"settings",
"taxes",
"hr",
"tasks",
"calendar",
"orders",
"warehouse",
"training",
"org",
"ai",
"finance",
"accounting",
"attendance",
"cash",
"categories",
"clients",
"colaboradores",
"invoice",
"kits",
"payroll",
"performance",
"products",
"reports",
"sale-details",
"storefront-builder"

];

export async function init(){

const role =
localStorage.getItem("userRole");

if(role !== "Administrador"){

document.getElementById("app").innerHTML = `
<div class="card error">
<h3>Acesso Negado</h3>
<p>Apenas administradores.</p>
</div>
`;

return;

}

renderUsers();

}

function renderUsers(){

const container =
document.getElementById("usersList");

const accounts =
JSON.parse(
localStorage.getItem("accounts")
) || [];

container.innerHTML = "";

accounts.forEach((account,index)=>{

if(!account.permissions){

account.permissions = [];

}

const card =
document.createElement("div");

card.className = "user-card";

card.innerHTML = `

<h3>
${account.user}
(${account.cargo})
</h3>

<div class="permissions">

${MODULES.map(module=>`

<label class="permission-item">

<input
type="checkbox"
data-user="${index}"
value="${module}"
${account.permissions.includes(module)
? "checked"
: ""}

>

${module}

</label>

`).join("")}

</div>

<button
class="save-btn"
onclick="savePermissions(${index})"
>

Guardar Permissões

</button>

`;

container.appendChild(card);

});

}

window.savePermissions = function(index){

const accounts =
JSON.parse(
localStorage.getItem("accounts")
) || [];

const permissions =
[

...document.querySelectorAll(
`input[data-user="${index}"]:checked`
)

].map(cb=>cb.value);

accounts[index].permissions =
permissions;

localStorage.setItem(
"accounts",
JSON.stringify(accounts)
);

alert(
"Permissões guardadas."
);

};