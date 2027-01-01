export interface OvenGasMark {
  gasMark: string;
  fahrenheit: number;
  celsius: number;
  convectionC: number;
  description: string;
}

export const OVEN_GAS_MARKS: OvenGasMark[] = [
  { gasMark: '¼', fahrenheit: 225, celsius: 110, convectionC: 90, description: 'Very cool / slow' },
  { gasMark: '½', fahrenheit: 250, celsius: 120, convectionC: 100, description: 'Very slow' },
  { gasMark: '1', fahrenheit: 275, celsius: 135, convectionC: 120, description: 'Slow' },
  { gasMark: '2', fahrenheit: 300, celsius: 150, convectionC: 130, description: 'Slow / low' },
  { gasMark: '3', fahrenheit: 325, celsius: 165, convectionC: 145, description: 'Moderately slow' },
  { gasMark: '4', fahrenheit: 350, celsius: 175, convectionC: 160, description: 'Moderate (standard baking)' },
  { gasMark: '5', fahrenheit: 375, celsius: 190, convectionC: 170, description: 'Moderately hot' },
  { gasMark: '6', fahrenheit: 400, celsius: 205, convectionC: 185, description: 'Hot' },
  { gasMark: '7', fahrenheit: 425, celsius: 220, convectionC: 200, description: 'Very hot' },
  { gasMark: '8', fahrenheit: 450, celsius: 230, convectionC: 210, description: 'Very hot' },
  { gasMark: '9', fahrenheit: 475, celsius: 245, convectionC: 225, description: 'Extremely hot' },
  { gasMark: '10', fahrenheit: 500, celsius: 260, convectionC: 240, description: 'Extremely hot' },
];

export interface BakingPan {
  id: string;
  label: string;
  shape: 'round' | 'rect';
  /** Footprint dimensions in inches (width x length; diameter for round) */
  widthIn: number;
  lengthIn: number;
  /** Surface area in square inches */
  areaSqIn: number;
  /** Typical batter capacity in US cups */
  capacityCups: number;
  note: string;
}

export const BAKING_PANS: BakingPan[] = [
  {
    id: 'round-6',
    label: '6" Round Cake Pan',
    shape: 'round',
    widthIn: 6,
    lengthIn: 6,
    areaSqIn: Math.PI * 3 * 3,
    capacityCups: 4,
    note: 'Small layer cake or half batch',
  },
  {
    id: 'round-8',
    label: '8" Round Cake Pan',
    shape: 'round',
    widthIn: 8,
    lengthIn: 8,
    areaSqIn: Math.PI * 4 * 4,
    capacityCups: 6,
    note: 'Classic standard cake pan',
  },
  {
    id: 'round-9',
    label: '9" Round Cake Pan',
    shape: 'round',
    widthIn: 9,
    lengthIn: 9,
    areaSqIn: Math.PI * 4.5 * 4.5,
    capacityCups: 8,
    note: '27% larger area than 8" round',
  },
  {
    id: 'round-10',
    label: '10" Round Cake Pan',
    shape: 'round',
    widthIn: 10,
    lengthIn: 10,
    areaSqIn: Math.PI * 5 * 5,
    capacityCups: 11,
    note: 'Large celebration cake',
  },
  {
    id: 'square-8',
    label: '8×8" Square Pan',
    shape: 'rect',
    widthIn: 8,
    lengthIn: 8,
    areaSqIn: 64,
    capacityCups: 8,
    note: 'Brownies & bar cookies',
  },
  {
    id: 'square-9',
    label: '9×9" Square Pan',
    shape: 'rect',
    widthIn: 9,
    lengthIn: 9,
    areaSqIn: 81,
    capacityCups: 10,
    note: 'Larger brownie or blondie batch',
  },
  {
    id: 'rect-9x13',
    label: '9×13" Sheet / Casserole',
    shape: 'rect',
    widthIn: 9,
    lengthIn: 13,
    areaSqIn: 117,
    capacityCups: 14,
    note: 'Matches roughly two 9" rounds',
  },
  {
    id: 'loaf-8x4',
    label: '8.5×4.5" Loaf Pan',
    shape: 'rect',
    widthIn: 4.5,
    lengthIn: 8.5,
    areaSqIn: 38.25,
    capacityCups: 6,
    note: 'Standard banana bread / pound cake',
  },
  {
    id: 'loaf-9x5',
    label: '9×5" Loaf Pan',
    shape: 'rect',
    widthIn: 5,
    lengthIn: 9,
    areaSqIn: 45,
    capacityCups: 8,
    note: 'Large sandwich loaf pan',
  },
  {
    id: 'springform-9',
    label: '9" Springform Pan',
    shape: 'round',
    widthIn: 9,
    lengthIn: 9,
    areaSqIn: Math.PI * 4.5 * 4.5,
    capacityCups: 10,
    note: 'Cheesecakes & deep tortes',
  },
  {
    id: 'bundt-10',
    label: '10" Bundt Pan',
    shape: 'round',
    widthIn: 10,
    lengthIn: 10,
    areaSqIn: 78.5,
    capacityCups: 12,
    note: 'High-wall tube cake pan',
  },
  {
    id: 'muffin-12',
    label: '12-Cup Muffin Tin',
    shape: 'rect',
    widthIn: 10.5,
    lengthIn: 13.75,
    areaSqIn: 76,
    capacityCups: 6,
    note: 'About ⅓–½ cup batter per well',
  },
];

