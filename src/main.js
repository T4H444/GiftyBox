/* ============================================================================
   GIFTYBOX — logique de la page (vanilla JS)
   ========================================================================== */

import './style.css';
import {
  SHOP,
  PRODUCTS,
  PACKS,
  CATEGORIES,
  PACK_KITTY_ID,
  PACK_ADDON_CATEGORIES,
  getProduct,
  productImages,
  composePackPrice,
} from './data.js';
import { makeT } from './i18n.js';
import { artSVG } from './art.js';
import * as cart from './cart.js';
import { initHero3D } from './hero3d.js';
import { cityList, deliveryFee, hasNormalItem, getCity } from './delivery.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const LANG_KEY = 'giftybox-lang';

const state = { lang: 'fr', filter: 'all', pick: null, order: null, city: '' };
let t = makeT('fr');
let lastFocus = null;
let toastTimer = 0;

/* ============================================================ HISTORIQUE
   Chaque panneau ouvert (fiche produit, panier) ajoute une entrée dans
   l'historique du téléphone. Le bouton « retour » ferme alors seulement
   le panneau ouvert, au lieu de quitter le site. */
const overlayStack = [];
let ignoreBack = 0;

function pushOverlay(kind) {
  overlayStack.push(kind);
  history.pushState({ gbOverlay: kind }, '', location.href);
}

/* Retire l'entrée d'historique du panneau fermé par ✕, Échap ou le clic
   sur le fond. Le popstate provoqué par ce retour est ignoré. */
function dropOverlay(kind) {
  const i = overlayStack.lastIndexOf(kind);
  if (i === -1) return;
  const wasTop = i === overlayStack.length - 1;
  overlayStack.splice(i, 1);
  if (wasTop) {
    ignoreBack += 1;
    history.back();
  }
}

const esc = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const formatPrice = (n) => `${new Intl.NumberFormat('fr-FR').format(Math.round(n))} DH`;
const motionOK = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================ LANGUE */
function readLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    /* ignore */
  }
  return 'fr';
}

function applyLang(lang) {
  state.lang = lang;
  t = makeT(lang);
  document.documentElement.lang = lang;

  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }

  $$('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  $$('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
  $$('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });

  $$('.lang__btn').forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.title = t('meta.title');
  const desc = $('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('meta.desc'));

  renderProducts();
  renderPacks();
  renderBuilder();
  renderCart();
  renderTicket();
  updateFooterLinks();
  if (pv.id) renderProductView();
  if (state.order) renderOrderResult();
}

/* ============================================================ PRODUITS */
const categoryLabel = (id) => {
  const cat = CATEGORIES.find((c) => c.id === id);
  return cat ? cat[state.lang] : id;
};

function cardHTML(p, index) {
  const tag = p.tag
    ? `<span class="card__tag ${p.tag === 'best' ? 'card__tag--best' : ''}">${t(`tag.${p.tag}`)}</span>`
    : '';
  const photos = productImages(p);
  const media = photos.length
    ? `<img class="card__photo" src="${esc(photos[0])}" alt="${esc(p.name[state.lang])}" loading="lazy" />`
    : artSVG(p.art);
  const old = p.oldPrice ? `<span class="card__old">${formatPrice(p.oldPrice)}</span>` : '';
  const stockBadge = p.stock ? `<span class="card__stock" data-stock="${esc(p.id)}"></span>` : '';

  return `<article class="card" data-open="${esc(p.id)}" role="button" tabindex="0"
    aria-label="${esc(t('product.view'))} — ${esc(p.name[state.lang])}"
    style="animation-delay:${Math.min(index * 26, 220)}ms">
    <div class="card__art">${tag}${stockBadge}${media}</div>
    <div class="card__body">
      <span class="card__cat">${esc(categoryLabel(p.category))}</span>
      <h3 class="card__name">${esc(p.name[state.lang])}</h3>
      <p class="card__desc">${esc(p.desc[state.lang])} · ${esc(p.sizes)}</p>
      <p class="card__ship${p.category === 'packs' ? ' card__ship--free' : ''}">${t(
        p.category === 'packs' ? 'product.freeDelivery' : 'product.delivery'
      )}</p>
      <div class="card__foot">
        <div class="card__price-wrap">
          <span class="card__price">${formatPrice(p.price)}</span>${old}
        </div>
        <button class="card__add" type="button" data-add="${esc(p.id)}"
          aria-label="${esc(t('product.add'))} — ${esc(p.name[state.lang])}">
          <span aria-hidden="true">+</span><span class="add-label">${t('product.add')}</span>
        </button>
      </div>
    </div>
  </article>`;
}

function renderProducts() {
  const grid = $('#product-grid');
  const items =
    state.filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === state.filter);

  if (!items.length) {
    grid.innerHTML = `<p class="grid-empty">${t('product.empty')}</p>`;
    return;
  }
  grid.innerHTML = items.map(cardHTML).join('');
  updateStockBadges();

  $$('.chip', $('#filters')).forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.dataset.filter === state.filter));
  });
}

