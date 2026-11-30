export type WasteCategoryId = 'wet' | 'dry' | 'hazardous' | 'biomedical';

export interface WasteCategoryInfo {
  id: WasteCategoryId;
  title: string;
  binColor: string;
  summary: string;
  prepTip: string;
  examples: string[];
}

export interface HouseholdWasteItem {
  item: string;
  category: WasteCategoryId;
  bin: string;
  tip: string;
  keywords: string[];
}

export const WASTE_CATEGORIES: WasteCategoryInfo[] = [
  {
    id: 'wet',
    title: 'Wet Waste (Green / Organic)',
    binColor: 'Green Bin',
    summary: 'All biodegradable kitchen, food, and garden waste that can be composted.',
    prepTip: 'Drain excess liquid/gravy before placing in the green bin. Do not line with plastic bags.',
    examples: [
      'Cooked food, rice, roti, dal, curry & leftovers',
      'Vegetable & fruit peels, cores, seeds & stems',
      'Tea leaves, paper tea bags (without staples) & coffee grounds',
      'Eggshells, meat, fish & chicken bones',
      'Spoiled milk, curd, paneer & bread',
      'Pooja flowers, garlands & banana leaves',
      'Garden trimmings, dry leaves & grass',
      'Food-soiled paper napkins & greasy pizza box lids',
    ],
  },
  {
    id: 'dry',
    title: 'Dry Waste (Blue / Recyclable)',
    binColor: 'Blue Bin',
    summary: 'Clean, dry paper, plastics, metals, glass, and packaging sent to Dry Waste Collection Centres (DWCC).',
    prepTip: 'Rinse food containers, milk packets, and bottles, and dry them so they do not contaminate paper.',
    examples: [
      'Milk packets, curd pouches & oil pouches (rinsed & dried)',
      'PET water/soda bottles, shampoo & detergent bottles',
      'Food delivery boxes, plastic tubs & lids (rinsed)',
      'Chips, biscuit, chocolate & noodle wrappers (MLPs)',
      'Tetra Paks (juice/milk cartons — flattened)',
      'Newspapers, magazines, notebooks & cardboard/courier boxes',
      'Aluminium foil, food tins, soda cans & metal caps',
      'Glass bottles & jam/pickle jars (intact)',
      'Thermocol/styrofoam packaging & bubble wrap',
      'Old clothes, torn rags, belts & worn-out footwear (clean)',
    ],
  },
  {
    id: 'hazardous',
    title: 'Domestic Hazardous & E-Waste',
    binColor: 'Red / Separate Bag',
    summary: 'Toxic, flammable, or electronic items that harm sanitation workers and groundwater.',
    prepTip: 'Never mix into Wet or Dry bins. Store in a separate labelled box/bag for special collection or DWCC drop-off.',
    examples: [
      'AA/AAA batteries, button cells & power banks',
      'Broken CFLs, LED bulbs & tube lights (wrap in newspaper)',
      'Phone chargers, cables, earphones & broken gadgets',
      'Paint cans, varnish, thinner, glue & adhesives',
      'Mosquito liquid refills, coils & aerosol/deo spray cans',
      'Toilet cleaner, bleach, acid & drain cleaner bottles',
      'Nail polish, nail polish remover & hair dye bottles',
      'Pesticides, rat poison & chemical sprays',
      'Mercury thermometers & lighters',
    ],
  },
  {
    id: 'biomedical',
    title: 'Sanitary & Biomedical Waste',
    binColor: 'Red / Marked Paper Wrap',
    summary: 'Hygiene and medical waste requiring safe wrapping to protect waste collectors.',
    prepTip: 'Wrap securely in newspaper or a marked paper pouch (with a red dot/cross) before handing over.',
    examples: [
      'Sanitary pads, tampons & panty liners',
      'Baby & adult diapers',
      'Used face masks, disposable gloves & tissues',
      'Bandages, gauze, cotton swabs & earbuds',
      'Syringes, needles & lancets (in a puncture-proof bottle/box)',
      'Razor blades & shaving cartridges (wrapped in paper/cardboard)',
      'Expired or unused medicines, syrups & blister strips',
      'Pet litter & animal waste (wrapped)',
    ],
  },
];

