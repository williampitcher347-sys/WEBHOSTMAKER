import { initializeApp } from "https://www.gstatic.com/firebasejs/10.6.1/firebase-app.js";
import { getDatabase, ref, push, set, onValue, remove } from "https://www.gstatic.com/firebasejs/10.6.1/firebase-database.js";

// ---------- FIREBASE CONFIG ----------
const firebaseConfig = {
  apiKey: "AIzaSyBVP4_gaa4IXX3fgynE4jJwNYef-SdAVPg",
  authDomain: "server-setup-d4aa9.firebaseapp.com",
  databaseURL: "https://server-setup-d4aa9-default-rtdb.firebaseio.com",
  projectId: "server-setup-d4aa9",
  storageBucket: "server-setup-d4aa9.firebasestorage.app",
  messagingSenderId: "146401397323",
  appId: "1:146401397323:web:ae46e45d7a47b89ecb5bce",
};
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ---------- TABS ----------
const dashboardTabBtn = document.getElementById("dashboardTabBtn");
const studioTabBtn = document.getElementById("studioTabBtn");
const dashboardTab = document.getElementById("dashboardTab");
const studioTab = document.getElementById("studioTab");

dashboardTabBtn.onclick = ()=>{
  dashboardTab.classList.add("active");
  studioTab.classList.remove("active");
  dashboardTabBtn.classList.add("active");
  studioTabBtn.classList.remove("active");
};
studioTabBtn.onclick = ()=>{
  studioTab.classList.add("active");
  dashboardTab.classList.remove("active");
  studioTabBtn.classList.add("active");
  dashboardTabBtn.classList.remove("active");
};

// ---------- DASHBOARD ----------
const addSiteBtn = document.getElementById("addSiteBtn");
const fileInput = document.getElementById("fileInput");
const sitesContainer = document.getElementById("sitesContainer");

addSiteBtn.onclick = ()=> fileInput.click();

fileInput.addEventListener("change", async e=>{
  const file = e.target.files[0];
  if(!file) return;
  const text = await file.text();
  const siteName = prompt("Enter site name:");
  if(!siteName) return;
  const siteRef = push(ref(db,"sites"));
  await set(siteRef, { name: siteName, html: text, createdAt: Date.now() });
  fileInput.value="";
});

// Show sites
onValue(ref(db,"sites"), snapshot=>{
  sitesContainer.innerHTML="";
  const sites = snapshot.val();
  if(!sites) return;
  Object.keys(sites).forEach(siteId=>{
    const site = sites[siteId];
    const card = document.createElement("div");
    card.className="site-card";
    card.innerHTML = `<span>${site.name}</span>
      <div>
        <button class="previewBtn">Preview</button>
        <button class="deleteBtn">Delete</button>
      </div>`;
    const previewBtn = card.querySelector(".previewBtn");
    const deleteBtn = card.querySelector(".deleteBtn");
    previewBtn.onclick = ()=>{
      const iframe = document.createElement("iframe");
      iframe.style.width="100%";
      iframe.style.height="300px";
      iframe.srcdoc = site.html;
      card.appendChild(iframe);
    };
    deleteBtn.onclick = async ()=>{
      if(confirm(`Delete "${site.name}"?`)){
        await remove(ref(db,`sites/${siteId}`));
      }
    };
    sitesContainer.appendChild(card);
  });
});

// ---------- STUDIO ----------
const canvas = document.getElementById("canvas");
const addElementSelect = document.getElementById("addElementSelect");
const elementText = document.getElementById("elementText");
const elementColor = document.getElementById("elementColor");
const elementX = document.getElementById("elementX");
const elementY = document.getElementById("elementY");
const elementWidth = document.getElementById("elementWidth");
const elementHeight = document.getElementById("elementHeight");
const updateElementBtn = document.getElementById("updateElementBtn");
const deleteElementBtn = document.getElementById("deleteElementBtn");
const imageUploadInput = document.getElementById("imageUploadInput");

let selectedElement = null;

