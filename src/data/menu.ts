/**
 * MENU DATA — edit this file to change the menu. It is the only place dishes live.
 *
 * ⚠ SAMPLE DATA — to be verified by the restaurant.
 * Prices, calories, allergens, ingredients and prep times are placeholders.
 * Check every allergen and calorie figure with your kitchen before opening.
 *
 * Photos: each item's `image` is a file name stem. The original photo lives in
 * photos-src/<image>.jpg; `npm run photos` exports the AVIF/WebP sizes into
 * public/images/dishes/. To replace a photo, overwrite that original and re-run it.
 * See PHOTO_CREDITS.md for sources and licences.
 */

export const IMAGE_SIZE = { width: 1200, height: 1200 }
export const IMAGE_WIDTHS = [480, 800, 1200]

export type CategoryId = 'burgers' | 'pizza' | 'pasta' | 'starters' | 'dolci'
export type Allergen = 'gluten' | 'dairy' | 'egg' | 'fish' | 'molluscs' | 'nuts' | 'soy' | 'sulphites'
export type SpiceLevel = 0 | 1 | 2 | 3

export interface SizeOption { id: string; label: string; priceDelta: number }
export interface ExtraOption { id: string; label: string; price: number }

export interface MenuItem {
  id: string
  name: string
  category: CategoryId
  description: string
  /** Base price in USD, for the first (default) size */
  price: number
  ingredients: string[]
  allergens: Allergen[]
  /** Approximate calories for the default size */
  calories: number
  spice: SpiceLevel
  vegetarian: boolean
  prepMinutes: number
  sizes: SizeOption[]
  extras: ExtraOption[]
  /** File name in /public/images/dishes/, without extension */
  image: string
  tag?: string
  signature?: boolean
  /** Optional 3D / AR model. Items without it show no AR button. */
  ar?: ArModel
}

export interface ArModel {
  /** Binary glTF, real-world scale in metres (used by Android and the on-page 3D view) */
  glb: string
  /** Optional Apple AR Quick Look file. If omitted, iOS builds one from the GLB on the fly. */
  usdz?: string
  /** Real size in centimetres, shown to the customer. Must match the model's scale. */
  dimensionsCm: { w: number; h: number; d: number }
  /** What the model is, so nobody mistakes a demo for the real dish */
  note: string
}

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  { id: 'burgers', label: 'Burgers', blurb: 'Smashed on the flat-top, finished with Italian pantry ingredients.' },
  { id: 'pizza', label: 'Pizza', blurb: 'Slow-proofed dough, baked fast in the wood oven.' },
  { id: 'pasta', label: 'Pasta', blurb: 'Simple sauces, cooked to order.' },
  { id: 'starters', label: 'Starters & sides', blurb: 'To share, or to keep.' },
  { id: 'dolci', label: 'Dolci & drinks', blurb: 'The sweet end of the table.' },
]

const burgerSizes: SizeOption[] = [
  { id: 'single', label: 'Single patty', priceDelta: 0 },
  { id: 'double', label: 'Double patty', priceDelta: 4.5 },
]
const pizzaSizes: SizeOption[] = [
  { id: 'm', label: 'Medium 10 in', priceDelta: 0 },
  { id: 'l', label: 'Large 14 in', priceDelta: 5 },
]
const pastaSizes: SizeOption[] = [
  { id: 'r', label: 'Regular', priceDelta: 0 },
  { id: 'l', label: 'Large', priceDelta: 3.5 },
]
const shareSizes: SizeOption[] = [
  { id: 's', label: 'Single', priceDelta: 0 },
  { id: 'share', label: 'To share', priceDelta: 4 },
]
const oneSize: SizeOption[] = [{ id: 'std', label: 'Standard', priceDelta: 0 }]

