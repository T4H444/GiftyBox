/* ============================================================================
   ✦ GIFTYBOX — PRODUITS, PRIX ET PHOTOS : TOUT SE MODIFIE DANS CE FICHIER ✦
   ----------------------------------------------------------------------------
   Ouvre ce fichier dans VS Code, change le texte, enregistre. C'est tout.
   Si « npm run dev » tourne, la page se met à jour toute seule.
   Pour la version finale : « npm run build ».

   LES CHAMPS D'UN PRODUIT
   -----------------------
   id       : identifiant unique, en minuscules, sans espaces. Ne le change pas
              si le produit est déjà en ligne : le panier s'appuie dessus.
   category : la catégorie du produit.
              'mugs' | 'kitty' | 'globes' | 'makeup' | 'packs'
   name     : le nom du produit, en français (fr) et en anglais (en).
   desc     : la petite phrase sous le nom, en français (fr) et en anglais (en).
   sizes    : la taille ou le format affiché sous le nom (ex. '35 cl', '18 cm').
   price    : le prix en dirhams. Un nombre seulement : 79, pas « 79 DH ».
   oldPrice : (optionnel) l'ancien prix, barré à côté du prix. Ex. oldPrice: 99.
   tag      : (optionnel) le badge de la carte : 'new' (Nouveau) ou 'best'
              (Best-seller). Enlève la ligne pour ne pas afficher de badge.
   images   : les photos du produit, sous forme de liste. Exemple :
              images: ["images/collier-1.jpg", "images/collier-2.jpg"].
              Pour ajouter des photos : mets plus de noms de fichiers dans
              « images ». La 1re photo est la photo principale ; les autres
              s'affichent en petites vignettes dans la fiche produit.
              Un produit sans photo garde l'illustration dessinée : images: [].
              Les photos vont dans le dossier public/images/ (lis le fichier
              public/images/lire-moi.txt). Le chemin commence toujours par
              « images/ », jamais par « public/ ».
   art      : les couleurs de l'illustration dessinée. Ignoré si une photo
              est affichée.
   stock    : (optionnel) le nombre de pièces en stock. Sans cette ligne, le
              produit est considéré comme toujours disponible. Avec stock: 4,
              la carte affiche « Plus que 4 en stock » et le panier bloque à 4.
   short    : (optionnel) un nom court, utilisé dans le panier pour les packs.
   includes : (packs seulement) la liste des id des articles du pack.

   RÈGLE DES PACKS
   ---------------
   Chaque pack contient TOUJOURS la figurine Hello Kitty (PACK_KITTY_ID),
   plus UN seul article au choix : un mug, un maquillage ou une boule à neige.
   ========================================================================== */

export const SHOP = {
  // Nom de la boutique, affiché partout.
  name: 'GiftyBox',
  // Numéro WhatsApp au format international, sans + ni espaces.
  whatsapp: '212688599468',
  // Adresse complète du profil Instagram (utilisée dans le menu et le pied de page).
  instagram: 'https://www.instagram.com/gifty___box/',
  // Adresse complète du profil TikTok.
  tiktok: 'https://www.tiktok.com/@urfavorite_accessories',
  // Ville de la boutique.
  city: 'Fes',
  // Monnaie affichée après le prix.
  currency: 'DH',
  // Livraison gratuite : son coût est déjà compris dans les prix des produits.
};

/* ----------------------------------------------------------------------------
   LES CATÉGORIES (les filtres de la boutique).
   id   : la valeur utilisée dans le champ « category » des produits.
   fr   : le nom affiché en français.
   en   : le nom affiché en anglais.
   -------------------------------------------------------------------------- */
export const CATEGORIES = [
  { id: 'mugs', fr: 'Mugs', en: 'Mugs' },
  { id: 'kitty', fr: 'Hello Kitty', en: 'Hello Kitty' },
  { id: 'globes', fr: 'Boules à neige', en: 'Snow globes' },
  { id: 'makeup', fr: 'Makeup', en: 'Makeup' },
  { id: 'chaines', fr: 'Chaînes', en: 'Necklaces' },
  { id: 'packs', fr: 'Packs', en: 'Bundles' },
];

/* Le Hello Kitty qui est dans TOUS les packs (son id, défini plus bas). */
export const PACK_KITTY_ID = 'kitty-figurine';

/* Les catégories proposées comme 2e article du pack : un seul choix possible.
   Ajoute une catégorie ici pour qu'elle apparaisse dans « Compose ton pack ». */
export const PACK_ADDON_CATEGORIES = ['mugs', 'makeup', 'globes', 'chaines'];

/* Couleurs des illustrations (dégradé du fond, couleur d'accent).
   Change ces valeurs pour changer les couleurs de toutes les illustrations. */
