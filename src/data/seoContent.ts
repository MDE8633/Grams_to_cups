export interface FaqItem {
  question: string;
  answer: string;
}

export interface QuickPreset {
  label: string;
  grams?: number;
  cups?: number;
  ingredientId: string;
  standardId?: 'us' | 'metric' | 'us_legal' | 'uk';
}

export interface IngredientHubLink {
  id: string;
  label: string;
  queryLabel: string;
  defaultGrams: number;
  summary: string;
}

export const QUICK_PRESETS: QuickPreset[] = [
  { label: '100g flour', grams: 100, ingredientId: 'all-purpose-flour' },
  { label: '200g flour', grams: 200, ingredientId: 'all-purpose-flour' },
  { label: '200g sugar', grams: 200, ingredientId: 'granulated-sugar' },
  { label: '250g butter', grams: 250, ingredientId: 'unsalted-butter' },
  { label: '150g flour', grams: 150, ingredientId: 'all-purpose-flour' },
  { label: '100g oats', grams: 100, ingredientId: 'rolled-oats' },
  { label: '250g milk', grams: 250, ingredientId: 'milk-whole' },
  { label: '50g cocoa', grams: 50, ingredientId: 'cocoa-powder' },
  { label: '100g brown sugar', grams: 100, ingredientId: 'brown-sugar-packed' },
];

export const POPULAR_INGREDIENT_HUBS: IngredientHubLink[] = [
  {
    id: 'all-purpose-flour',
    label: 'All-Purpose Flour',
    queryLabel: 'Flour grams to cups',
    defaultGrams: 120,
    summary: '1 US cup = 120 g (spooned & leveled)',
  },
  {
    id: 'granulated-sugar',
    label: 'Granulated Sugar',
    queryLabel: 'Sugar grams to cups',
    defaultGrams: 200,
    summary: '1 US cup = 200 g exact',
  },
  {
    id: 'unsalted-butter',
    label: 'Butter',
    queryLabel: 'Butter grams to cups',
    defaultGrams: 227,
    summary: '1 US cup = 227 g (2 sticks)',
  },
  {
    id: 'brown-sugar-packed',
    label: 'Brown Sugar',
    queryLabel: 'Brown sugar grams to cups',
    defaultGrams: 213,
    summary: '1 US cup packed = 213 g',
  },
  {
    id: 'powdered-sugar',
    label: 'Powdered Sugar',
    queryLabel: 'Icing sugar grams to cups',
    defaultGrams: 120,
    summary: '1 US cup unsifted = 120 g',
  },
  {
    id: 'rolled-oats',
    label: 'Rolled Oats',
    queryLabel: 'Oats grams to cups',
    defaultGrams: 90,
    summary: '1 US cup dry = 90 g',
  },
  {
    id: 'milk-whole',
    label: 'Whole Milk',
    queryLabel: 'Milk grams to cups',
    defaultGrams: 244,
    summary: '1 US cup = 244 g (237 mL)',
  },
  {
    id: 'water',
    label: 'Water',
    queryLabel: 'Water grams to cups',
    defaultGrams: 237,
    summary: '1 US cup = 236.6 g (1.0 g/mL)',
  },
  {
    id: 'cocoa-powder',
    label: 'Cocoa Powder',
    queryLabel: 'Cocoa grams to cups',
    defaultGrams: 84,
    summary: '1 US cup unsweetened = 84 g',
  },
  {
    id: 'honey',
    label: 'Honey',
    queryLabel: 'Honey grams to cups',
    defaultGrams: 340,
    summary: '1 US cup = 340 g (dense liquid)',
  },
  {
    id: 'white-rice-uncooked',
    label: 'White Rice (Dry)',
    queryLabel: 'Rice grams to cups',
    defaultGrams: 185,
    summary: '1 US cup uncooked = 185 g',
  },
  {
    id: 'olive-oil',
    label: 'Olive Oil',
    queryLabel: 'Olive oil grams to cups',
    defaultGrams: 216,
    summary: '1 US cup = 216 g (0.91 g/mL)',
  },
];

export const POPULAR_MATRIX_GRAMS = [50, 100, 120, 150, 200, 250, 300, 500];

