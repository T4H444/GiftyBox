/* Panier : état en mémoire + sauvegarde localStorage.
   Une ligne = { key, qty }  (key: "p:<id>" pour un produit, "c:<idA>+<idB>" pour un pack composé) */

import { getProduct, composePackPrice, productImages, PACK_KITTY_ID } from './data.js';
import { deliveryFee } from './delivery.js';
import { makeT } from './i18n.js';

const KEY = 'giftybox-cart-v1';
const listeners = new Set();
let lines = [];

/* ---------------------------------------------------------- stock
   Un produit sans champ `stock` est toujours disponible.
   Avec stock: 4, on ne peut jamais commander plus de 4 pièces,
   même en mélangeant le produit seul et un pack qui le contient. */
const lineIds = (line) =>
  line.key.startsWith('p:')
    ? [line.key.slice(2)]
    : line.key.slice(2).split('+').filter(Boolean);

const limitOf = (id) => {
  const p = getProduct(id);
  return Number.isFinite(p?.stock) ? p.stock : Infinity;
};

const unitsOf = (id) =>
  lines.reduce((n, l) => n + (lineIds(l).includes(id) ? l.qty : 0), 0);

/** Places restantes pour un produit (null = pas de limite). */
export function stockLeft(id) {
  const limit = limitOf(id);
  if (!Number.isFinite(limit)) return null;
  return Math.max(0, limit - unitsOf(id));
}

/** Quantité maximale que cette ligne du panier peut atteindre. */
export function stockCapFor(key) {
  const line = lines.find((l) => l.key === key);
  if (!line) return Infinity;
  return lineIds(line).reduce((max, id) => {
    const others = unitsOf(id) - line.qty;
    return Math.min(max, limitOf(id) - others);
  }, Infinity);
}

function emit() {
  listeners.forEach((fn) => fn(lines));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* mode privé : le panier reste en mémoire */
  }
  emit();
}

export function loadCart() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    lines = Array.isArray(parsed)
      ? parsed
          .filter((l) => l && typeof l.key === 'string' && Number(l.qty) > 0)
          .map((l) => ({ key: l.key, qty: Math.min(99, Math.max(1, Math.floor(l.qty))) }))
          .filter((l) => resolveLine(l))
      : [];
  } catch {
    lines = [];
  }

  // Un panier enregistré avant un changement de stock ne doit pas dépasser la limite.
  const used = {};
  lines = lines
    .map((l) => {
      const ids = lineIds(l);
      const cap = ids.reduce((max, id) => Math.min(max, limitOf(id) - (used[id] || 0)), Infinity);
      const qty = Math.min(l.qty, cap);
      ids.forEach((id) => {
        used[id] = (used[id] || 0) + qty;
      });
      return { ...l, qty };
    })
    .filter((l) => l.qty >= 1);

  emit();
  return lines;
}

export const getLines = () => lines;

/** Résumé des articles d'un pack, avec « Hello Kitty inclus » devant. */
function packSummary(includes, lang) {
  const items = (includes || []).map(getProduct).filter(Boolean);
  const kitty = items.find((i) => i.id === PACK_KITTY_ID) || items.find((i) => i.category === 'kitty');
  const rest = items.filter((i) => i !== kitty);
  const label = makeT(lang)('cart.kittyIncluded');
  return [kitty ? label : '', ...rest.map((i) => i.name[lang] || i.name.fr)].filter(Boolean).join(' · ');
}

/** Transforme une ligne du panier en objet affichable, dans la langue demandée. */
export function resolveLine(line, lang = 'fr') {
  if (!line) return null;
  if (line.key.startsWith('p:')) {
    const p = getProduct(line.key.slice(2));
    if (!p) return null;
    const isPack = p.category === 'packs';
    return {
      key: line.key,
      qty: line.qty,
      price: p.price,
      oldPrice: p.oldPrice,
      title: p.name[lang] || p.name.fr,
      sub: isPack ? packSummary(p.includes, lang) : p.desc[lang] || p.desc.fr,
      art: p.art,
      image: productImages(p)[0] || null,
      isPack,
      isCustom: false,
    };
  }
  if (line.key.startsWith('c:')) {
    const ids = line.key.slice(2).split('+').filter(Boolean);
    const items = ids.map(getProduct);
    if (items.length !== 2 || items.some((i) => !i)) return null;
    // Un pack composé = Hello Kitty + un seul 2e article.
    const kitty =
      items.find((i) => i.id === PACK_KITTY_ID) || items.find((i) => i.category === 'kitty');
    const addon = items.find((i) => i !== kitty);
    if (!kitty || !addon) return null;
    const tr = makeT(lang);
    return {
      key: line.key,
      qty: line.qty,
      price: composePackPrice([kitty.id, addon.id]),
      oldPrice: null, // Pas de réduction : pas de prix barré pour un pack composé.
      title: tr('cart.packTitle', {
        name: addon.short?.[lang] || addon.name[lang] || addon.name.fr,
      }),
      sub: tr('cart.packSub'),
      art: { kind: 'pack', from: '#ffe1ee', to: '#ffb3d4', accent: '#ff4f9e' },
      image: null,
      isPack: true,
      isCustom: true,
    };
  }
  return null;
}

export function addLine(key, qty = 1) {
  const existing = lines.find((l) => l.key === key);
  if (existing) existing.qty = Math.min(99, existing.qty + qty);
  else lines = [...lines, { key, qty: Math.min(99, Math.max(1, qty)) }];
  persist();
}

/** Ajoute un produit. Renvoie la quantité réellement ajoutée (0 = stock épuisé). */
export function addProduct(id, qty = 1) {
  const room = stockLeft(id);
  if (room === 0) return 0;
  const add = Math.min(room ?? Infinity, Math.max(1, Math.floor(qty)));
  addLine(`p:${id}`, add);
  return add;
}

/** Ajoute un pack composé. Renvoie la clé, ou null si le stock est atteint. */
export function addCustomPack(ids) {
  const room = ids.reduce((max, id) => Math.min(max, stockLeft(id) ?? Infinity), Infinity);
  if (room < 1) return null;
  const key = `c:${[...ids].sort().join('+')}`;
  addLine(key, 1);
  return key;
}

/** Change la quantité d'une ligne, sans dépasser le stock. false = bloqué. */
export function setQty(key, qty) {
  const line = lines.find((l) => l.key === key);
  if (!line) return false;
  const next = Math.floor(qty);
  if (next <= 0) {
    lines = lines.filter((l) => l.key !== key);
    persist();
    return true;
  }
  const clamped = Math.min(99, next, stockCapFor(key));
  if (clamped === line.qty) return false;
  line.qty = clamped;
  persist();
  return true;
}

export const removeLine = (key) => {
  lines = lines.filter((l) => l.key !== key);
  persist();
};

export function clearCart() {
  lines = [];
  persist();
}

export const cartCount = () => lines.reduce((n, l) => n + l.qty, 0);

/* Total = articles + livraison.
   La livraison dépend de la ville choisie à la commande (voir src/delivery.js).
   Un panier qui ne contient que des packs : livraison gratuite (0 DH). */
export function cartTotals(cityId = '') {
  const subtotal = lines.reduce((sum, l) => {
    const r = resolveLine(l);
    return sum + (r ? r.price * l.qty : 0);
  }, 0);
  const delivery = deliveryFee(lines, cityId);
  return { subtotal, delivery, total: subtotal + delivery };
}