export interface BakerPreset {
  id: string;
  label: string;
  rows: Array<{ id: string; name: string; grams: number; isFlour?: boolean; isLiquid?: boolean }>;
}

export const BAKER_PRESETS: BakerPreset[] = [
  {
    id: 'sourdough',
    label: 'Country Sourdough',
    rows: [
      { id: 'f1', name: 'Bread Flour', grams: 450, isFlour: true },
      { id: 'f2', name: 'Whole Wheat Flour', grams: 50, isFlour: true },
      { id: 'w1', name: 'Water', grams: 375, isLiquid: true },
      { id: 'l1', name: 'Active Levain (100% hydr.)', grams: 100 },
      { id: 's1', name: 'Fine Sea Salt', grams: 10 },
    ],
  },
  {
    id: 'pizza',
    label: 'Neapolitan Pizza',
    rows: [
      { id: 'f1', name: '00 / Bread Flour', grams: 500, isFlour: true },
      { id: 'w1', name: 'Water', grams: 325, isLiquid: true },
      { id: 's1', name: 'Sea Salt', grams: 14 },
      { id: 'y1', name: 'Instant Yeast', grams: 1.5 },
    ],
  },
  {
    id: 'sandwich',
    label: 'Sandwich Bread',
    rows: [
      { id: 'f1', name: 'All-Purpose Flour', grams: 500, isFlour: true },
      { id: 'w1', name: 'Warm Milk', grams: 315, isLiquid: true },
      { id: 'b1', name: 'Unsalted Butter', grams: 45 },
      { id: 'su1', name: 'Sugar / Honey', grams: 30 },
      { id: 's1', name: 'Salt', grams: 10 },
      { id: 'y1', name: 'Instant Yeast', grams: 7 },
    ],
  },
  {
    id: 'brioche',
    label: 'Rich Brioche',
    rows: [
      { id: 'f1', name: 'Bread Flour', grams: 500, isFlour: true },
      { id: 'w1', name: 'Eggs (whole)', grams: 250, isLiquid: true },
      { id: 'w2', name: 'Milk', grams: 50, isLiquid: true },
      { id: 'b1', name: 'Softened Butter', grams: 250 },
      { id: 'su1', name: 'Granulated Sugar', grams: 60 },
      { id: 's1', name: 'Salt', grams: 10 },
      { id: 'y1', name: 'Instant Yeast', grams: 7 },
    ],
  },
];

export interface BakingSubstitution {
  ingredient: string;
  amount: string;
  substitute: string;
  notes: string;
}

export const BAKING_SUBSTITUTIONS: BakingSubstitution[] = [
  {
    ingredient: 'Buttermilk',
    amount: '1 cup (242 g)',
    substitute: '1 tbsp lemon juice or white vinegar + milk to 1 cup',
    notes: 'Let sit 5–10 minutes until lightly curdled.',
  },
  {
    ingredient: 'Cake Flour',
    amount: '1 cup (114 g)',
    substitute: '1 cup all-purpose flour minus 2 tbsp + 2 tbsp cornstarch',
    notes: 'Sift twice together for an even, tender crumb.',
  },
  {
    ingredient: 'Brown Sugar (Light)',
    amount: '1 cup packed (213 g)',
    substitute: '1 cup granulated sugar (200 g) + 1 tbsp molasses',
    notes: 'Use 2 tbsp molasses for dark brown sugar.',
  },
  {
    ingredient: 'Self-Rising Flour',
    amount: '1 cup (120 g)',
    substitute: '1 cup AP flour + 1½ tsp baking powder + ¼ tsp fine salt',
    notes: 'Whisk thoroughly before adding liquids.',
  },
  {
    ingredient: 'Baking Powder',
    amount: '1 tsp (4 g)',
    substitute: '¼ tsp baking soda + ½ tsp cream of tartar',
    notes: 'Use immediately; reacts as soon as it gets wet.',
  },
  {
    ingredient: 'Cornstarch (thickener)',
    amount: '1 tbsp (8 g)',
    substitute: '2 tbsp all-purpose flour (15 g)',
    notes: 'Cook 1–2 minutes longer to remove raw flour taste.',
  },
  {
    ingredient: 'Heavy Cream',
    amount: '1 cup (238 g)',
    substitute: '¾ cup whole milk + ¼ cup melted unsalted butter',
    notes: 'Best for baking/sauces; will not whip to stiff peaks.',
  },
  {
    ingredient: 'Sour Cream',
    amount: '1 cup (227 g)',
    substitute: '1 cup full-fat plain Greek yogurt (245 g)',
    notes: 'Nearly identical tang, moisture, and protein structure.',
  },
  {
    ingredient: 'Unsweetened Chocolate',
    amount: '1 oz (28 g)',
    substitute: '3 tbsp cocoa powder (16 g) + 1 tbsp butter or oil',
    notes: 'Keep liquid ratios steady in brownies and cakes.',
  },
  {
    ingredient: 'Egg (binding)',
    amount: '1 large egg (50 g)',
    substitute: '1 tbsp ground flaxseed + 3 tbsp water',
    notes: 'Rest 5 minutes until gelled; ideal for muffins & cookies.',
  },
];
