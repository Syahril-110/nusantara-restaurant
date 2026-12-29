// GANTI dengan nomor WhatsApp restoran (format 62..., tanpa + atau spasi)
const WA_NUMBER = "6280000000000";

// id, nama, kategori, harga, foto, deskripsi
const MENU = [
  ["mango","Mango Cloud","minuman",32000,"mango","Mangga blender, krim lembut, potongan mangga."],
  ["straw","Strawberry Cream","minuman",32000,"strawberry","Stroberi segar dengan krim dan saus buah."],
  ["blue","Blueberry Bliss","minuman",35000,"blueberry","Shake blueberry dengan topping krim."],
  ["matcha","Matcha Yogurt","minuman",34000,"matcha","Matcha pekat berpadu yogurt creamy."],
  ["choco","Coklat Kacang","minuman",36000,"choco","Milkshake coklat, karamel, dan kacang."],
  ["kopi","Es Kopi Karamel","minuman",28000,"kopi","Kopi susu dingin dengan karamel."],
  ["teh","Es Teh Lemon","minuman",18000,"teh","Teh dingin, lemon, dan daun mint."],
  ["penne","Penne Creamy Tomat","pasta",48000,"penne","Penne dengan saus tomat krim dan basil."],
  ["fusilli","Fusilli Bakso Sapi","pasta",52000,"fusilli","Fusilli, bola daging, dan wortel."],
  ["steak","Steak Sirloin","utama",135000,"steak","Sirloin panggang, kentang, arugula, saus mustard."],
  ["wings","Sayap Ayam Madu","utama",55000,"wings","Sayap ayam berbumbu manis gurih dengan jeruk nipis."],
  ["platter","Nusantara Platter","camilan",89000,"platter","Ayam crispy, kentang, dan sambal. Untuk berbagi."],
  ["waffle","Waffle Buah","camilan",42000,"waffle","Waffle renyah dengan buah beri dan jeruk."]
].map(([id,name,cat,price,img,desc]) => ({id,name,cat,price,img,desc}));

const $ = s => document.querySelector(s);
const rp = n => "Rp " + n.toLocaleString("id-ID");
const find = id => MENU.find(m => m.id === id);
const sendWA = text => window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");

/* Slider hero */
const SLIDES = [
  {id:"mango", cut:"mango", tags:["Mangga segar","Krim lembut","Disajikan dingin"]},
  {id:"blue", cut:"blueberry", tags:["Buah blueberry","Tekstur creamy","Disajikan dingin"]},
  {id:"choco", cut:"choco", tags:["Coklat & karamel","Taburan kacang","Disajikan dingin"]}
];
let slide = 0;
function showSlide(i){
  slide = (i + SLIDES.length) % SLIDES.length;
  const s = SLIDES[slide], m = find(s.id);
  $("#heroImg").classList.add("out");
  setTimeout(() => {
    $("#heroImg").src = `img/${s.cut}-cut.webp`;
    $("#heroImg").alt = m.name;
    $("#heroImg").classList.remove("out");
  }, 220);
  $("#heroName").textContent = m.name;
  $("#heroList").innerHTML = s.tags.map(t => `<li>${t}</li>`).join("");
  $("#heroPrice").textContent = rp(m.price);
  $("#slideNo").textContent = "0" + (slide + 1);
}
$("#prev").onclick = () => showSlide(slide - 1);
$("#next").onclick = () => showSlide(slide + 1);
$("#heroAdd").onclick = () => add(SLIDES[slide].id);

/* Favorit */
$("#favGrid").innerHTML = [["straw","strawberry"],["kopi","kopi"],["teh","teh"]].map(([id,cut]) => {
  const m = find(id);
  return `<article class="fav-card"><img src="img/${cut}-cut.webp" alt="${m.name}">
    <h3>${m.name}</h3><p>${m.desc}</p>
    <div class="buy"><strong>${rp(m.price)}</strong><button class="btn light" data-add="${id}">+ Keranjang</button></div></article>`;
}).join("");

/* Daftar menu + filter */
function renderMenu(filter){
  $("#menuGrid").innerHTML = MENU.filter(m => filter === "semua" || m.cat === filter).map(m =>
    `<article class="card"><img src="img/${m.img}.jpg" alt="${m.name}" loading="lazy">
     <div><h3>${m.name}</h3><p>${m.desc}</p>
     <div class="buy"><strong>${rp(m.price)}</strong><button class="btn" data-add="${m.id}" aria-label="Tambah ${m.name}">+ Tambah</button></div></div></article>`
  ).join("");
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.f === filter));
}
$("#tabs").onclick = e => e.target.dataset.f && renderMenu(e.target.dataset.f);
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
  renderMenu(b.dataset.go);
  $("#menu").scrollIntoView();
});

/* Keranjang (tersimpan di LocalStorage) */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("nusantara-cart")) || {}; } catch {}
const items = () => Object.entries(cart).filter(([id,q]) => find(id) && q > 0);
const total = () => items().reduce((t,[id,q]) => t + find(id).price * q, 0);

function renderCart(){
  $("#count").textContent = items().reduce((t,[,q]) => t + q, 0);
  $("#cartList").innerHTML = items().map(([id,q]) =>
    `<li><span>${find(id).name}<br><b>${rp(find(id).price * q)}</b></span>
     <span class="qty"><button data-dec="${id}" aria-label="Kurangi">−</button>${q}<button data-add="${id}" aria-label="Tambah">+</button></span></li>`
  ).join("") || "<li>Keranjang masih kosong.</li>";
  $("#total").textContent = rp(total());
  $("#checkout").disabled = !items().length;
  try { localStorage.setItem("nusantara-cart", JSON.stringify(cart)); } catch {}
}
function add(id, n = 1){
  cart[id] = (cart[id] || 0) + n;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}
document.addEventListener("click", e => {
  const {add: a, dec} = e.target.dataset;
  if (a) add(a);
  if (dec) add(dec, -1);
});

function toggleCart(open){
  document.body.classList.toggle("open", open);
  $("#drawer").inert = !open;
}
$("#openCart").onclick = () => toggleCart(true);
$("#closeCart").onclick = $("#overlay").onclick = () => toggleCart(false);
document.addEventListener("keydown", e => e.key === "Escape" && toggleCart(false));
$("#checkout").onclick = () => sendWA(
  "Halo Nusantara Restorant, saya ingin memesan:\n" +
  items().map(([id,q]) => `- ${find(id).name} x${q} = ${rp(find(id).price * q)}`).join("\n") +
  `\nTotal: ${rp(total())}`
);

/* Reservasi & menu mobile */
$("#reserve").onsubmit = e => {
  e.preventDefault();
  sendWA(`Halo, saya ${$("#rName").value} ingin reservasi meja untuk ${$("#rPax").value} orang pada ${$("#rDate").value.replace("T"," jam ")}.`);
};
$("#burger").onclick = () => $("#burger").setAttribute("aria-expanded", $("#links").classList.toggle("show"));
$("#links").onclick = () => $("#links").classList.remove("show");

showSlide(0);
renderMenu("semua");
renderCart();