// Drag & Drop
function makeDraggable(el){
  let offsetX, offsetY;
  el.onmousedown = e=>{
    selectedElement = el;
    offsetX = e.offsetX;
    offsetY = e.offsetY;
  };
  document.onmousemove = e=>{
    if(selectedElement){
      selectedElement.style.left = (e.pageX-canvas.offsetLeft-offsetX)+"px";
      selectedElement.style.top = (e.pageY-canvas.offsetTop-offsetY)+"px";
    }
  };
  document.onmouseup = ()=> selectedElement=null;
}

// Add elements
addElementSelect.onchange = ()=>{
  const type = addElementSelect.value;
  if(!type) return;
  const el = document.createElement("div");
  el.className="element"; el.dataset.type=type;
  el.style.left="10px"; el.style.top="10px"; el.style.width="100px"; el.style.height="30px"; el.style.color="#00f0ff";
  if(type==="text") el.innerText="Text";
  if(type==="button"){ el.innerText="Button"; el.style.border="1px solid #00f0ff"; }
  if(type==="div"){ el.style.background="#222"; }
  if(type==="image"){
    el.innerHTML="<img src='' style='width:100%;height:100%;'>";
    el.ondblclick = ()=> imageUploadInput.click();
    imageUploadInput.onchange = e=>{
      const file = e.target.files[0]; if(!file) return;
      const reader = new FileReader();
      reader.onload = ()=> el.querySelector("img").src = reader.result;
      reader.readAsDataURL(file);
    };
  }
  canvas.appendChild(el);
  makeDraggable(el);
  el.onclick = ()=> { selectedElement=el; loadProperties(el); };
  addElementSelect.value="";
};

// Load / update properties
function loadProperties(el){
  if(!el) return;
  elementText.value = el.querySelector("img")?.src || el.innerText || "";
  elementColor.value = el.style.color || "#00f0ff";
  elementX.value = parseInt(el.style.left);
  elementY.value = parseInt(el.style.top);
  elementWidth.value = parseInt(el.style.width);
  elementHeight.value = parseInt(el.style.height);
}
updateElementBtn.onclick = ()=>{
  if(!selectedElement) return;
  if(selectedElement.querySelector("img")) selectedElement.querySelector("img").src = elementText.value;
  else selectedElement.innerText = elementText.value;
  selectedElement.style.color = elementColor.value;
  selectedElement.style.left = elementX.value+"px";
  selectedElement.style.top = elementY.value+"px";
  selectedElement.style.width = elementWidth.value+"px";
  selectedElement.style.height = elementHeight.value+"px";
};
deleteElementBtn.onclick = ()=> { if(selectedElement) selectedElement.remove(); selectedElement=null; };

// Generate HTML from Studio
function generateHTML(){
  const elements = canvas.querySelectorAll(".element");
  let html = "<html><body>";
  elements.forEach(el=>{
    if(el.querySelector("img")) html += `<img src="${el.querySelector("img").src}" style="position:absolute; left:${el.style.left}; top:${el.style.top}; width:${el.style.width}; height:${el.style.height}">`;
    else html += `<div style="position:absolute; left:${el.style.left}; top:${el.style.top}; width:${el.style.width}; height:${el.style.height}; color:${el.style.color}; border:${el.style.border||"none"}; background:${el.style.background||"none"}">${el.innerText}</div>`;
  });
  html += "</body></html>";
  return html;
}

// Download site
document.getElementById("downloadSiteBtn").onclick = ()=>{
  const zip = new JSZip();
  zip.file("index.html", generateHTML());
  zip.generateAsync({type:"blob"}).then(content=>{
    const a = document.createElement("a");
    a.href = URL.createObjectURL(content);
    a.download = "website.zip";
    a.click();
  });
};

// Upload site to Realtime DB
document.getElementById("uploadSiteBtn").onclick = async ()=>{
  const siteName = prompt("Enter site name:");
  if(!siteName) return;
  const siteRef = push(ref(db,"sites"));
  await set(siteRef, { name: siteName, html: generateHTML(), createdAt: Date.now() });
  alert("Site uploaded!");
};
