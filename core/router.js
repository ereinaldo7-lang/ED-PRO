// core/router.js

import { initGlobalSearch } from "./search.js";

let app;
let currentModule = null;
const routeHistory = [];

document.addEventListener("DOMContentLoaded",()=>{

app=document.getElementById("app");

initNavigation();

initRouter();

initGlobalSearch();

});

/**
 * Detecta automaticamente o app actual
 */

const APP_NAME = location.pathname.split("/")[1];

const BASE_PATH = `/${APP_NAME}/modules-${APP_NAME}`;


/**
 * Carrega módulo
 */

async function loadModule(moduleName){

routeHistory.push(moduleName);

const role =
localStorage.getItem("userRole");

if(role !== "Administrador"){

const currentUser =
localStorage.getItem("lastUser");

const accounts =
JSON.parse(
localStorage.getItem("accounts")
) || [];

const account =
accounts.find(
a => a.user === currentUser
);

const permissions =
account?.permissions || [];

document
.querySelectorAll("[data-route]")
.forEach(btn => {

const route =
btn.dataset.route;

if(
!permissions.includes(route)
){

btn.style.display = "none";

}

});

}

try{

// destroy módulo anterior (arquitetura SPA correcta)

if(currentModule?.destroy){

await currentModule.destroy();

}

// HTML

const response = await fetch(
`${BASE_PATH}/${moduleName}/${moduleName}.html`
);

if(!response.ok){

throw new Error(
`Módulo '${moduleName}' não encontrado em ${BASE_PATH}`
);

}

const html = await response.text();

app.innerHTML = html;


// JS

const modulePath =
`${BASE_PATH}/${moduleName}/${moduleName}.js`;

const moduleScript =
await import(modulePath + `?t=${Date.now()}`);

currentModule = moduleScript;


// INIT

if(moduleScript.init){

await moduleScript.init();

}


// UI state

document.querySelectorAll(".main-module-btn")
.forEach(btn=>btn.classList.remove("active"));

const activeBtn =
document.querySelector(`[data-route="${moduleName}"]`);

if(activeBtn){

activeBtn.classList.add("active");

}

}
catch(error){

console.error("Router error:",error);

app.innerHTML=`

<div class="card error">

<h3>Erro ao carregar módulo</h3>

<p>${error.message}</p>

</div>

`;

}

}


/**
 * Navigation
 */

function initNavigation(){

document.addEventListener("click",(e)=>{

const btn=e.target.closest("[data-route]");

if(!btn) return;

const route=btn.dataset.route;

if(route){

location.hash=route;

}

});

}


/**
 * Router init
 */

function initRouter(){

const initialRoute=
location.hash.replace("#","").split("?")[0]
|| "pro-apresentacoes";   // muda default aqui

loadModule(initialRoute);

}


window.addEventListener("hashchange",()=>{

const route=
location.hash.replace("#","").split("?")[0];

if(route){

loadModule(route);

}

});


/**
 * Back navigation
 */

function goBack(){

if(routeHistory.length<=1) return;

routeHistory.pop();

const previous=routeHistory.pop();

if(previous){

loadModule(previous);

}

}

export { loadModule, goBack };