const pizzaExtras: ExtraOption[] = [
  { id: 'burrata', label: 'Burrata', price: 3.5 },
  { id: 'nduja', label: "’Nduja", price: 2.5 },
  { id: 'olives', label: 'Olives', price: 1 },
  { id: 'chili-oil', label: 'Chili oil', price: 0.5 },
]
const pastaExtras: ExtraOption[] = [
  { id: 'parmigiano', label: 'Extra parmigiano', price: 1.5 },
  { id: 'burrata', label: 'Burrata', price: 3.5 },
  { id: 'chili-oil', label: 'Chili oil', price: 0.5 },
]

export const MENU: MenuItem[] = [
  // ───────── Burgers
  {
    id: 'pancetta-cream-burger', name: 'Pancetta & Cream Burger', category: 'burgers',
    description: 'Beef patty on a whole-grain bun with crispy pancetta, caramelised onion, fresh greens and a pour of warm creamy cheese.',
    price: 15.5, ingredients: ['Whole-grain bun', 'Beef patty', 'Crispy pancetta', 'Caramelised onion', 'Creamy cheese sauce', 'Greens'],
    allergens: ['gluten', 'dairy', 'sulphites'], calories: 840, spice: 0, vegetarian: false, prepMinutes: 14,
    sizes: burgerSizes, image: 'pancetta-cream-burger',
    extras: [
      { id: 'bacon', label: 'Extra pancetta', price: 2 },
      { id: 'egg', label: 'Fried egg', price: 1.5 },
    ],
  },
  {
    id: 'diavolo-burger', name: 'Il Diavolo Burger', category: 'burgers', tag: 'Hot',
    description: 'A double beef patty glazed in a smoky chili sauce, with melted cheese, tomato and crisp lettuce on brioche. Bring water.',
    price: 15.5, ingredients: ['Brioche bun', 'Double beef patty', 'Chili glaze', 'Melted cheese', 'Tomato', 'Lettuce'],
    allergens: ['gluten', 'dairy', 'egg'], calories: 910, spice: 3, vegetarian: false, prepMinutes: 14,
    sizes: oneSize, image: 'diavolo-burger',
    extras: [
      { id: 'bacon', label: 'Crispy pancetta', price: 2 },
      { id: 'jalapeno', label: 'Pickled hot peppers', price: 1 },
      { id: 'egg', label: 'Fried egg', price: 1.5 },
    ],
  },
  {
    id: 'chicken-parmigiana-burger', name: 'Crispy Cutlet Burger', category: 'burgers',
    description: 'A crisp breaded cutlet with warm tomato relish, melted cheese and lettuce on a glossy brioche bun.',
    price: 14, ingredients: ['Brioche bun', 'Breaded cutlet', 'Tomato relish', 'Melted cheese', 'Lettuce'],
    allergens: ['gluten', 'dairy', 'egg'], calories: 790, spice: 0, vegetarian: false, prepMinutes: 13,
    sizes: oneSize, image: 'cutlet-burger',
    extras: [
      { id: 'cheese', label: 'Extra cheese', price: 1 },
      { id: 'egg', label: 'Fried egg', price: 1.5 },
    ],
  },
  {
    id: 'mushroom-cream-burger', name: 'Mushroom Cream Burger', category: 'burgers',
    description: 'Two smashed patties, melted white cheese and a heap of creamy mushroom sauce on a glossy brioche bun.',
    price: 17, ingredients: ['Brioche bun', 'Double beef patty', 'White cheese', 'Creamy mushroom sauce'],
    allergens: ['gluten', 'dairy', 'egg'], calories: 930, spice: 0, vegetarian: false, prepMinutes: 15,
    sizes: oneSize, image: 'mushroom-cream-burger',
    extras: [
      { id: 'bacon', label: 'Crispy pancetta', price: 2 },
      { id: 'egg', label: 'Fried egg', price: 1.5 },
    ],
  },
  {
    id: 'brace-burger', name: 'The Brace Classic', category: 'burgers', tag: 'Classic',
    description: 'A juicy beef patty with melted cheddar, pickles, tomato, red onion and lettuce on a toasted sesame bun.',
    price: 12.5, ingredients: ['Sesame bun', 'Beef patty', 'Cheddar', 'Pickles', 'Tomato', 'Red onion', 'Lettuce'],
    allergens: ['gluten', 'dairy', 'egg', 'sulphites'], calories: 760, spice: 0, vegetarian: false, prepMinutes: 12,
    sizes: burgerSizes, image: 'brace-burger',
    extras: [
      { id: 'bacon', label: 'Crispy pancetta', price: 2 },
      { id: 'cheese', label: 'Extra cheddar', price: 1 },
      { id: 'egg', label: 'Fried egg', price: 1.5 },
    ],
  },

  // ───────── Pizza
  {
    id: 'margherita', name: 'Margherita', category: 'pizza', tag: 'Vegetarian',
    description: 'San Marzano tomato, fior di latte mozzarella, basil and olive oil.',
    price: 13, ingredients: ['Pizza dough', 'San Marzano tomato', 'Fior di latte', 'Basil', 'Olive oil'],
    allergens: ['gluten', 'dairy'], calories: 780, spice: 0, vegetarian: true, prepMinutes: 12,
    sizes: pizzaSizes, extras: pizzaExtras, image: 'margherita',
  },
  {
    id: 'diavola', name: 'Diavola', category: 'pizza', tag: 'Spicy',
    description: 'Tomato, mozzarella, spicy salami and sliced jalapeño, baked until the edges char.',
    price: 15, ingredients: ['Pizza dough', 'Tomato', 'Mozzarella', 'Spicy salami', 'Jalapeño'],
    allergens: ['gluten', 'dairy'], calories: 880, spice: 2, vegetarian: false, prepMinutes: 12,
    sizes: pizzaSizes, extras: pizzaExtras, image: 'diavola',
  },
  {
    id: 'quattro-formaggi', name: 'Quattro Formaggi', category: 'pizza', tag: 'Vegetarian',
    description: 'Mozzarella, gorgonzola, fontina and parmigiano on a white base, with a little black pepper.',
    price: 16, ingredients: ['Pizza dough', 'Mozzarella', 'Gorgonzola', 'Fontina', 'Parmigiano', 'Black pepper'],
    allergens: ['gluten', 'dairy'], calories: 960, spice: 0, vegetarian: true, prepMinutes: 12,
    sizes: pizzaSizes, extras: pizzaExtras, image: 'quattro-formaggi',
  },
  {
    id: 'prosciutto-rucola', name: 'Prosciutto & Rucola', category: 'pizza',
    description: 'Tomato and mozzarella, topped after the bake with cured ham, rocket, black olives and shaved parmigiano.',
    price: 16.5, ingredients: ['Pizza dough', 'Tomato', 'Mozzarella', 'Prosciutto crudo', 'Rocket', 'Black olives', 'Parmigiano'],
    allergens: ['gluten', 'dairy'], calories: 850, spice: 0, vegetarian: false, prepMinutes: 13,
    sizes: pizzaSizes, extras: pizzaExtras, image: 'prosciutto-rucola',
  },
  {
    id: 'funghi-peperoni', name: 'Funghi & Peperoni', category: 'pizza',
    description: 'Mushrooms, red and yellow peppers and mozzarella on tomato, baked in the wood oven.',
    price: 15, ingredients: ['Pizza dough', 'Tomato', 'Mozzarella', 'Mushrooms', 'Red and yellow peppers'],
    allergens: ['gluten', 'dairy'], calories: 760, spice: 0, vegetarian: false, prepMinutes: 13,
    sizes: pizzaSizes, extras: pizzaExtras, image: 'funghi-peperoni',
  },

  // ───────── Pasta
  {
    id: 'spaghetti-pomodoro', name: 'Spaghetti al Pomodoro', category: 'pasta', tag: 'Vegetarian',
    description: 'Spaghetti in a slow-cooked tomato sauce with garlic, basil and good olive oil.',
    price: 12, ingredients: ['Spaghetti', 'San Marzano tomato', 'Garlic', 'Basil', 'Olive oil'],
    allergens: ['gluten'], calories: 620, spice: 0, vegetarian: true, prepMinutes: 11,
    sizes: pastaSizes, extras: pastaExtras, image: 'spaghetti-pomodoro',
  },
  {
    id: 'rigatoni-rosa', name: 'Rigatoni Rosa', category: 'pasta', tag: 'Vegetarian',
    description: 'Rigatoni in a rich, creamy tomato sauce, finished with parsley and grated parmigiano.',
    price: 13, ingredients: ['Rigatoni', 'Tomato', 'Cream', 'Parsley', 'Parmigiano'],
    allergens: ['gluten', 'dairy'], calories: 690, spice: 0, vegetarian: true, prepMinutes: 12,
    sizes: pastaSizes, extras: pastaExtras, image: 'rigatoni-rosa',
  },
  {
    id: 'tagliatelle-ragu', name: 'Tagliatelle al Ragù', category: 'pasta',
    description: 'Fresh egg tagliatelle with a beef and pork ragù that cooks slowly for hours, with parmigiano and thyme.',
    price: 15, ingredients: ['Egg tagliatelle', 'Beef', 'Pork', 'Tomato', 'Carrot', 'Celery', 'Parmigiano', 'Thyme'],
    allergens: ['gluten', 'egg', 'dairy', 'sulphites'], calories: 790, spice: 0, vegetarian: false, prepMinutes: 12,
    sizes: pastaSizes, extras: pastaExtras, image: 'tagliatelle-ragu',
  },
  {
    id: 'gnocchi-ragu', name: 'Gnocchi al Ragù', category: 'pasta',
    description: 'Soft potato gnocchi tossed in a slow-cooked meat ragù with parsley and parmigiano.',
    price: 14.5, ingredients: ['Potato gnocchi', 'Beef', 'Tomato', 'Parsley', 'Parmigiano'],
    allergens: ['gluten', 'dairy', 'egg', 'sulphites'], calories: 740, spice: 0, vegetarian: false, prepMinutes: 12,
    sizes: pastaSizes, extras: pastaExtras, image: 'gnocchi-ragu',
  },

  // ───────── Starters & sides
  {
    id: 'arancini', name: 'Arancini', category: 'starters', tag: 'Vegetarian',
    description: 'Crisp golden risotto balls with a melting cheese centre, finished with a cheese sauce, parmigiano and basil.',
    price: 8, ingredients: ['Risotto rice', 'Cheese', 'Breadcrumbs', 'Cheese sauce', 'Parmigiano', 'Basil'],
    allergens: ['gluten', 'dairy', 'egg'], calories: 420, spice: 0, vegetarian: true, prepMinutes: 10,
    sizes: [{ id: '3', label: '3 pieces', priceDelta: 0 }, { id: '5', label: '5 pieces', priceDelta: 4 }], image: 'arancini',
    extras: [{ id: 'dip', label: 'Extra cheese sauce', price: 0.75 }],
  },
  {
    id: 'caprese-burrata', name: 'Burrata Caprese', category: 'starters', tag: 'Vegetarian',
    description: 'Whole burrata with sweet cherry tomatoes, basil, black pepper and olive oil.',
    price: 11, ingredients: ['Burrata', 'Cherry tomatoes', 'Basil', 'Black pepper', 'Olive oil'],
    allergens: ['dairy'], calories: 460, spice: 0, vegetarian: true, prepMinutes: 6,
    sizes: oneSize, image: 'caprese-burrata',
    extras: [{ id: 'bread', label: 'Warm bread', price: 1.5 }],
  },
  {
    id: 'herb-fries', name: 'Herb Fries', category: 'starters', tag: 'Vegetarian',
    description: 'Thin, crisp fries tossed with fresh herbs and sea salt.',
    price: 5.5, ingredients: ['Potato', 'Herbs', 'Sea salt'],
    allergens: [], calories: 450, spice: 0, vegetarian: true, prepMinutes: 8,
    sizes: shareSizes, image: 'herb-fries',
    extras: [{ id: 'mayo', label: 'Truffle mayo', price: 1 }, { id: 'chili', label: 'Chili dip', price: 0.75 }],
  },
  {
    id: 'calamari-fritti', name: 'Calamari Fritti', category: 'starters',
    description: 'Lightly floured squid rings fried until crisp, with a sweet chili dip and a small salad.',
    price: 11.5, ingredients: ['Squid', 'Flour', 'Sweet chili dip', 'Mixed leaves'],
    allergens: ['molluscs', 'gluten'], calories: 510, spice: 1, vegetarian: false, prepMinutes: 10,
    sizes: oneSize, image: 'calamari-fritti',
    extras: [{ id: 'dip', label: 'Extra chili dip', price: 0.75 }],
  },

  // ───────── Dolci & drinks
  {
    id: 'tiramisu', name: 'Tiramisù', category: 'dolci', tag: 'Vegetarian',
    description: 'Espresso-soaked savoiardi layered with mascarpone cream and cocoa.',
    price: 7.5, ingredients: ['Savoiardi', 'Mascarpone', 'Espresso', 'Egg', 'Cocoa'],
    allergens: ['gluten', 'dairy', 'egg'], calories: 450, spice: 0, vegetarian: true, prepMinutes: 3,
    sizes: oneSize, image: 'tiramisu', extras: [],
  },
  {
    id: 'panna-cotta', name: 'Panna Cotta', category: 'dolci', tag: 'Vegetarian',
    description: 'Vanilla cream set until just wobbling, with a bright passion fruit sauce.',
    price: 7, ingredients: ['Cream', 'Vanilla', 'Passion fruit', 'Sugar'],
    allergens: ['dairy'], calories: 380, spice: 0, vegetarian: true, prepMinutes: 3,
    sizes: oneSize, image: 'panna-cotta', extras: [],
  },
  {
    id: 'affogato', name: 'Affogato', category: 'dolci', tag: 'Vegetarian',
    description: 'Gelato in a tall glass with a shot of hot espresso poured over it at the table.',
    price: 6.5, ingredients: ['Gelato', 'Espresso'],
    allergens: ['dairy', 'egg'], calories: 260, spice: 0, vegetarian: true, prepMinutes: 3,
    sizes: oneSize, image: 'affogato',
    extras: [{ id: 'amaretto', label: 'Amaretto shot', price: 3 }],
  },
  {
    id: 'limonata-erbe', name: 'Limonata alle Erbe', category: 'dolci', tag: 'Vegetarian',
    description: 'House lemonade with fresh herbs and sparkling water, served over ice with a lemon slice.',
    price: 4.5, ingredients: ['Lemon', 'Fresh herbs', 'Sugar', 'Sparkling water'],
    allergens: [], calories: 120, spice: 0, vegetarian: true, prepMinutes: 3,
    sizes: [{ id: 'reg', label: 'Regular 12\u00a0oz', priceDelta: 0 }, { id: 'lg', label: 'Large 18\u00a0oz', priceDelta: 1.5 }],
    image: 'limonata-erbe', extras: [],
    ar: {
      glb: `${import.meta.env.BASE_URL}models/limonata-erbe-v2.glb`,
      usdz: `${import.meta.env.BASE_URL}models/limonata-erbe-v2.usdz`,
      dimensionsCm: { w: 11.2, h: 17.7, d: 8.4 },
      note: 'Sample 3D model: a glass of sparkling lemonade with ice and a lemon slice, built from a reference image (glass about 15 cm tall). It is not a scan of the real drink.',
    },
  },
]

export const SIGNATURE_IDS = ['pancetta-cream-burger', 'diavolo-burger', 'quattro-formaggi', 'mushroom-cream-burger', 'tiramisu']

export const ALLERGEN_LABEL: Record<Allergen, string> = {
  gluten: 'Gluten', dairy: 'Milk', egg: 'Egg', fish: 'Fish', molluscs: 'Molluscs',
  nuts: 'Tree nuts', soy: 'Soy', sulphites: 'Sulphites',
}

/** Path stem of the exported photos: <stem>-480.avif, <stem>-800.webp, ... */
export const itemImage = (item: MenuItem) => `${import.meta.env.BASE_URL}images/dishes/${item.image}`
export const getItem = (id: string) => MENU.find((m) => m.id === id)