/* Badge « Plus que N en stock » + bouton bloqué quand il n'en reste plus. */
function updateStockBadges() {
  $$('[data-stock]').forEach((el) => {
    const p = getProduct(el.dataset.stock);
    if (!p) return;
    const left = cart.stockLeft(p.id);
    if (left === null) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.textContent = left > 0 ? t('product.stock', { n: left }) : t('product.soldOut');
    el.classList.toggle('card__stock--out', left === 0);
    const btn = el.closest('.card')?.querySelector('[data-add]');
    if (btn) btn.disabled = left === 0;
  });
}

/* ============================================================ FICHE PRODUIT
   La fiche s'ouvre quand on clique sur une carte. Elle montre la grande photo,
   les vignettes des autres photos, le prix, le stock et le choix de quantité.
   Le panier reste dans src/cart.js : ici on ne fait qu'appeler ses fonctions. */
const pv = { id: null, index: 0, qty: 1 };

function renderProductView() {
  const p = getProduct(pv.id);
  if (!p) return;
  const photos = productImages(p);
  const total = photos.length;
  pv.index = Math.min(pv.index, Math.max(0, total - 1));

  $('#pv-cat').textContent = categoryLabel(p.category);
  $('#pv-title').textContent = p.name[state.lang];
  $('#pv-desc').textContent = `${p.desc[state.lang]} · ${p.sizes}`;
  $('#pv-price').textContent = formatPrice(p.price);

  // Livraison : gratuite pour un pack, tarif de la ville pour un article normal.
  const perk = $('#pv-perk-delivery');
  if (perk) perk.textContent = t(p.category === 'packs' ? 'product.freeDelivery' : 'product.delivery');

  const old = $('#pv-old');
  old.hidden = !p.oldPrice;
  if (p.oldPrice) old.textContent = formatPrice(p.oldPrice);

  $('#pv-stage').innerHTML = total
    ? `<img class="pv__photo" src="${esc(photos[pv.index])}" alt="${esc(
        p.name[state.lang]
      )} — ${pv.index + 1}/${total}" />`
    : artSVG(p.art);

  const thumbs = $('#pv-thumbs');
  thumbs.hidden = total < 2;
  thumbs.innerHTML =
    total < 2
      ? ''
      : photos
          .map(
            (src, i) => `<button class="pv__thumb${i === pv.index ? ' is-active' : ''}" type="button"
              data-photo="${i}" aria-pressed="${i === pv.index}"
              aria-label="${esc(t('product.photo', { n: i + 1, total }))}">
              <img src="${esc(src)}" alt="" loading="lazy" />
            </button>`
          )
          .join('');

  const count = $('#pv-count');
  count.hidden = total < 2;
  count.textContent = total ? `${pv.index + 1} / ${total}` : '';

  syncProductView();
}

/* Met à jour le stock, la quantité et le bouton, sans refaire la galerie. */
function syncProductView() {
  const p = getProduct(pv.id);
  if (!p) return;
  const left = cart.stockLeft(p.id);
  const badge = $('#pv-stock');
  badge.hidden = left === null;
  if (left !== null) {
    badge.textContent = left > 0 ? t('product.stock', { n: left }) : t('product.soldOut');
    badge.classList.toggle('pv__stock--out', left === 0);
  }

  const max = left === null ? 99 : Math.max(0, left);
  pv.qty = Math.min(Math.max(1, pv.qty), Math.max(1, max));
  $('#pv-qty').textContent = String(pv.qty);
  $('#pv-minus').disabled = pv.qty <= 1;
  $('#pv-plus').disabled = pv.qty >= max;
  $('#pv-add').disabled = max === 0;

  const hint = $('#pv-hint');
  if (max === 0) hint.textContent = t('product.soldOut');
  else if (left !== null && pv.qty >= max) hint.textContent = t('stock.last', { n: max });
  else hint.textContent = '';
}

