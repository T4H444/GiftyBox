# GiftyBox — boutique en ligne (site statique)

Boutique one-page : mugs, Hello Kitty, boules à neige, makeup et packs.
Pas de serveur, pas de base de données, pas de paiement en ligne.
La commande arrive sur **WhatsApp**, le client paie **à la livraison**.
Domaine : **https://giftybox.store**

---

## 1. Lancer le site

Il faut Node.js 20 ou plus récent.

```bash
npm install
npm run dev
```

Le site s'ouvre sur `http://127.0.0.1:5173`.

Pour faire la version finale (le dossier `dist/`) :

```bash
npm run build
npm run preview
```

`dist/` doit être servi par un hébergeur ou par `npm run preview` : un double-clic sur `dist/index.html` ne charge pas les modules JavaScript (le navigateur bloque les fichiers locaux).

---

## 2. Changer les produits et les prix

Tout est dans **`src/data.js`**. Le fichier est commenté en français : le bloc
en haut explique chaque champ, et chaque produit a un commentaire au-dessus.
Un produit ressemble à ça :

```js
{
  id: 'mug-framboise',              // identifiant unique, ne pas changer après publication
  category: 'mugs',                 // mugs | kitty | globes | makeup | packs
  name: { fr: 'Mug Cœur Framboise', en: 'Raspberry Heart Mug' },
  desc: { fr: 'Céramique brillante · cœur doré', en: 'Glossy ceramic · gold heart' },
  sizes: '35 cl',
  price: 79,                        // prix en dirhams
  oldPrice: 99,                     // optionnel : ancien prix barré
  tag: 'best',                      // 'new', 'best' ou rien
  images: [],                       // liste vide = illustration, ou ["images/xxx.jpg"]
  art: { kind: 'mug', from: '#ffe1ee', to: '#ffb3d4', accent: '#ff4f9e' },
},
```

- **Ajouter un produit** : copie un bloc, change `id`, le nom, le prix.
- **Supprimer un produit** : supprime son bloc. S'il est dans un pack, retire aussi son `id` de `includes`.
- **Badge** : `tag: 'new'` (Nouveau) ou `tag: 'best'` (Best-seller). Enlève la ligne pour aucun badge.
- **Ancien prix** (prix barré) : ajoute `oldPrice: 249` au produit.
- **Illustrations** : elles sont dessinées en SVG dans `src/art.js` (`kind`: `mug`, `kitty`, `globe`, `gloss`, `liner`, `palette`, `makeup`, `pack`). Change `from`, `to`, `accent` pour la couleur de fond et la couleur d'accent.

### Comment changer les photos d'un produit

1. Copie tes photos dans le dossier **`public/images/`** (il existe déjà, avec un `lire-moi.txt`).
   Exemple : `public/images/mug-framboise.jpg`. Format conseillé : carré, 800×800 px.
2. Ouvre **`src/data.js`** et trouve le produit (une ligne `// Photo : ...` est juste au-dessus).
3. Remplace `images: [],` par la liste des photos, **sans** « public/ » :

```js
images: ["images/mug-framboise.jpg"],
```

Pour plusieurs photos, mets plusieurs noms dans la liste. La première est la photo
de la carte ; les autres s'affichent en petites vignettes quand on clique sur le
produit :

```js
images: ["images/collier-1.jpg", "images/collier-2.jpg", "images/collier-3.jpg"],
```

4. Enregistre : la photo remplace l'illustration. Pour revenir à l'illustration, remets `images: []`.

Si la photo ne s'affiche pas : vérifie l'orthographe exacte du nom du fichier
(majuscules comprises) et que le chemin commence bien par `images/`.

### Stock limité (facultatif)

Un produit sans champ `stock` est toujours disponible. Pour limiter les pièces :

```js
stock: 4,   // 4 pièces seulement
```

La carte affiche alors « Plus que 4 en stock », le nombre descend quand le panier
se remplit, et le panier bloque la quantité à 4. À zéro, la carte affiche
« Épuisé » et le bouton Ajouter se désactive.

Le collier utilise les vraies photos `public/images/collier-portee.jpg` (portée
sur un cou) puis `collier-1.jpg` à `collier-4.jpg`. `collier-portee.jpg` est la
photo principale de la carte ; les quatre autres s'affichent en vignettes dans
la fiche produit.

### Comment changer un prix

1. Ouvre **`src/data.js`**.
2. Cherche le produit par son nom (Ctrl+F : `name: { fr:` ou une partie du nom).
3. Change la ligne `price:` — un nombre seulement, sans « DH » ni espace :

```js
price: 89,        // 89 DH
```