const PINK = { from: '#ffe1ee', to: '#ffb3d4', accent: '#ff4f9e' };
const BLUE = { from: '#e2f4ff', to: '#a9dcff', accent: '#3aa8e8' };
const CREAM = { from: '#fff3d9', to: '#ffd166', accent: '#ff6fae' };
const LILAC = { from: '#f1e7ff', to: '#cdb4ff', accent: '#8a5cf6' };
const ROSE = { from: '#ffe6ec', to: '#ffb8c6', accent: '#e8447a' };
const MINT = { from: '#e4fbf1', to: '#bff0dc', accent: '#25a97a' };
const GOLD = { from: '#fff4dc', to: '#f3d79a', accent: '#c9973c' };

/* ============================================================================
   LA LISTE DES PRODUITS
   Un produit = un bloc { ... }, séparé du suivant par une virgule.
   Pour ajouter un produit : copie un bloc, change son id, son nom et son prix.
   ========================================================================== */
export const PRODUCTS = [
  // =========================================================== ---- MUGS ----

  // Photo : images: ["images/mug-framboise.jpg"]  (ou images: [] pour l'illustration)
  {
    // Identifiant unique. Ne pas changer après publication.
    id: 'mug-framboise',
    // Catégorie : décide du filtre et de la section du produit.
    category: 'mugs',
    // Nom affiché, en français et en anglais.
    name: { fr: 'Mug Cœur Framboise', en: 'Raspberry Heart Mug' },
    // Petite phrase sous le nom.
    desc: { fr: 'Céramique brillante · cœur doré', en: 'Glossy ceramic · gold heart' },
    // Taille affichée sous le nom.
    sizes: '35 cl',
    // Prix en dirhams.
    price: 99,
    // Badge de la carte : 'new', 'best', ou rien du tout.
    tag: 'best',
    // Liste vide = illustration dessinée. Une photo = images: ["images/xxx.jpg"].
    images: ["images/119.jpeg", "images/119i.jpeg"],
    // Couleurs de l'illustration dessinée.
    art: { kind: 'mug', ...PINK },
  },

  // Photo : images: ["images/mug-nuage.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'mug-nuage',
    category: 'mugs',
    name: { fr: 'Mug Nuage Céleste', en: 'Sky Cloud Mug' },
    desc: { fr: 'Céramique mate · nuage tout doux', en: 'Matte ceramic · soft cloud' },
    sizes: '35 cl',
    price: 99,
    tag: 'new',
    images: ["images/119p.jpeg", "images/119pi.jpeg"],
    art: { kind: 'mug', ...BLUE },
  },

  // Photo : images: ["images/mug-kitty.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'mug-kitty',
    category: 'mugs',
    name: { fr: 'Mug Kitty Câlin', en: 'Kitty Cuddle Mug' },
    desc: { fr: 'Avec couvercle anti-fuite', en: 'With spill-proof lid' },
    sizes: '40 cl',
    price: 119,
    images: ["images/120.jpeg", "images/120i.jpeg"],
    art: { kind: 'mug', ...CREAM },
  },

  // Photo : images: ["images/mug-duo.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'mug-duo',
    category: 'mugs',
    name: { fr: 'Duo Mug Bisou Sucré', en: 'Sweet Kiss Mug Duo' },
    desc: { fr: 'Deux mugs, un seul cadeau', en: 'Two mugs, one gift' },
    sizes: '2 × 25 cl',
    price: 99,
    images: ["images/120dh.jpeg", "images/120dhi.jpeg"],
    art: { kind: 'mug', ...LILAC },
  },
/*
  // Photo : images: ["images/mug-coquette.jpg"]  (ou images: [] pour l'illustration) 
   {
    id: 'mug-coquette',
    category: 'mugs',
    name: { fr: 'Mug Nœud Coquette', en: 'Coquette Bow Mug' },
    desc: { fr: 'Nœud en relief · finition glossy', en: 'Raised bow · glossy finish' },
    sizes: '30 cl',
    price: 85,
    images: [],
    art: { kind: 'mug', ...ROSE },
  },
*/

  // ==================================================== ---- HELLO KITTY ----

  // Photo : images: ["images/kitty-figurine.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'kitty-figurine',
    category: 'kitty',
    name: { fr: 'Figurine Hello Kitty Nœud Rose', en: 'Hello Kitty Pink Bow Figure' },
    desc: { fr: 'Figurine collector · socle rose', en: 'Collector figure · pink base' },
    sizes: '18 cm',
    price: 69,
    tag: 'best',
    images: ["images/hellokittypink.jpeg"],
    art: { kind: 'kitty', ...PINK },
  },

  // Photo : images: ["images/kitty-peluche.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'kitty-peluche',
    category: 'kitty',
    name: { fr: 'Peluche Hello Kitty Pastel', en: 'Hello Kitty Pastel Plush' },
    desc: { fr: 'Toute douce · rembourrage premium', en: 'Extra soft · premium filling' },
    sizes: '25 cm',
    price: 69,
    images: ["images/hellokittyred.jpeg"],
    art: { kind: 'kitty', ...LILAC },
  },