function openProduct(id) {
  const p = getProduct(id);
  if (!p || pv.id) return;
  pv.id = id;
  pushOverlay('product');
  pv.index = 0;
  pv.qty = 1;
  lastFocus = document.activeElement;
  renderProductView();

  const panel = $('#product-view');
  const overlay = $('#pv-overlay');
  overlay.hidden = false;
  panel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  requestAnimationFrame(() => {
    overlay.classList.add('is-open');
    panel.classList.add('is-open');
  });
  setTimeout(() => $('#pv-close').focus({ preventScroll: true }), 60);
}

function closeProduct() {
  const panel = $('#product-view');
  const overlay = $('#pv-overlay');
  if (!panel.classList.contains('is-open')) return;
  dropOverlay('product');
  panel.classList.remove('is-open');
  overlay.classList.remove('is-open');
  panel.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  pv.id = null;
  setTimeout(() => {
    if (!panel.classList.contains('is-open')) overlay.hidden = true;
  }, 300);
  if (lastFocus && typeof lastFocus.focus === 'function') {
    lastFocus.focus({ preventScroll: true });
  }
}

/* ============================================================ PACKS */
function renderPacks() {
  const wrap = $('#pack-grid');
  wrap.innerHTML = PACKS.map((p) => {
    const save = p.oldPrice ? p.oldPrice - p.price : 0;
    // Photo du pack si elle existe, sinon l'illustration dessinée.
    const photos = productImages(p);
    const media = photos.length
      ? `<img class="pack-card__photo" src="${esc(photos[0])}" alt="${esc(p.name[state.lang])}" loading="lazy" />`
      : artSVG(p.art);
    const included = (p.includes || []).map((id) => getProduct(id)).filter(Boolean);
    const kittyItems = included.filter((item) => item.category === 'kitty');
    const otherItems = included.filter((item) => item.category !== 'kitty');
    const list = [
      ...kittyItems.map(
        (item) =>
          `<li class="pack-card__kitty">${t('pack.kittyIncluded')} · ${esc(
            item.name[state.lang]
          )}</li>`
      ),
      ...otherItems.map((item) => `<li>${esc(item.name[state.lang])}</li>`),
    ].join('');
    const tag = p.tag
      ? `<span class="card__tag ${p.tag === 'best' ? 'card__tag--best' : ''}">${t(`tag.${p.tag}`)}</span>`
      : '';

    return `<article class="pack-card">
      <div class="pack-card__art">
        ${tag}
        ${media}
        ${save ? `<span class="pack-card__save">−${formatPrice(save)}</span>` : ''}
      </div>
      <div class="pack-card__body">
        <h3>${esc(p.name[state.lang])}</h3>
        <p class="pack-card__desc">${esc(p.desc[state.lang])}</p>
        <p class="pack-card__ship">${t('pack.freeDelivery')}</p>
        <p class="pack-card__inc-title">${t('pack.contains')}</p>
        <ul class="pack-card__list">${list}</ul>
        <div class="pack-card__foot">
          <div class="pack-card__prices">
            <span class="pack-card__price">${formatPrice(p.price)}</span>
            ${p.oldPrice ? `<span class="pack-card__old">${formatPrice(p.oldPrice)}</span>` : ''}
          </div>
          <button class="btn btn--pink pack-card__btn" type="button" data-add="${esc(p.id)}">
            <span aria-hidden="true">+</span>${t('product.add')}
          </button>
        </div>
      </div>
    </article>`;
  }).join('');
}
/* ============================================================ COMPOSEUR */
/* Hello Kitty est toujours incluse. Le client choisit UN seul 2e article. */
const kittyProduct = getProduct(PACK_KITTY_ID);
const addonPool = PRODUCTS.filter((p) => PACK_ADDON_CATEGORIES.includes(p.category));

function renderBuilder() {
  const pool = $('#builder-pool');
  pool.innerHTML = addonPool
    .map(
      (p) => `      <button class="pool-item" type="button" data-pick="${esc(p.id)}" aria-pressed="false">
        <span class="pool-item__art">${
          productImages(p)[0]
            ? `<img src="${esc(productImages(p)[0])}" alt="" loading="lazy" />`
            : artSVG(p.art)
        }</span>
        <span class="pool-item__text">
          <span class="pool-item__name">${esc(p.name[state.lang])}</span>
          <span class="pool-item__price">${formatPrice(p.price)}</span>
        </span>
      </button>`
    )
    .join('');
  syncBuilder();
}