4. Enregistre. Le prix change dans la boutique, dans le panier et dans le message WhatsApp.

Pour un produit en promotion, ajoute aussi `oldPrice:` (l'ancien prix, barré) :

```js
price: 69,
oldPrice: 89,
```

Les prix des packs sont écrits à la main dans le même fichier. Garde-les cohérents
avec le composeur, qui applique **−15 %** (`composePackPrice`, en bas de `src/data.js` :
change `0.85` pour une autre remise).

### Packs

Les packs sont aussi des produits (`category: 'packs'`) et restent dans le même tableau.
**Chaque pack contient toujours la figurine Hello Kitty** (`PACK_KITTY_ID`), plus un
seul article au choix : un mug, un maquillage ou une boule à neige.
Le champ `includes` liste les `id` contenus, `oldPrice` affiche l'ancien prix.
Le composeur « Compose ton pack » suit la même règle : Hello Kitty est affichée
« Inclus », et le client choisit un seul 2e article.

### Où sont les textes et les couleurs

- **Textes** : `src/i18n.js` (blocs `fr` et `en`).
- **Couleurs** : `src/style.css`, bloc `:root` en haut (`--pink`, `--blue`, `--ink`...).
- **Structure de la page** : `index.html` (commentaire explicatif tout en haut).

### Livraison

La livraison est **toujours gratuite** : son coût est déjà compris dans le prix des produits.
Aucun frais n'est ajouté au panier ni dans le message WhatsApp. Le total est la somme des articles.

Toujours dans `src/data.js`, en haut :

```js
export const SHOP = {
  name: 'GiftyBox',
  whatsapp: '212688599468',   // numéro WhatsApp de la boutique
  instagram: 'https://www.instagram.com/gifty___box/',
  tiktok: 'https://www.tiktok.com/@urfavorite_accessories',
  city: 'Casablanca',
  currency: 'DH',
};
```

Le texte « Livraison gratuite » est dans `src/i18n.js` (clé `cart.freeBanner`, `hero.point1`, `footer.deliveryText`).

---

## 3. Changer le numéro WhatsApp (important)

Dans **`src/data.js`**, ligne `whatsapp` :

```js
whatsapp: '212688599468', // format international, sans + ni espaces
```

C'est le numéro réel de la boutique : **+212 688-599468**.
Exemple de conversion : `06 12 34 56 78` devient `212612345678`.
C'est ce numéro qui reçoit les commandes et qui s'affiche dans le pied de page (format `+212 688-599468`, calculé automatiquement).
Change aussi `instagram` juste en dessous.

---

## 4. Textes FR / EN

Les textes sont dans **`src/i18n.js`** (deux blocs : `fr` et `en`).
Le bouton FR/EN du menu change la langue et garde le choix en mémoire.
Si tu ne veux que le français, tu peux retirer le bouton `.lang` dans `index.html` ; les textes français restent.

---

## 5. Logo, curseurs et réseaux sociaux

### Le logo

Deux images viennent du même fichier fourni par le propriétaire :

- **`public/images/logo-header.png`** : le mot « Gifty Box » seul, fond transparent,
  utilisé dans le menu (hauteur 52 px, 40 px sur mobile) ;
- **`public/images/logo.png`** : le logo complet (papillons, boîte, nom), posé sur
  un petit carton crème dans le pied de page (hauteur 118 px).

Pour changer le logo : remplace ces deux fichiers en gardant les mêmes noms.
L'attribut `alt` reste « GiftyBox ». La hauteur se règle dans `src/style.css`
(`.logo__img` pour le menu, `.logo__full` pour le pied de page).

### Les curseurs

- `public/images/cursor.png` : curseur normal (Hello Kitty) ;
- `public/images/cursor-hover.png` : curseur sur les liens et boutons (tasse).

Ils sont déclarés en haut de `src/style.css`, section « CURSEURS ».
Le point de clic est réglé par `4 4`. Le `auto` / `pointer` à la fin est un
secours : si une image manque, le curseur normal revient.
Les champs du formulaire gardent le curseur texte.

### Les réseaux sociaux

Les deux icônes (Instagram et TikTok) sont dans le menu et dans le pied de page.
Les adresses sont dans `src/data.js` (`instagram` et `tiktok`) et s'appliquent
partout automatiquement :

- Instagram : https://www.instagram.com/gifty___box/
- TikTok : https://www.tiktok.com/@urfavorite_accessories

## 6. Nom du site, domaine et partage

- Le nom **GiftyBox** est dans `index.html` (logo, pied de page, ticket) et dans `src/i18n.js` (titre de page, messages WhatsApp).
- L'adresse du site est dans `index.html` : `<link rel="canonical">`, `og:site_name`, `og:title` et `og:url` pointent vers `https://giftybox.store/`. Si le domaine change, change ces quatre lignes.
- `vite.config.js` utilise `base: './'` : les chemins sont relatifs, donc le site marche à la racine du domaine **et** dans un sous-dossier GitHub Pages (`/GiftyBox/`).
- `og:image` n'est pas encore défini. Pour une belle vignette sur WhatsApp et Instagram, ajoute une image carrée de 1200×1200 px dans `public/` puis une ligne `<meta property="og:image" content="https://giftybox.store/og-image.jpg" />` dans `index.html`.

---

## 7. Mettre le site en ligne (GitHub Pages)

Le site est 100 % statique et le dépôt GitHub est prêt : un workflow construit
et publie le site tout seul à chaque `push` sur `main`.

### Ce que tu dois faire toi-même (une seule fois)

1. **Pousser le code** sur GitHub avec ton compte :

```bash
git add .
git commit -m "Premier envoi du site"
git branch -M main
git remote add origin https://github.com/T4H444/GiftyBox.git
git push -u origin main
```

2. Dans le dépôt GitHub : **Settings → Pages → Build and deployment → Source**,
   choisis **GitHub Actions**. Le site se publie ensuite à
   `https://t4h444.github.io/GiftyBox/` à chaque envoi (onglet **Actions** pour
   voir la construction).

### Domaine giftybox.store

Le fichier **`public/CNAME`** contient `giftybox.store`. Ce fichier dit à GitHub
Pages quel domaine ouvrir : il est copié dans `dist/` au build, donc ne le
supprime pas.

Chez ton fournisseur de domaine, ajoute ces enregistrements DNS :

| Type | Nom | Valeur |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `t4h444.github.io` |

Quand le DNS est en place, retourne dans **Settings → Pages** et coche
**Enforce HTTPS**. GitHub crée le certificat tout seul (quelques minutes à
quelques heures).

Après la mise en ligne, teste une commande complète toi-même : le lien WhatsApp
doit ouvrir une conversation avec ton numéro.

Le fichier **`.github/workflows/deploy.yml`** fait : installation de Node 20,
`npm ci` (ou `npm install` s'il n'y a pas de `package-lock.json`), `npm run build`,
puis envoi du dossier `dist/` sur GitHub Pages.

---

## 8. Comment changer le hero 3D

Le hero affiche le modèle **`public/models/hello-kitty.glb`** (4,5 Mo), chargé avec
`GLTFLoader`. La taille, le centrage et la distance de caméra sont calculés
automatiquement : le cadrage reste bon sur ordinateur et sur mobile.

- **Changer le modèle** : remplace le fichier en gardant le même nom, ou change
  la ligne `MODEL_URL` en haut de `src/hero3d.js`.
- **Taille dans la scène** : constante `MODEL_HEIGHT` (`2.15`).
- **Couleurs** : si un matériau arrive gris et sans texture, le code lui donne
  une couleur (corps blanc, détails roses). Change `CUTE_WHITE` et `CUTE_PINK`.
- **Si le fichier ne charge pas** : un mug dessiné en géométrie prend le relais.
- **Crédit** : modèle « Hello Kitty sanrio new version (3D Rigged) » de RIK Cyprus,
  licence CC-BY-4.0. Garde ce crédit visible si tu publies le modèle.

Le reste de `src/hero3d.js` gère les lumières, l'ombre de contact, la rotation,
le fondu au scroll et la pause hors écran. Les réglages utiles :

- vitesse de rotation : `spinner.rotation.y -= dt * 0.4;`
- fondu / montée / échelle au scroll : fonction `fade()` (`out * 2.1`, `out * 0.42`).
- couleurs : `shellMat`, `liquidMat`, `heartMat`…

Le rendu s'arrête quand la scène sort de l'écran, et reste statique si le visiteur a activé « réduire les animations ». Sans WebGL, une illustration SVG s'affiche à la place.

---

## 9. Structure

```
index.html          page complète (sections, formulaire, panier, balises de partage)
src/data.js         PRODUITS + PACKS + réglages boutique  ← à éditer
src/i18n.js         traductions FR / EN
src/art.js          illustrations SVG générées
src/cart.js         panier + localStorage
src/hero3d.js       scène three.js du hero
src/main.js         logique (render, filtres, composeur, WhatsApp)
src/style.css       styles
```

Le panier est gardé dans le navigateur (`localStorage`), il survit au rechargement.
Aucune commande n'est envoyée automatiquement : le client appuie lui-même sur « Envoyer » dans WhatsApp.