/*
  // Photo : images: ["images/kitty-sac.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'kitty-sac',
    category: 'kitty',
    name: { fr: 'Sac Hello Kitty Chouchou', en: 'Hello Kitty Chouchou Bag' },
    desc: { fr: 'Sac bandoulière · intérieur doublé', en: 'Shoulder bag · lined inside' },
    sizes: 'Taille unique',
    price: 149,
    tag: 'new',
    images: [],
    art: { kind: 'kitty', ...BLUE },
  },
  */
  // =============================================== ---- BOULES À NEIGE ----

  // Photo : images: ["images/globe-hiver.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'globe-hiver',
    category: 'globes',
    name: { fr: 'Boule à Neige Hiver Kitty', en: 'Winter Kitty Snow Globe' },
    desc: { fr: 'Neige qui tombe · base céramique', en: 'Falling snow · ceramic base' },
    sizes: '10 cm',
    price: 119,
    tag: 'new',
    images: ["images/L120.jpeg", "images/l20.jpeg"],
    art: { kind: 'globe', ...BLUE },
  },

  // Photo : images: ["images/globe-coeur.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'globe-coeur',
    category: 'globes',
    name: { fr: 'Boule à Neige F♥REVEER', en: 'Snow F♥REVER Globe' },
    desc: { fr: 'Paillettes roses · socle doré', en: 'Pink glitter · gold base' },
    sizes: 'Medium 9 cm',
    price: 79,
    images: ["images/M80.jpeg", "images/m80i.jpeg"],
    art: { kind: 'globe', ...PINK },
  },

  // Photo : images: ["images/globe-musicale.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'globe-musicale',
    category: 'globes',
    name: { fr: 'Boule à Neige Mariage', en: 'Pink Mariage Globe' },
    desc: { fr: 'Joue une mélodie · lumière douce', en: 'Plays a melody · soft light' },
    sizes: 'Medium 12 cm',
    price: 79,
    tag: 'best',
    images: ["images/M80p.jpeg", "images/m80pi.jpeg"],
    art: { kind: 'globe', ...CREAM },
  },

 // Photo : images: ["images/globe-musicale.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'globe-n3ama',
    category: 'globes',
    name: { fr: 'Boule à Neige M♥GICAL L♥VE', en: 'Pink M♥GICAL L♥VE Globe' },
    desc: { fr: 'Joue une mélodie · lumière douce', en: 'Plays a melody · soft light' },
    sizes: 'Medium 12 cm',
    price: 79,
    tag: 'best',
    images: ["images/M80pp.jpeg", "images/n3amai.jpeg"],
    art: { kind: 'globe', ...CREAM },
  },

    // Photo : images: ["images/globe-musicale.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'globe-9tita',
    category: 'globes',
    name: { fr: 'Boule à Neige Kitty', en: 'Pink Kitty Globe' },
    desc: { fr: 'Joue une mélodie · lumière douce', en: 'Plays a melody · soft light' },
    sizes: 'Small  12 cm',
    price: 49,
    tag: 'best',
    images: ["images/S50.jpeg", "images/s50i.jpeg"],
    art: { kind: 'globe', ...CREAM },
  },

   
  // ========================================================== ---- MAKEUP ----

  // Photo : images: ["images/gloss-cerise.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'gloss-cerise',
    category: 'makeup',
    name: { fr: 'Lip Gloss Bella Rosa', en: 'Bella Rosa Lip Gloss' },
    desc: { fr: 'Non collant · fini miroir', en: 'Non-sticky · mirror finish' },
    sizes: '5 ml',
    price: 119,
    tag: 'best',
    images: ["images/replace.jpeg", "images/bella_rosa_11.jpeg"],
    art: { kind: 'gloss', ...ROSE },
  },

  // Photo : images: ["images/liner-rose.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'parfum',
    category: 'makeup',
    name: { fr: 'Parfum ', en: 'Perfum' },
    desc: { fr: ' longue tenue', en: ' long wear' },
    sizes: '50ml',
    price: 99,
    images: ["images/perfum.jpeg", "images/perfum-model.jpeg"],
    art: { kind: 'liner', ...PINK },
  },

  // ========================================================== ---- CHAÎNES ----

  // PHOTOS RÉELLES du collier : les 5 photos sont dans public/images/
  // (collier-portee.jpg, puis collier-1.jpg à collier-4.jpg). Pour en ajouter :
  // mets un autre nom de fichier dans la liste « images » ci-dessous. Pour en
  // changer : remplace le fichier et garde le même nom, ou change le chemin ici.
  {
    id: 'collier-coeur-dore',
    category: 'chaines',
    // Nom long affiché sur la carte et dans la commande WhatsApp.
    name: {
      fr: 'Collier Cœur Doré — « I will always choose you »',
      en: 'Gold Heart Necklace — “I will always choose you”',
    },
    // Nom court utilisé dans le panier pour les packs.
    short: { fr: 'Collier Cœur Doré', en: 'Gold Heart Necklace' },
    desc: { fr: 'Pendentif cœur + fleur · chaîne dorée', en: 'Heart pendant + flower · gold chain' },
    sizes: '45 cm · boîte cadeau incluse',
    price: 129,
    tag: 'best',
    // 4 pièces seulement : la carte et le panier le disent.
    stock: 4,
    // La 1re photo est la photo principale de la carte. Les 4 autres
    // s'affichent en vignettes dans la fiche produit.
    images: [
      'images/collier-portee.jpg',
      'images/collier-1.jpg',
      'images/collier-2.jpg',
      'images/collier-3.jpg',
      'images/collier-4.jpg',
    ],
    art: { kind: 'pack', ...GOLD },
  },

  // =========================================================== ---- PACKS ----
  // Un pack = la figurine Hello Kitty (PACK_KITTY_ID) + 1 article au choix.
  // oldPrice = le prix des articles achetés séparément.

  // Photo : images: ["images/pack-duo.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'pack-duo',
    category: 'packs',
    name: { fr: 'Pack GiftyBox — Hello Kitty + Parfum', en: 'GiftyBox bundle — Hello Kitty +Perfum' },
    desc: { fr: 'La figurine + Parfum', en: 'The figure + Perfum' },
    sizes: '2 articles',
    price: 235,
    oldPrice: 208,
    tag: 'best',
    images: ["images/box1pink.jpeg"],
    includes: [PACK_KITTY_ID, 'mug-framboise'],
    art: { kind: 'pack', ...PINK },
  },

  // Photo : images: ["images/pack-gloss.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'pack-gloss',
    category: 'packs',
    name: {
      fr: 'Pack GiftyBox — Hello Kitty + Bella Rossa Gloss Set +Mug ',
      en: 'GiftyBox bundle — Hello Kitty + Bella Rossa Gloss Set + Mug ',
    },
    desc: { fr: 'La figurine + le duo de gloss', en: 'The figure + the gloss duo' },
    sizes: '2 articles',
    price: 355,
    oldPrice: 218,
    images: ["images/box2red.jpeg"],
    includes: [PACK_KITTY_ID, 'gloss-cerise'],
    art: { kind: 'pack', ...ROSE },
  },

  // Photo : images: ["images/pack-hiver.jpg"]  (ou images: [] pour l'illustration)
  {
    id: 'pack-hiver',
    category: 'packs',
    name: {
      fr: 'Pack GiftyBox — Hello Kitty + Boule à neige',
      en: 'GiftyBox bundle — Hello Kitty + Snow Globe',
    },
    desc: { fr: 'La figurine + la boule à neige', en: 'The figure + the snow globe' },
    sizes: '2 articles',
    price: 235,
    oldPrice: 248,
    tag: 'new',
    images: ["images/box3snow.jpeg"],
    includes: [PACK_KITTY_ID, 'globe-hiver'],
    art: { kind: 'pack', ...BLUE },
  },
];

export const PACKS = PRODUCTS.filter((p) => p.category === 'packs');

export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);

/* Les photos d'un produit, toujours sous forme de liste.
   Pour ajouter des photos à un produit : mets plus de noms de fichiers dans
   son champ « images » (voir l'exemple du collier plus haut).
   Un produit qui garde encore une seule photo avec image: "images/xxx.jpg"
   fonctionne aussi : il est transformé en liste d'une seule photo. */
export function productImages(product) {
  if (!product) return [];
  if (Array.isArray(product.images)) return product.images.filter(Boolean);
  return product.image ? [product.image] : [];
}

/* Prix d'un pack composé : la somme des prix, sans réduction.
   Taha ne veut pas de réduction quand deux produits sont choisis séparément. */
export function composePackPrice(ids) {
  const sum = ids.reduce((total, id) => total + (getProduct(id)?.price || 0), 0);
  return sum;
}
