/* ============================================================================
   LIVRAISON — LES TARIFS PAR VILLE
   ----------------------------------------------------------------------------
   Tout est ici : pour changer un tarif, modifie le nombre `fee` de la ville.
   Pour ajouter une ville, copie une ligne { id, fr, en, fee } et donne-lui un
   id unique (minuscules, sans espaces). Les villes s'affichent dans cet ordre.
   « Autre ville » = le tarif par défaut (40 DH) pour toutes les autres villes.
   Règle : un pack prêt (catégorie 'packs') ou un pack composé est livré
   gratuitement, quelle que soit la ville.
   ========================================================================== */

import { getProduct } from './data.js';

export const CITIES = [
  { id: 'fes', fr: 'Fès', en: 'Fez', fee: 20 },
  { id: 'sefrou', fr: 'Sefrou', en: 'Sefrou', fee: 30 },
  { id: 'ribate-el-kheir', fr: 'Ribate el Kheir', en: 'Ribate el Kheir', fee: 30 },
  { id: 'casablanca', fr: 'Casablanca', en: 'Casablanca', fee: 30 },
  { id: 'rabat', fr: 'Rabat', en: 'Rabat', fee: 35 },
  { id: 'sale', fr: 'Salé', en: 'Salé', fee: 35 },
  { id: 'temara', fr: 'Témara', en: 'Témara', fee: 35 },
  { id: 'mohammedia', fr: 'Mohammedia', en: 'Mohammedia', fee: 35 },
  { id: 'bouznika', fr: 'Bouznika', en: 'Bouznika', fee: 35 },
  { id: 'el-jadida', fr: 'El Jadida', en: 'El Jadida', fee: 35 },
  { id: 'safi', fr: 'Safi', en: 'Safi', fee: 35 },
  { id: 'kenitra', fr: 'Kénitra', en: 'Kénitra', fee: 35 },
  { id: 'settat', fr: 'Settat', en: 'Settat', fee: 35 },
  { id: 'khouribga', fr: 'Khouribga', en: 'Khouribga', fee: 35 },
  { id: 'meknes', fr: 'Meknès', en: 'Meknes', fee: 35 },
  { id: 'marrakech', fr: 'Marrakech', en: 'Marrakech', fee: 35 },
  { id: 'tetouan', fr: 'Tétouan', en: 'Tetouan', fee: 35 },
  { id: 'tanger', fr: 'Tanger', en: 'Tangier', fee: 35 },
  { id: 'agadir', fr: 'Agadir', en: 'Agadir', fee: 35 },
  { id: 'autre', fr: 'Autre ville', en: 'Other city', fee: 40 },
];

/* Tarif utilisé quand la ville n'est pas dans la liste. */
export const DEFAULT_FEE = 40;

/** La liste des villes, prête pour la liste déroulante de la commande. */
export const cityList = () => CITIES.map(({ id, fr, en, fee }) => ({ id, fr, en, fee }));

/** Une ville par son id, ou null. */
export const getCity = (id) => CITIES.find((c) => c.id === id) || null;

/** Le tarif d'une ville. 40 DH si la ville est vide ou inconnue. */
export const cityFee = (id) => getCity(id)?.fee ?? DEFAULT_FEE;

/* Une ligne du panier est un pack si c'est un pack prêt (catégorie 'packs')
   ou un pack composé dans le composeur (clé « c:... »). */
function isPackLine(line) {
  if (!line || typeof line.key !== 'string') return false;
  if (line.key.startsWith('c:')) return true;
  if (line.key.startsWith('p:')) return getProduct(line.key.slice(2))?.category === 'packs';
  return false;
}

/** Vrai si le panier contient au moins un article normal (pas un pack). */
export const hasNormalItem = (cartLines = []) => cartLines.some((line) => !isPackLine(line));

/** Vrai si le panier ne contient que des packs (et au moins un article). */
export const onlyPacks = (cartLines = []) => cartLines.length > 0 && !hasNormalItem(cartLines);

/* Frais de livraison du panier : 0 DH si le panier ne contient que des packs.
   Panier mixte (un pack + un article normal) : c'est l'article normal qui
   fixe le tarif de la ville, et il n'est facturé qu'une seule fois. */
export function deliveryFee(cartLines = [], cityId = '') {
  if (!cartLines.length) return 0;
  if (!hasNormalItem(cartLines)) return 0;
  return cityFee(cityId);
}