function syncBuilder() {
  $$('.pool-item').forEach((btn) => {
    const picked = btn.dataset.pick === state.pick;
    btn.classList.toggle('is-picked', picked);
    btn.setAttribute('aria-pressed', String(picked));
  });
  renderSlots();
}

function renderSlots() {
  const slots = $('#builder-slots');
  const addon = getProduct(state.pick);

  const kittySlot = `<div class="slot slot--fixed">
    <span class="slot__label">${t('builder.kittySlot')}</span>
    <span class="slot__art">${
      productImages(kittyProduct)[0]
        ? `<img src="${esc(productImages(kittyProduct)[0])}" alt="${esc(
            kittyProduct.name[state.lang]
          )}" loading="lazy" />`
        : artSVG(kittyProduct.art)
    }</span>
    <span class="slot__name">${esc(kittyProduct.name[state.lang])}</span>
    <span class="slot__badge">✓ ${t('builder.included')}</span>
  </div>`;

  const addonSlot = addon
    ? `<div class="slot slot--addon">
        <span class="slot__label">${t('builder.addonSlot')}</span>
        <span class="slot__art">${
          productImages(addon)[0]
            ? `<img src="${esc(productImages(addon)[0])}" alt="" />`
            : artSVG(addon.art)
        }</span>
        <span class="slot__name">${esc(addon.name[state.lang])}</span>
        <button class="slot__x" type="button" data-unpick="${esc(addon.id)}"
          aria-label="${esc(t('cart.remove'))}">✕</button>
      </div>`
    : `<div class="slot slot--addon is-empty">
        <span class="slot__label">${t('builder.addonSlot')}</span>
        <span class="slot__empty">${t('builder.emptySlot')}</span>
      </div>`;

  slots.innerHTML = kittySlot + addonSlot;

  const ready = Boolean(addon);
  // Pas de réduction : le prix du pack composé = la somme des deux prix.
  const price = ready ? composePackPrice([PACK_KITTY_ID, addon.id]) : 0;

  $('#builder-price').textContent = ready ? formatPrice(price) : '—';

  const add = $('#builder-add');
  add.disabled = !ready;
  const hint = $('#builder-hint');
  hint.textContent = ready ? t('builder.ready') : t('builder.hint');
  hint.style.color = ready ? '#14805c' : '';
}

/* ============================================================ PANIER */
function renderCart() {
  const count = cart.cartCount();
  const countEl = $('#cart-count');
  countEl.textContent = String(count);

  const body = $('#cart-body');
  const lines = cart.getLines();

  if (!lines.length) {
    body.innerHTML = `<div class="cart-empty">
      <div class="cart-empty__heart" aria-hidden="true">♡</div>
      <p>${t('cart.empty')}</p>
      <a class="btn btn--pink" href="#boutique" data-close-cart>${t('cart.emptyCta')}</a>
    </div>`;
  } else {
    body.innerHTML = lines
      .map((line) => {
        const r = cart.resolveLine(line, state.lang);
        if (!r) return '';
        const capped = r.qty >= cart.stockCapFor(r.key);
        const art = r.image
          ? `<img src="${esc(r.image)}" alt="" loading="lazy" />`
          : artSVG(r.art);
        return `<div class="cart-line">
          <div class="cart-line__art">${art}</div>
          <div class="cart-line__mid">
            <p class="cart-line__name">${esc(r.title)}</p>
            <p class="cart-line__sub">${esc(r.sub)}</p>
            <div class="qty">
              <button type="button" data-qty="-1" data-key="${esc(r.key)}" aria-label="${t('cart.decrease')}">−</button>
              <span>${r.qty}</span>
              <button type="button" class="${capped ? 'is-capped' : ''}" data-qty="1" data-key="${esc(r.key)}" aria-label="${t('cart.increase')}" aria-disabled="${capped}">+</button>
            </div>
          </div>
          <div class="cart-line__right">
            <span class="cart-line__price">${formatPrice(r.price * r.qty)}</span>
            <button type="button" class="cart-line__remove" data-remove="${esc(r.key)}">${t('cart.remove')}</button>
          </div>
        </div>`;
      })
      .join('');
  }

  const onlyPacks = cart.getLines().length > 0 && !hasNormalItem(cart.getLines());
  const city = getCity(state.city);
  const { delivery, total } = cart.cartTotals(state.city);
  $('#cart-total').textContent = formatPrice(total);

  // Ligne livraison : « Livraison gratuite » si le panier ne contient que des packs.
  const deliveryLabel = $('#cart-delivery-label');
  if (deliveryLabel) {
    deliveryLabel.textContent = city ? t('cart.deliveryCity', { city: city[state.lang] }) : t('cart.delivery');
  }
  const deliveryAmount = $('#cart-delivery');
  if (deliveryAmount) {
    deliveryAmount.textContent = onlyPacks ? t('product.freeDelivery') : formatPrice(delivery);
    deliveryAmount.classList.toggle('is-free', onlyPacks);
  }

  const msg = $('#cart-shipping-msg');
  msg.textContent = onlyPacks ? t('cart.freeBanner') : t('cart.deliveryHint');
  msg.classList.toggle('is-free', onlyPacks);
}

function openCart() {
  const panel = $('#cart-panel');
  const overlay = $('#cart-overlay');
  if (panel.classList.contains('is-open')) return;
  pushOverlay('cart');
  lastFocus = document.activeElement;
  overlay.hidden = false;
  panel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  requestAnimationFrame(() => {
    overlay.classList.add('is-open');
    panel.classList.add('is-open');
  });
  setTimeout(() => $('#cart-close').focus({ preventScroll: true }), 60);
}

function closeCart() {
  const panel = $('#cart-panel');
  const overlay = $('#cart-overlay');
  if (!panel.classList.contains('is-open')) return;
  dropOverlay('cart');
  panel.classList.remove('is-open');
  overlay.classList.remove('is-open');
  panel.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  setTimeout(() => {
    if (!panel.classList.contains('is-open')) overlay.hidden = true;
  }, 340);
  if (lastFocus && typeof lastFocus.focus === 'function') {
    lastFocus.focus({ preventScroll: true });
  }
}

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
}

function afterAdd(name) {
  const countEl = $('#cart-count');
  countEl.classList.remove('is-bump');
  void countEl.offsetWidth;
  countEl.classList.add('is-bump');
  setTimeout(() => countEl.classList.remove('is-bump'), 240);
  toast(t('toast.added', { name }));
}

/* ============================================================ TICKET */
function renderTicket() {
  const lines = cart.getLines();
  const list = $('#ticket-lines');

  if (!lines.length) {
    list.innerHTML = `<li class="ticket__empty">${t('checkout.empty')}</li>`;
  } else {
    list.innerHTML = lines
      .map((line) => {
        const r = cart.resolveLine(line, state.lang);
        if (!r) return '';
        return `<li class="ticket__line">
          <span><span class="ticket__qty">${r.qty}×</span> ${esc(r.title)}</span>
          <span>${formatPrice(r.price * r.qty)}</span>
          <small>${esc(r.sub)}</small>
        </li>`;
      })
      .join('');
  }

  const onlyPacks = lines.length > 0 && !hasNormalItem(lines);
  const city = getCity(state.city);
  const { delivery, total } = cart.cartTotals(state.city);

  // Livraison : gratuite pour un pack, sinon le tarif de la ville choisie.
  const deliveryLabel = $('#ticket-delivery-label');
  if (deliveryLabel) {
    deliveryLabel.textContent = city ? t('cart.deliveryCity', { city: city[state.lang] }) : t('cart.delivery');
  }
  const deliveryAmount = $('#ticket-delivery');
  if (deliveryAmount) {
    deliveryAmount.textContent = !lines.length
      ? '—'
      : onlyPacks
        ? t('product.freeDelivery')
        : city
          ? formatPrice(delivery)
          : '—';
    deliveryAmount.classList.toggle('is-free', onlyPacks);
  }

  $('#ticket-total').textContent = formatPrice(total);
  $('#ticket-count').textContent = `${cart.cartCount()} ${t('cart.items')}`;

  syncOrderCity(lines);
}

/* Remplit la liste des villes et bloque le bouton « Valider ma commande »
   tant qu'aucune ville n'est choisie : seulement quand le panier contient
   un article normal (un pack seul est livré gratuitement, la ville reste
   utile pour le message WhatsApp). */
function syncOrderCity(lines) {
  const select = $('#f-city');
  if (!select) return;
  const current = state.city;
  const placeholder = `<option value=""${current ? '' : ' selected'} disabled>${esc(t('checkout.cityPh'))}</option>`;
  select.innerHTML =
    placeholder +
    cityList()
      .map(
        (c) =>
          `<option value="${c.id}"${c.id === current ? ' selected' : ''}>${esc(c[state.lang])} — ${formatPrice(c.fee)}</option>`
      )
      .join('');
  select.value = current;

  const submit = $('#order-submit');
  if (submit) submit.disabled = Boolean(lines.length && hasNormalItem(lines) && !current);
}

function setTicketRef() {
  const code = String(Math.floor(1000 + Math.random() * 9000));
  $('#ticket-ref').textContent = `#SC-${code}`;
}

