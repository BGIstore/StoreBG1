const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cats=["الكل",...new Set(products.map(p=>p.category))];let cat="الكل",cart=[];
try{cart=JSON.parse(localStorage.getItem("store-cart")||"[]")}catch{}
const money=n=>n+" دج";
function render(){
$("categories").innerHTML=cats.map((c,i)=>`<button data-cat="${i}" class="${cat===c?"active":""}">${esc(c)}</button>`).join("");
let list=products.map((p,i)=>({...p,i})).filter(p=>(cat==="الكل"||p.category===cat)&&(`${p.name} ${p.brand}`).toLowerCase().includes($("search").value.toLowerCase()));
if($("sort").value!=="default")list.sort((a,b)=>($("sort").value==="asc"?1:-1)*(a.price-b.price));
$("grid").innerHTML=list.map(p=>`<article class="product"><img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}"><div class="info"><small>${esc(p.brand)} · ${esc(p.category)}</small><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><div class="price">${money(p.price)} ${p.compareAtPrice?`<del>${money(p.compareAtPrice)}</del>`:""}</div><button data-detail="${p.i}">عرض المنتج</button></div></article>`).join("")||"<p>لا توجد منتجات مطابقة.</p>";
}
function save(){localStorage.setItem("store-cart",JSON.stringify(cart));$("count").textContent=cart.reduce((s,l)=>s+l.qty,0)}
function detail(i){const p=products[i];$("detail").innerHTML=`<button class="close" data-close="detail">✕</button><img class="detail-img" src="${esc(p.image)}"><h2>${esc(p.name)}</h2><p>${esc(p.details||p.description)}</p><div class="price">${money(p.price)}</div>${(p.specs||[]).map(s=>`<div class="line">${esc(s.label)} <span>${esc(s.value)}</span></div>`).join("")}${(p.options||[]).map((o,j)=>`<p><label>${esc(o.name)} <select id="opt${j}">${o.values.map(v=>`<option>${esc(v)}</option>`).join("")}</select></label></p>`).join("")}<button id="add" ${p.stock<=0?"disabled":""}>إضافة إلى السلة</button>`;
$("detail").showModal();$("add").onclick=()=>{let opts=(p.options||[]).map((o,j)=>$("opt"+j).value).join(" / ");let l=cart.find(l=>l.i===i&&l.opts===opts);if(l)l.qty++;else cart.push({i,opts,qty:1});save();$("detail").close();showCart()}}
function showCart(){const total=cart.reduce((s,l)=>s+products[l.i].price*l.qty,0);
$("cart").innerHTML=`<button class="close" data-close="cart">✕</button><h2>سلة التسوق</h2>${cart.map((l,j)=>`<div class="line"><div>${esc(products[l.i].name)}<br><small>${esc(l.opts)}</small></div><div><button data-qty="${j}" data-d="-1">−</button> ${l.qty} <button data-qty="${j}" data-d="1">+</button></div></div>`).join("")||"<p>السلة فارغة.</p>"}<h3>المجموع: ${money(total)}</h3><p>السلة محفوظة على هذا الجهاز. إرسال الطلب يحتاج إلى ربط المتجر بخدمة طلبات.</p>`;
if(!$("cart").open)$("cart").showModal()}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.cat!==undefined){cat=cats[+b.dataset.cat];render()}if(b.dataset.detail!==undefined)detail(+b.dataset.detail);if(b.dataset.close)$(b.dataset.close).close();if(b.dataset.qty!==undefined){const j=+b.dataset.qty;cart[j].qty+=+b.dataset.d;if(cart[j].qty<=0)cart.splice(j,1);save();showCart()}});
$("cartBtn").onclick=showCart;$("search").oninput=render;$("sort").onchange=render;$("heroImg").src=products[0].image;render();save();