// 


/*! anva cart.js — Final Version with Size Auto-Fix (200g / 600g / 1kg) */
(function(){
  'use strict';

  const STORAGE_KEY = 'anva_cart';

  // ---------- 🛍️ Product Catalog ----------
  const CATALOG = {
    harmony: {
      id: 'harmony',
      name: 'Harmony',
      img: findImg('harmony'),
      roasts: [
        { key: 'light', label: 'Light Roast' },
        { key: 'medium', label: 'Medium Roast' },
        { key: 'strong', label: 'Dark Roast' }
      ],
      prices: {
        light:   { 200: 159, 600: 477, 1000: 795 },
        medium:  { 200: 190, 600: 571, 1000: 940 },
        strong:  { 200: 224, 600: 672, 1000: 1120 }
      }
    },
    legacy: {
      id: 'legacy',
      name: '80-20 Legacy',
      img: findImg('legacy'),
      roasts: [
        { key: 'light', label: 'Light Roast' },
        { key: 'medium', label: 'Medium Roast' }
      ],
      prices: {
        light:   { 200: 168, 600: 538, 1000: 896 },
        medium:  { 200: 224, 600: 672, 1000: 1120 }
      }
    },
    bold: {
      id: 'bold',
      name: '60-40 Bold',
      img: findImg('bold'),
      roasts: [
        { key: 'light', label: 'Light Roast' },
        { key: 'medium', label: 'Medium Roast' },
        { key: 'strong', label: 'Dark Roast' }
      ],
      prices: {
        light:   { 200: 142, 600: 425, 1000: 710 },
        medium:  { 200: 178, 600: 535, 1000: 880 },
        strong:  { 200: 194, 600: 582, 1000: 970 }
      }
    },
    gentlemen: {
      id: 'gentlemen',
      name: "Gentlemen's Roast",
      img: findImg('gentlemen'),
      roasts: [
        { key: 'light', label: 'Blended/Arabica-Robusta' },
        { key: 'medium', label: 'Pure Arabica' }
      ],
      prices: {
        light:   { 200: 166, 600: 498, 1000: 825 },
        medium:  { 200: 415, 600: 1245, 1000: 2075 }
      }
    },
    signature: {
      id: 'signature',
      name: 'Signature Instant',
      img: findImg('signature'),
      roasts: [
        { key: 'medium', label: 'Original' }
      ],
      prices: {
        medium:  { 200: 260, 600: 780, 1000: 1300 }
      }
    },
    premium: {
      id: 'premium',
      name: 'Premium Coffee',
      img: findImg('premium'),
      roasts: [
        { key: 'medium', label: 'Premium Roast' }
      ],
      prices: {
        medium:  { 200: 254, 600: 762, 1000: 1270 }
      }
    }
  };

  // ---------- 🖼️ Helper ----------
  function findImg(seed){
    const card = document.querySelector(`.product-card[data-product-id="${seed}"] img`);
    if (card) return card.src;
    return `https://picsum.photos/seed/${seed}/1000/800`;
  }

  // ---------- 🛑 Storage ----------
  function readCart(){
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch(e){ console.error(e); return []; }
  }
  function writeCart(c){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
    updateCartUI();
  }

  // ---------- 🛒 Cart operations ----------
  function addToCart({id, name, size, roast, unitPrice, quantity, image}){
    const cart = readCart();
    const key = (a)=>`${a.id}-${a.size}-${a.roast}`;
    const idx = cart.findIndex(i => key(i)===key({id,size,roast}));
    if (idx>=0) cart[idx].quantity += quantity;
    else cart.push({ id, name, size, roast, unitPrice, quantity, image });
    writeCart(cart);
  }
  function removeFromCart(index){
    const cart = readCart();
    cart.splice(index,1);
    writeCart(cart);
  }
  function updateQuantity(index, delta){
    const cart = readCart();
    if (cart[index]){
      cart[index].quantity += delta;
      if (cart[index].quantity <= 0) cart.splice(index, 1);
      writeCart(cart);
    }
  }

  // ---------- 🧮 Pricing ----------
  function computeUnit(id, size, roast){
    return CATALOG[id]?.prices?.[roast]?.[size] ?? 0;
  }

  // ---------- 🧺 Cart UI ----------
  function updateCartUI(){
    const cart = readCart();
    const count = cart.reduce((s,i)=>s+Number(i.quantity||0),0);

    const badge = document.getElementById('cart-count-badge');
    if (badge) {
      if (count > 0) {
        badge.textContent = count;
        badge.classList.remove('d-none');
      } else {
        badge.classList.add('d-none');
      }
    }

    const list = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    if (list){
      list.innerHTML = '';
      if (!cart.length){
        list.innerHTML = `<li class="list-group-item text-center text-muted py-4">Your cart is empty.</li>`;
      }else{
        cart.forEach((item, idx)=>{
          const li = document.createElement('li');
          li.className = 'list-group-item d-flex justify-content-between align-items-center';
          li.innerHTML = `
            <div class="d-flex align-items-center">
              <img src="${escapeHtml(item.image)}" class="rounded me-3" style="width:60px;height:60px;object-fit:cover;" alt="${escapeHtml(item.name)}">
              <div>
                <div class="fw-semibold">${escapeHtml(item.name)}</div>
                <small class="text-muted">
                  ${escapeHtml(item.roast)} • ${escapeHtml(item.size)}g
                  <span class="ms-2">Qty:
                    <button class="btn btn-sm btn-light qty-minus" data-idx="${idx}">−</button>
                    ${item.quantity}
                    <button class="btn btn-sm btn-light qty-plus" data-idx="${idx}">+</button>
                  </span>
                </small>
              </div>
            </div>
            <div class="text-end">
              <div>₹${(item.unitPrice*item.quantity).toLocaleString('en-IN')}</div>
              <button class="btn btn-sm btn-outline-danger mt-1" data-rm="${idx}">Remove</button>
            </div>`;
          list.appendChild(li);
        });

        list.querySelectorAll('[data-rm]').forEach(btn=>{
          btn.addEventListener('click', e=> removeFromCart(Number(e.currentTarget.getAttribute('data-rm'))));
        });
        list.querySelectorAll('.qty-plus').forEach(btn=>{
          btn.addEventListener('click', e=> updateQuantity(Number(e.currentTarget.dataset.idx), 1));
        });
        list.querySelectorAll('.qty-minus').forEach(btn=>{
          btn.addEventListener('click', e=> updateQuantity(Number(e.currentTarget.dataset.idx), -1));
        });
      }
    }
    if (totalEl){
      const total = cart.reduce((s,i)=>s + i.unitPrice*i.quantity, 0);
      totalEl.textContent = total.toLocaleString('en-IN');
    }
  }

  function escapeHtml(s){
    return String(s||'').replace(/[&<>"']/g, m=>({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
    }[m]));
  }

  // ---------- 🪄 Auto Fix Product Page Size Dropdown ----------
  function fixProductSizeDropdown(){
    const pdSize = document.getElementById('pdSize');
    if (pdSize) {
      pdSize.innerHTML = `
        <option value="200">200 g</option>
        <option value="600">600 g</option>
        <option value="1000" selected>1 kg</option>
      `;
    }
  }

  // ---------- ⚡ Quick Buy ----------
  function openQuick(id, overrideImg){
    const p = CATALOG[id];
    if (!p) return alert('Product not found');
    const modalEl = document.getElementById('quickBuyModal');
    const modal = new bootstrap.Modal(modalEl);
    const imgEl = modalEl.querySelector('#qbImg');
    const nameEl = modalEl.querySelector('#qbName');
    const roastSel = modalEl.querySelector('#qbRoast');
    const sizeSel = modalEl.querySelector('#qbSize');
    const qtyEl = modalEl.querySelector('#qbQty');
    const unitEl = modalEl.querySelector('#qbUnitPrice');
    const totalEl = modalEl.querySelector('#qbTotal');

    imgEl.src = overrideImg || p.img;
    nameEl.textContent = p.name;
    qtyEl.value = 1;

    // Roast options
    roastSel.innerHTML = '';
    p.roasts.forEach(r=>{
      const opt = document.createElement('option');
      opt.value = r.key;
      opt.textContent = r.label;
      roastSel.appendChild(opt);
    });

    function refresh(){
      const roast = roastSel.value;
      const size = Number(sizeSel.value);
      const qty = Number(qtyEl.value||1);
      const unit = computeUnit(p.id,size,roast);
      unitEl.textContent = '₹'+unit.toLocaleString('en-IN');
      totalEl.textContent = '₹'+(unit*qty).toLocaleString('en-IN');
    }
    roastSel.onchange = sizeSel.onchange = qtyEl.oninput = refresh;
    refresh();

    modal.show();

    const addBtn = modalEl.querySelector('#qbAddToCart');
    const buyBtn = modalEl.querySelector('#qbBuyNow');
    addBtn.onclick = ()=>{
      const roast = roastSel.value;
      const size = Number(sizeSel.value);
      const qty = Number(qtyEl.value||1);
      const unit = computeUnit(p.id,size,roast);
      addToCart({ id:p.id, name:p.name, size, roast, unitPrice:unit, quantity:qty, image:(overrideImg || p.img) });
      modal.hide();
    };
    buyBtn.onclick = ()=>{
      const roast = roastSel.value;
      const size = Number(sizeSel.value);
      const qty = Number(qtyEl.value||1);
      const unit = computeUnit(p.id,size,roast);
      addToCart({ id:p.id, name:p.name, size, roast, unitPrice:unit, quantity:qty, image:(overrideImg || p.img) });
      modal.hide();
      setTimeout(()=>{ const m = new bootstrap.Modal(document.getElementById('cartModal')); m.show(); },150);
    };
  }

  // ---------- 🔌 Wiring ----------
  function wire(){
    // Quick Buy Buttons
    document.querySelectorAll('.quick-buy-btn').forEach(btn=>{
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', e=>{
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        const img = btn.getAttribute('data-img') || findImg(id);
        openQuick(id, img);
      });
    });

    // Product Page Add to Cart
    const addBtn = document.querySelector('.product-page .add-to-cart');
    if (addBtn){
      addBtn.addEventListener('click', e=>{
        e.preventDefault();
        const id = addBtn.getAttribute('data-id');
        const name = addBtn.getAttribute('data-name');
        const img = addBtn.getAttribute('data-img') || findImg(id);
        const roast = (document.getElementById('pdRoast')?.value)||'medium';
        const size = Number(document.getElementById('pdSize')?.value||1000);
        const qty = Number(document.getElementById('pdQty')?.value||1);
        const unit = computeUnit(id,size,roast);
        addToCart({ id, name, size, roast, unitPrice:unit, quantity:qty, image:img });
      });

      // Live price update
      const pdPrice = document.getElementById('pdPrice');
      function refreshPD(){
        const roast = (document.getElementById('pdRoast')?.value)||'medium';
        const size = Number(document.getElementById('pdSize')?.value||1000);
        const unit = computeUnit(document.querySelector('.product-page')?.dataset.productId, size, roast);
        if (pdPrice) pdPrice.textContent = '₹ '+unit.toLocaleString('en-IN');
      }
      ['pdRoast','pdSize'].forEach(id=>{
        const el = document.getElementById(id); if (el) el.onchange = refreshPD;
      });
      refreshPD();
    }

    const navBtn = document.getElementById('openCartBtn');
    if (navBtn){
      navBtn.addEventListener('click', ()=> updateCartUI());
    }

    updateCartUI();
  }

  // ---------- 🪝 Enhance Index Cards ----------
  function enhanceIndexCards(){
    document.querySelectorAll('.product-card').forEach(card=>{
      const id = card.getAttribute('data-product-id');
      const links = card.querySelectorAll('a.btn');
      links.forEach(a=>{
        if (a.textContent.toLowerCase().includes('more details')){
          a.href = `product-${id}.html`;
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    enhanceIndexCards();
    fixProductSizeDropdown();  // ✅ Ensures correct size values on every product page
    wire();
  });

})();