/* ============================================================ VALIDATION */
function isMoroccanPhone(raw) {
  const cleaned = String(raw).replace(/[\s.\-()/]/g, '');
  return /^(?:\+212|00212|0)[5-7]\d{8}$/.test(cleaned);
}

function readForm() {
  return {
    name: $('#f-name').value.trim(),
    phone: $('#f-phone').value.trim(),
    city: getCity($('#f-city').value)?.[state.lang] || '',
    cityId: $('#f-city').value,
    address: $('#f-address').value.trim(),
    note: $('#f-note').value.trim(),
  };
}

function validate() {
  const values = readForm();
  const errors = {};

  if (values.name.length < 2) errors.name = t('checkout.err.name');
  if (!isMoroccanPhone(values.phone)) errors.phone = t('checkout.err.phone');
  // La ville n'est obligatoire que s'il y a un article normal à livrer.
  if (values.city.length < 2 && hasNormalItem(cart.getLines())) errors.city = t('checkout.err.city');
  if (values.address.length < 5) errors.address = t('checkout.err.address');

  ['name', 'phone', 'city', 'address'].forEach((key) => {
    const err = $(`[data-err="${key}"]`);
    const field = err.closest('.field');
    const input = field.querySelector('input, select, textarea');
    if (errors[key]) {
      err.textContent = errors[key];
      err.hidden = false;
      field.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    } else {
      err.hidden = true;
      field.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    }
  });

  return { ok: Object.keys(errors).length === 0, values };
}

