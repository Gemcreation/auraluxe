// Products data
const PRODUCTS = [
  {id:'hp1', name:'Wireless Headphones', price:120, rating:4.8, reviews:320, image:'headphone.svg', colors:['#111','#ff6a00','#2953ff','#8c2f26']},
  {id:'eb1', name:'Noise‑Canceling Earbuds', price:95, rating:4.6, reviews:210, image:'earbuds.svg', colors:['#111','#ff6a00','#5f5f5f']},
  {id:'sp1', name:'Portable Speaker', price:70, rating:4.5, reviews:185, image:'speaker.svg', colors:['#ff6a00','#111']},
  {id:'wt1', name:'Smart Watch', price:55, rating:4.4, reviews:140, image:'watch.svg', colors:['#111','#ff6a00']},
  {id:'hp2', name:'Studio Headphones', price:160, rating:4.9, reviews:98, image:'headphone.svg', colors:['#111','#1e90ff']},
  {id:'eb2', name:'Sport Earbuds', price:60, rating:4.3, reviews:120, image:'earbuds.svg', colors:['#ff6a00','#111']},
];

// State
let cart = JSON.parse(localStorage.getItem('auraluxe_cart')||'[]');
let couponApplied = localStorage.getItem('auraluxe_coupon')||'';

// Helpers
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

function money(n){ return `$${n.toFixed(2)}`; }
function saveCart(){ localStorage.setItem('auraluxe_cart', JSON.stringify(cart)); }
function setCoupon(code){ couponApplied = code; localStorage.setItem('auraluxe_coupon', code); }

// Render product grid
function renderProducts(){
  const grid = $('#productGrid');
  grid.innerHTML = PRODUCTS.map(p => `
    <article class="product">
      <img src="assets/img/${p.image}" alt="${p.name} image" style="height:140px;object-fit:contain">
      <h3>${p.name}</h3>
      <div class="meta">★ ${p.rating} <span class="muted">(${p.reviews} reviews)</span></div>
      <p class="muted">Comfort fit • Great battery • USB‑C</p>
      <div class="buy">
        <span class="price">${money(p.price)}</span>
        <div>
          <button class="btn btn--mini" onclick="openModal('${p.id}')">Details</button>
          <button class="btn btn--mini" onclick="addToCart('${p.id}')">Add</button>
        </div>
      </div>
    </article>
  `).join('');
}

// Modal
function openModal(id){
  const p = PRODUCTS.find(x=>x.id===id);
  const b = $('#modalBody');
  const colorDots = p.colors.map((c,i)=>`<button class="pill ${i===0?'active':''}" style="--c:${c}" data-color="${c}" onclick="selectPill(this)" aria-label="Color" ><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${c}"></span></button>`).join('');
  b.innerHTML = `
    <div class="gallery"><img src="assets/img/${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:contain;background:#fff"></div>
    <div>
      <h3>${p.name}</h3>
      <div class="meta">★ ${p.rating} <span class="muted">(${p.reviews} reviews)</span></div>
      <p class="muted">Premium materials, precise tuning, and Bluetooth 5.3. Includes USB‑C cable and carrying case.</p>
      <div class="pills">${colorDots}</div>
      <div class="buy"><span class="price">${money(p.price)}</span><button class="btn" onclick="addToCart('${p.id}'); closeModal();">Add to Cart</button></div>
    </div>`;
  $('#productModal').classList.add('open');
  $('#productModal').setAttribute('aria-hidden','false');
}
function closeModal(){
  $('#productModal').classList.remove('open');
  $('#productModal').setAttribute('aria-hidden','true');
}
function selectPill(el){
  el.parentElement.querySelectorAll('.pill').forEach(p=>p.classList.remove('active'));
  el.classList.add('active');
}
$('#closeModal').addEventListener('click', closeModal);
$('#productModal').addEventListener('click', (e)=>{ if(e.target.id==='productModal') closeModal(); });

// Cart Drawer
function openCart(){ $('#cartDrawer').classList.add('open'); $('#cartDrawer').setAttribute('aria-hidden','false'); }
function closeCart(){ $('#cartDrawer').classList.remove('open'); $('#cartDrawer').setAttribute('aria-hidden','true'); }
$('#openCart').addEventListener('click', openCart);
$('#closeCart').addEventListener('click', closeCart);
$('#backdrop').addEventListener('click', closeCart);

// Cart ops
function addToCart(id){
  const p = PRODUCTS.find(x=>x.id===id);
  const inx = cart.findIndex(x=>x.id===id);
  if(inx>-1){ cart[inx].qty += 1; } else { cart.push({id, qty:1}); }
  saveCart(); renderCart(); toast(`${p.name} added to cart`);
}
function changeQty(id, d){
  const item = cart.find(x=>x.id===id);
  if(!item) return;
  item.qty += d;
  if(item.qty <= 0) cart = cart.filter(x=>x.id!==id);
  saveCart(); renderCart();
}
function removeItem(id){ cart = cart.filter(x=>x.id!==id); saveCart(); renderCart(); }

function renderCart(){
  const list = $('#cartItems');
  if(cart.length===0){ list.innerHTML = '<p class="muted">Your cart is empty.</p>'; }
  else {
    list.innerHTML = cart.map(ci => {
      const p = PRODUCTS.find(x=>x.id===ci.id);
      return `
        <div class="cart-row">
          <img src="assets/img/${p.image}" alt="" width="64" height="64" style="object-fit:contain">
          <div>
            <strong>${p.name}</strong>
            <div class="muted">Electronics</div>
            <div class="muted">${money(p.price)}</div>
          </div>
          <div class="qty">
            <button onclick="changeQty('${ci.id}',-1)">−</button>
            <span>${ci.qty}</span>
            <button onclick="changeQty('${ci.id}',1)">+</button>
            <button class="icon-btn" onclick="removeItem('${ci.id}')" title="Remove">🗑️</button>
          </div>
        </div>`;
    }).join('');
  }
  // totals
  const subtotal = cart.reduce((s,ci)=>{
    const p = PRODUCTS.find(x=>x.id===ci.id); return s + p.price*ci.qty;
  },0);
  let total = subtotal;
  if(couponApplied.toUpperCase()==='SAVE10'){ total = subtotal*0.9; }
  $('#subtotal').textContent = money(subtotal);
  $('#total').textContent = money(total);
  $('#cartCount').textContent = String(cart.reduce((s,ci)=>s+ci.qty,0));
}
renderProducts(); renderCart();

// Coupon
$('#applyCoupon').addEventListener('click', ()=>{
  const code = $('#coupon').value.trim();
  if(code.toUpperCase()==='SAVE10'){
    setCoupon('SAVE10');
    renderCart();
    toast('Coupon applied: 10% off');
  } else {
    toast('Invalid code. Try SAVE10');
  }
});

// Reveal on view
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target); }
  });
},{threshold:.14});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Mobile menu
const toggle = document.querySelector('.nav__toggle');
const menu = document.getElementById('menu');
if(toggle && menu){
  toggle.addEventListener('click', ()=>{
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    menu.classList.toggle('show');
  });
}

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Toast
function toast(msg){
  const t=document.createElement('div');
  t.textContent=msg;
  Object.assign(t.style,{
    position:'fixed',bottom:'18px',left:'50%',transform:'translateX(-50%)',
    background:'#1d1d1f',color:'#fff',padding:'10px 14px',borderRadius:'12px',zIndex:999,
    boxShadow:'0 14px 28px rgba(0,0,0,.18)'
  });
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),1800);
}