export const HOUSEHOLD_WASTE_ITEMS: HouseholdWasteItem[] = [
  // Wet Waste
  {
    item: 'Cooked Food, Rice, Roti & Curry Leftovers',
    category: 'wet',
    bin: 'Wet Waste (Green Bin)',
    tip: 'Drain watery gravy first and put solids in the green bin for composting.',
    keywords: ['cooked', 'rice', 'roti', 'chapati', 'dal', 'curry', 'leftover', 'food', 'sambar', 'idli', 'dosa'],
  },
  {
    item: 'Fruit & Vegetable Peels',
    category: 'wet',
    bin: 'Wet Waste (Green Bin)',
    tip: 'Great for composting—put directly in the green bin without plastic bags.',
    keywords: ['peel', 'banana', 'orange', 'mango', 'onion', 'potato', 'vegetable', 'fruit', 'veggie', 'scrap'],
  },
  {
    item: 'Tea Leaves, Tea Bags & Coffee Grounds',
    category: 'wet',
    bin: 'Wet Waste (Green Bin)',
    tip: 'Remove metal staple pins from tea bags; paper tea bags and coffee grounds go in Wet Waste.',
    keywords: ['tea', 'coffee', 'chai', 'teabag', 'tea bag', 'grounds'],
  },
  {
    item: 'Eggshells & Meat / Fish / Chicken Bones',
    category: 'wet',
    bin: 'Wet Waste (Green Bin)',
    tip: 'Put in Wet Waste (avoid bones/meat in small home composters; send via BBMP wet bin).',
    keywords: ['egg', 'eggshell', 'bone', 'bones', 'meat', 'chicken', 'fish', 'mutton'],
  },
  {
    item: 'Spoiled Milk, Curd, Paneer & Bread',
    category: 'wet',
    bin: 'Wet Waste (Green Bin)',
    tip: 'Empty spoiled liquids into the sink/drain and put solid curd, paneer, or bread in Wet Waste.',
    keywords: ['spoiled', 'milk', 'curd', 'yogurt', 'paneer', 'cheese', 'bread', 'rotten'],
  },
  {
    item: 'Pooja Flowers, Garlands & Banana Leaves',
    category: 'wet',
    bin: 'Wet Waste (Green Bin)',
    tip: 'Remove plastic threads or rubber bands first, then place flowers and leaves in Wet Waste.',
    keywords: ['flower', 'flowers', 'pooja', 'puja', 'garland', 'leaf', 'leaves', 'banana leaf'],
  },
  {
    item: 'Coconut Shell & Tender Coconut',
    category: 'wet',
    bin: 'Wet Waste (Green Bin) / Garden',
    tip: 'Small coconut husk/shells go in Wet Waste; large quantities of tender coconut shells are often collected separately for coir/compost.',
    keywords: ['coconut', 'tender coconut', 'nariyal', 'shell'],
  },
  {
    item: 'Food-Soiled Paper Napkins & Tissues',
    category: 'wet',
    bin: 'Wet Waste (Green Bin)',
    tip: 'Food-stained paper napkins cannot be recycled as dry paper—put them in Wet Waste.',
    keywords: ['napkin', 'tissue', 'paper towel', 'soiled', 'greasy'],
  },
  {
    item: 'Pizza Box (Greasy vs Clean)',
    category: 'wet',
    bin: 'Split: Greasy part → Wet | Clean part → Dry',
    tip: 'Tear off the cheese/oil-stained cardboard for Wet Waste; put the clean, dry top lid in Dry Waste.',
    keywords: ['pizza', 'pizza box'],
  },
  {
    item: 'Used Cooking Oil',
    category: 'wet',
    bin: 'Small amount → Wet | Large → Sealed Bottle',
    tip: 'Never pour large amounts down the sink. Soak small amounts in paper for Wet Waste, or bottle cooled oil for biodiesel/RUCO drop-off.',
    keywords: ['cooking oil', 'used oil', 'frying oil', 'ghee'],
  },
  // Dry Waste
  {
    item: 'Milk Packets & Curd Pouches',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Cut open, rinse out leftover milk/curd, shake dry, and put in Dry Waste.',
    keywords: ['milk packet', 'nandini', 'curd pouch', 'pouch', 'sachet'],
  },
  {
    item: 'Plastic Water / Soda Bottles (PET)',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Empty, crush to save space, keep the cap on, and place in Dry Waste.',
    keywords: ['bottle', 'pet', 'water bottle', 'soda', 'coke', 'pepsi', 'plastic bottle'],
  },
  {
    item: 'Food Delivery Containers (Swiggy / Zomato)',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Scrape food into Wet Waste, rinse the plastic container and lid, dry, and place in Dry Waste.',
    keywords: ['swiggy', 'zomato', 'takeaway', 'delivery', 'container', 'plastic box', 'tub'],
  },
  {
    item: 'Chips, Biscuit & Chocolate Wrappers',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Empty crumbs into Wet Waste and put clean multi-layered plastic (MLP) wrappers in Dry Waste.',
    keywords: ['chips', 'biscuit', 'chocolate', 'wrapper', 'packet', 'maggi', 'noodle', 'snack'],
  },
  {
    item: 'Tetra Paks (Juice / Milk Cartons)',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Rinse, flatten completely, and place in Dry Waste for carton recycling.',
    keywords: ['tetrapak', 'tetra pak', 'juice box', 'carton', 'frooti', 'real'],
  },
  {
    item: 'Cardboard & Amazon / Flipkart Courier Boxes',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Flatten boxes and remove excess plastic tape/bubble wrap (put plastic film in Dry Waste too).',
    keywords: ['cardboard', 'amazon', 'flipkart', 'courier', 'parcel', 'carton', 'box'],
  },
  {
    item: 'Newspapers, Magazines & Old Notebooks',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Keep dry and bundle separately for Dry Waste or your local raddi/kabadiwala.',
    keywords: ['newspaper', 'paper', 'magazine', 'notebook', 'book', 'receipt', 'bill'],
  },
  {
    item: 'Aluminium Foil & Metal Cans / Tins',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Wipe off food residue from foil and rinse tins/soda cans before putting in Dry Waste.',
    keywords: ['foil', 'aluminium', 'aluminum', 'can', 'tin', 'soda can', 'metal'],
  },
  {
    item: 'Glass Bottles & Jam / Pickle Jars',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Rinse jars and place intact glass in Dry Waste. If broken, wrap in thick newspaper/cardboard and label "Broken Glass".',
    keywords: ['glass', 'jar', 'pickle', 'jam', 'wine', 'beer', 'broken glass'],
  },
  {
    item: 'Thermocol / Styrofoam & Bubble Wrap',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Keep clean and dry in Dry Waste so it can be compacted and recycled.',
    keywords: ['thermocol', 'styrofoam', 'foam', 'bubble wrap', 'packaging'],
  },
  {
    item: 'Shampoo, Soap & Detergent Bottles',
    category: 'dry',
    bin: 'Dry Waste (Blue Bin)',
    tip: 'Use up completely, rinse lightly, and put in Dry Waste.',
    keywords: ['shampoo', 'conditioner', 'detergent', 'soap', 'lotion', 'wash'],
  },
  {
    item: 'Old Clothes, Rags, Bedsheets & Footwear',
    category: 'dry',
    bin: 'Dry Waste / Donation',
    tip: 'Donate wearable clothes/shoes; put clean, unwearable torn fabric/rags in Dry Waste.',
    keywords: ['clothes', 'cloth', 'shirt', 'jeans', 'rag', 'shoes', 'footwear', 'slipper', 'bedsheet'],
  },
  {
    item: 'Broken Ceramic / Crockery / Clay Pots',
    category: 'dry',
    bin: 'Dry Waste (Wrapped)',
    tip: 'Wrap sharp broken pieces in newspaper or a box and mark "Sharp/Broken" before putting in Dry Waste.',
    keywords: ['ceramic', 'crockery', 'plate', 'cup', 'mug', 'clay', 'pot'],
  },
  // Domestic Hazardous & E-Waste
  {
    item: 'AA / AAA Batteries & Power Banks',
    category: 'hazardous',
    bin: 'Domestic Hazardous / E-Waste',
    tip: 'Never throw in Wet or Dry bins—batteries can catch fire in trucks. Hand over at E-waste/Hazardous collection.',
    keywords: ['battery', 'batteries', 'cell', 'power bank', 'lithium'],
  },
  {
    item: 'Phone Chargers, Cables, Earphones & Gadgets',
    category: 'hazardous',
    bin: 'E-Waste (Separate Bag)',
    tip: 'Keep all cables, chargers, mice, keyboards, and dead electronics in a separate E-waste bag for DWCC or Recyclable Pickup.',
    keywords: ['charger', 'cable', 'wire', 'earphone', 'headphone', 'phone', 'laptop', 'keyboard', 'mouse', 'e-waste', 'ewaste', 'electronic'],
  },
  {
    item: 'CFL Bulbs, LED Bulbs & Tube Lights',
    category: 'hazardous',
    bin: 'Domestic Hazardous Waste',
    tip: 'CFLs/tube lights contain mercury—wrap carefully in cardboard/newspaper so they do not shatter and hand over separately.',
    keywords: ['bulb', 'cfl', 'led', 'tube light', 'tubelight', 'lamp'],
  },
  {
    item: 'Paint Cans, Thinner, Glue & Nail Polish',
    category: 'hazardous',
    bin: 'Domestic Hazardous Waste',
    tip: 'Keep tightly sealed in a separate hazardous bag—do not mix with regular recyclables.',
    keywords: ['paint', 'thinner', 'varnish', 'glue', 'fevicol', 'nail polish', 'acetone', 'chemical'],
  },
  {
    item: 'Mosquito Refills, Coils & Aerosol / Deo Cans',
    category: 'hazardous',
    bin: 'Domestic Hazardous Waste',
    tip: 'Pressurized deo/room-freshener cans and chemical mosquito refills belong in Domestic Hazardous Waste.',
    keywords: ['mosquito', 'allout', 'goodknight', 'coil', 'aerosol', 'deodorant', 'deo', 'spray', 'hit', 'pesticide'],
  },
  {
    item: 'Toilet Cleaner, Bleach & Acid Bottles',
    category: 'hazardous',
    bin: 'Domestic Hazardous Waste',
    tip: 'Keep chemical cleaner bottles (Harpic, Domex, bleach, acid) separate from food-grade Dry Waste.',
    keywords: ['harpic', 'bleach', 'acid', 'toilet cleaner', 'phenyl', 'domex', 'drain'],
  },
  // Sanitary & Biomedical Waste
  {
    item: 'Sanitary Pads & Baby / Adult Diapers',
    category: 'biomedical',
    bin: 'Sanitary / Biomedical (Wrapped)',
    tip: 'Wrap tightly in newspaper or a marked paper pouch (with a red dot) before handing over.',
    keywords: ['sanitary', 'pad', 'pads', 'tampon', 'diaper', 'diapers', 'pampers', 'napkin'],
  },
  {
    item: 'Used Face Masks, Gloves & Bandages',
    category: 'biomedical',
    bin: 'Sanitary / Biomedical (Wrapped)',
    tip: 'Fold/wrap securely in paper so collectors are not exposed to germs.',
    keywords: ['mask', 'gloves', 'bandage', 'cotton', 'gauze', 'earbud', 'swab'],
  },
  {
    item: 'Syringes, Needles & Razor Blades',
    category: 'biomedical',
    bin: 'Biomedical (Puncture-Proof)',
    tip: 'Put needles/syringes in a capped hard plastic bottle and wrap razor blades in thick cardboard before marking "Sharp".',
    keywords: ['syringe', 'needle', 'lancet', 'razor', 'blade', 'shaving', 'sharp'],
  },
  {
    item: 'Expired Medicines, Syrups & Tablet Strips',
    category: 'biomedical',
    bin: 'Biomedical / Pharmacy Drop-off',
    tip: 'Do not flush medicines or throw loose in wet waste. Keep in a marked paper bag or return to pharmacy take-back.',
    keywords: ['medicine', 'medicines', 'tablet', 'pill', 'syrup', 'capsule', 'expired', 'ointment'],
  },
  {
    item: 'Pet Litter & Animal Waste',
    category: 'biomedical',
    bin: 'Sanitary / Reject (Wrapped)',
    tip: 'Wrap securely in paper/compostable bag and keep separate from regular kitchen Wet Waste.',
    keywords: ['pet', 'dog', 'cat', 'litter', 'poop'],
  },
];