/* ============================================================ WHATSAPP */
function buildMessage(order) {
  const items = cart
    .getLines()
    .map((line) => {
      const r = cart.resolveLine(line, state.lang);
      return r ? t('wa.item', { qty: r.qty, name: r.title, price: formatPrice(r.price * r.qty) }) : '';
    })
    .filter(Boolean);

  const cityId = order.cityId || state.city;
  const onlyPacks = !hasNormalItem(cart.getLines());
  const cityName = getCity(cityId)?.[state.lang] || order.city;
  const { delivery, total } = cart.cartTotals(cityId);
  // Produits, puis la livraison (ville + tarif, ou « Livraison gratuite »), puis le total.
  const shipping = onlyPacks
    ? `${t('product.freeDelivery')}${cityName ? ` — ${cityName}` : ''}`
    : `${t('wa.delivery')} : ${cityName} — ${formatPrice(delivery)}`;
  const lines = [
    t('wa.header'),
    '',
    ...items,
    '',
    shipping,
    `${t('wa.total')} : ${formatPrice(total)}`,
    '',
    `${t('wa.name')} : ${order.name}`,
    `${t('wa.phone')} : ${order.phone.replace(/[\s.\-()/]/g, '')}`,
    `${t('wa.city')} : ${order.city || t('wa.cityLater')}`,
    `${t('wa.address')} : ${order.address}`,
  ];
  if (order.note) lines.push(`${t('wa.note')} : ${order.note}`);
  lines.push('', t('wa.footer'));
  return lines.join('\n');
}