export const POPULAR_MATRIX_INGREDIENTS = [
  'all-purpose-flour',
  'granulated-sugar',
  'brown-sugar-packed',
  'powdered-sugar',
  'unsalted-butter',
  'milk-whole',
  'water',
  'rolled-oats',
  'white-rice-uncooked',
  'cocoa-powder',
  'honey',
  'olive-oil',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How many cups is 100 grams?',
    answer:
      'The number of cups in 100 grams depends entirely on ingredient density. In US Customary cups (236.59 mL): 100g of all-purpose flour is about 0.83 cups (¾ cup + 1⅓ tbsp), 100g of granulated sugar is 0.50 cups (½ cup), 100g of butter is 0.44 cups (7 tbsp), 100g of rolled oats is 1.11 cups, and 100g of water is 0.42 cups.',
  },
  {
    question: 'How many grams are in 1 cup of all-purpose flour?',
    answer:
      'One US cup of spooned-and-leveled all-purpose flour weighs 120 grams, which matches the King Arthur Baking standard. If you scoop straight out of the flour bag without fluffing, compaction easily pushes the weight to 140–155 grams per cup—enough extra flour to turn cakes dry and cookies crumbly.',
  },
  {
    question: 'How many cups is 200 grams of flour?',
    answer:
      'Using the standard spooned-and-leveled weight of 120g per US cup, 200 grams of all-purpose flour equals 1.67 US cups (1⅔ cups). In Metric cups (250 mL), 200g of flour equals roughly 1.58 cups, and if your flour is densely scooped (142g/cup), 200g is about 1.41 US cups.',
  },
  {
    question: 'How many cups is 500 grams of flour?',
    answer:
      '500 grams of spooned-and-leveled all-purpose flour equals approximately 4.17 US cups (4 cups + 2⅔ tbsp), or about 3.94 Metric cups (250 mL). For bread flour (127g per US cup), 500g equals roughly 3.94 US cups.',
  },
  {
    question: 'How many cups is 200 grams of sugar?',
    answer:
      '200 grams of granulated white sugar equals exactly 1 US customary cup. For firmly packed brown sugar, 200 grams is roughly 0.94 cups (just shy of 1 full cup). For unsifted powdered (icing) sugar, 200 grams is about 1⅔ cups because the fine crystals trap more air.',
  },
  {
    question: 'Is 250 grams always equal to 1 cup?',
    answer:
      'No. 250 grams equals 1 Metric cup (250 mL) only for water and thin liquids whose density is close to 1.0 g/mL. Because dry baking ingredients vary wildly in weight, 250g of flour is over 2 US cups, 250g of rolled oats is nearly 2¾ cups, and 250g of honey is only ¾ cup.',
  },
  {
    question: 'How many grams is 1 cup of butter?',
    answer:
      'One US cup of unsalted or salted butter weighs 227 grams (equivalent to 2 standard US butter sticks, 8 ounces, or 16 tablespoons). Half a cup (1 stick) weighs 113.5 grams, and a single tablespoon of butter weighs 14.2 grams.',
  },
  {
    question: 'What is the difference between a US cup, Metric cup, and UK cup?',
    answer:
      'A US Customary cup holds 236.59 mL (8 US fluid ounces). A US Legal cup—used on FDA nutrition panels—holds 240 mL. A Metric cup (used across Australia, Canada, New Zealand, and South Africa) holds exactly 250 mL. A traditional UK Imperial cup holds 284.13 mL (10 imperial fluid ounces), making it 20% larger than a US cup.',
  },
  {
    question: 'How do you convert grams to cups mathematically?',
    answer:
      'Use the universal density formula: Cups = Grams ÷ (Cup Volume in mL × Ingredient Density in g/mL). For example, 180g of milk (density ~1.031 g/mL) in a US cup (236.59 mL) equals 180 ÷ (236.59 × 1.031) = 0.74 US cups.',
  },
  {
    question: 'Why should bakers weigh in grams instead of measuring by cups?',
    answer:
      'Grams measure exact mass every single time regardless of humidity, settling, or how firmly an ingredient is packed. In blind kitchen tests, different bakers scooping "1 cup of flour" can vary by 25 to 35 grams, whereas 120 grams on a digital scale is always identical.',
  },
];