function waLink(message) {
  return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message)}`;
}

function renderOrderResult() {
  if (!state.order) return;
  const message = buildMessage(state.order);
  $('#wa-preview').textContent = message;
  $('#wa-link').href = waLink(message);
}

function showOrderResult(values) {
  state.order = values;
  renderOrderResult();
  const panel = $('#order-result');
  const first = panel.hidden;
  panel.hidden = false;
  if (first) {
    panel.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'center' });
    setTimeout(() => $('#wa-link').focus({ preventScroll: true }), 420);
  }
}

function hideOrderResult() {
  if (state.order && !$('#order-result').hidden) {
    state.order = null;
    $('#order-result').hidden = true;
  }
}

/* ============================================================ LIENS */
function updateFooterLinks() {
  const digits = String(SHOP.whatsapp);
  // 212688599468 -> +212 688-599468
  const pretty =
    digits.length === 12 && digits.startsWith('212')
      ? `+212 ${digits.slice(3, 6)}-${digits.slice(6)}`
      : digits.length === 12
        ? `+${digits.slice(0, 3)} ${digits.slice(3, 6)}-${digits.slice(6)}`
        : `+${digits}`;
  $('#footer-wa-text').textContent = pretty;
  $('#footer-wa').href = waLink(t('wa.hello'));
  // Réseaux sociaux : mêmes adresses dans le menu et dans le pied de page.
  const socials = {
    'header-insta': SHOP.instagram,
    'footer-insta': SHOP.instagram,
    'header-tiktok': SHOP.tiktok,
    'footer-tiktok': SHOP.tiktok,
  };
  Object.entries(socials).forEach(([id, url]) => {
    const link = document.getElementById(id);
    if (link && url) link.href = url;
  });
}

/* ============================================================ EVENTS */
function wireEvents() {
  // bouton « retour » du téléphone : ferme le dernier panneau ouvert.
  window.addEventListener('popstate', () => {
    if (ignoreBack > 0) {
      ignoreBack -= 1;
      return;
    }
    if (!overlayStack.length) return;
    const kind = overlayStack.pop();
    if (kind === 'product') closeProduct();
    else if (kind === 'cart') closeCart();
  });

  // cart panel
  $('#cart-open').addEventListener('click', openCart);
  $('#cart-close').addEventListener('click', closeCart);
  $('#cart-overlay').addEventListener('click', closeCart);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#product-view').classList.contains('is-open')) {
      closeProduct();
      return;
    }
    if (e.key === 'Escape' && $('#cart-panel').classList.contains('is-open')) {
      closeCart();
      return;
    }
    if (e.key === 'Escape') hideOrderResult();
  });

  // fiche produit : toute la carte est cliquable (sauf le bouton Ajouter).
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-add]')) return;
    const card = e.target.closest('[data-open]');
    if (card) openProduct(card.dataset.open);
  });

  // fiche produit : Entrée ou Espace ouvre la carte au clavier.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    if (e.target.closest('[data-add]')) return;
    const card = e.target.closest('[data-open]');
    if (!card) return;
    e.preventDefault();
    openProduct(card.dataset.open);
  });

  $('#pv-close').addEventListener('click', closeProduct);
  $('#pv-overlay').addEventListener('click', closeProduct);

  $('#pv-thumbs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-photo]');
    if (!btn) return;
    pv.index = Number(btn.dataset.photo);
    renderProductView();
  });

  $('#pv-minus').addEventListener('click', () => {
    pv.qty = Math.max(1, pv.qty - 1);
    syncProductView();
  });

  $('#pv-plus').addEventListener('click', () => {
    pv.qty += 1;
    syncProductView();
  });

  $('#pv-add').addEventListener('click', () => {
    const p = getProduct(pv.id);
    if (!p) return;
    if (!cart.addProduct(p.id, pv.qty)) {
      toast(t('product.soldOut'));
      return;
    }
    afterAdd(p.name[state.lang]);
    closeProduct();
  });

  // glisser la grande photo sur mobile pour passer à la suivante.
  const pvStage = $('#pv-stage');
  let touchX = null;
  pvStage.addEventListener(
    'touchstart',
    (e) => {
      touchX = e.touches[0] ? e.touches[0].clientX : null;
    },
    { passive: true }
  );
  pvStage.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const endX = e.changedTouches[0] ? e.changedTouches[0].clientX : touchX;
    const dx = endX - touchX;
    touchX = null;
    const total = productImages(getProduct(pv.id)).length;
    if (total < 2 || Math.abs(dx) < 40) return;
    pv.index = (pv.index + (dx < 0 ? 1 : -1) + total) % total;
    renderProductView();
  });

  $('#cart-body').addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty]');
    if (qtyBtn) {
      const delta = Number(qtyBtn.dataset.qty);
      const line = cart.getLines().find((l) => l.key === qtyBtn.dataset.key);
      if (line && !cart.setQty(line.key, line.qty + delta) && delta > 0) {
        toast(t('stock.last', { n: cart.stockCapFor(line.key) }));
      }
      return;
    }
    const removeBtn = e.target.closest('[data-remove]');
    if (removeBtn) {
      cart.removeLine(removeBtn.dataset.remove);
      toast(t('toast.removed'));
      return;
    }
    if (e.target.closest('[data-close-cart]')) closeCart();
  });

  $('#cart-checkout').addEventListener('click', () => {
    if (!cart.getLines().length) {
      closeCart();
      toast(t('checkout.err.cart'));
      return;
    }
    closeCart();
    setTimeout(() => {
      $('#commande').scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
      setTimeout(() => $('#f-name').focus({ preventScroll: true }), 480);
    }, 220);
  });

  // ajouter au panier (grille + packs)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const product = getProduct(btn.dataset.add);
    if (!product) return;
    if (!cart.addProduct(product.id)) {
      toast(t('product.soldOut'));
      return;
    }
    afterAdd(product.name[state.lang]);

    if (btn.classList.contains('card__add')) {
      btn.classList.add('is-added');
      const label = btn.querySelector('.add-label');
      if (label) label.textContent = t('product.added');
      setTimeout(() => {
        if (!btn.isConnected) return;
        btn.classList.remove('is-added');
        const back = btn.querySelector('.add-label');
        if (back) back.textContent = t('product.add');
      }, 1400);
    }
  });

  // filtres
  $('#filters').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (!chip) return;
    state.filter = chip.dataset.filter;
    $$('.chip', $('#filters')).forEach((c) => c.classList.toggle('is-active', c === chip));
    renderProducts();
  });

  // composeur : 1 seul 2e article, Hello Kitty est toujours incluse
  $('#builder-pool').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick]');
    if (!btn) return;
    const id = btn.dataset.pick;
    state.pick = state.pick === id ? null : id;
    syncBuilder();
  });

  $('#builder-slots').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-unpick]');
    if (!btn) return;
    if (state.pick === btn.dataset.unpick) state.pick = null;
    syncBuilder();
  });

  $('#builder-add').addEventListener('click', () => {
    if (!state.pick) return;
    const ids = [PACK_KITTY_ID, state.pick];
    if (!cart.addCustomPack(ids)) {
      toast(t('stock.packFull'));
      return;
    }
    afterAdd(`${t('cart.custom')} · ${formatPrice(composePackPrice(ids))}`);
    state.pick = null;
    syncBuilder();
  });

  // formulaire
  $('#order-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cartError = $('#ticket-cart-error');

    if (!cart.getLines().length) {
      cartError.textContent = t('checkout.err.cart');
      cartError.hidden = false;
      renderTicket();
      return;
    }
    cartError.hidden = true;

    const { ok, values } = validate();
    if (!ok) {
      const firstInvalid = $('.field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea');
      if (firstInvalid) firstInvalid.focus({ preventScroll: false });
      return;
    }
    showOrderResult(values);
  });

  $('#order-form').addEventListener('input', (e) => {
    const field = e.target.closest('.field');
    if (!field) return;
    field.classList.remove('is-invalid');
    e.target.removeAttribute('aria-invalid');
    const err = field.querySelector('.field__err');
    if (err) err.hidden = true;
  });

  // ville choisie : la livraison et le total se mettent à jour tout de suite.
  $('#f-city').addEventListener('change', () => {
    state.city = $('#f-city').value;
    renderCart();
    renderTicket();
    if (state.order) {
      state.order.cityId = state.city;
      state.order.city = getCity(state.city)?.[state.lang] || '';
      renderOrderResult();
    }
  });

  // langue
  $$('.lang__btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  });

  // le panier change -> on rafraîchit panier + ticket
  cart.subscribe(() => {
    renderCart();
    renderTicket();
    updateStockBadges();
    if (pv.id) syncProductView();
    hideOrderResult();
  });
}

/* ============================================================ INIT */
function init() {
  // Si la page est rechargée alors qu'une entrée de panneau était active,
  // on l'efface : un retour suivant ne doit pas rester bloqué.
  if (history.state && history.state.gbOverlay) {
    history.replaceState(null, '', location.href);
  }
  cart.loadCart();
  setTicketRef();
  $('#year').textContent = String(new Date().getFullYear());

  applyLang(readLang());
  renderCart();
  renderTicket();
  wireEvents();

  $$('.chip', $('#filters')).forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.dataset.filter === 'all'));
  });

  initHero3D({
    canvas: $('#hero-canvas'),
    stage: $('#stage'),
    fallback: $('#hero-fallback'),
    hero: $('#accueil'),
  });
}

init();
