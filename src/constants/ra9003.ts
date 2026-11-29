import type { SampleWasteItem, WasteCategory } from '../types/waste';

export interface CategoryMeta {
  id: WasteCategory;
  label: string;
  ra9003Title: string;
  shortDesc: string;
  examples: string[];
  prepTip: string;
  surfaceClass: string;
  borderClass: string;
  textClass: string;
  iconBgClass: string;
}

export const CATEGORY_META: Record<WasteCategory, CategoryMeta> = {
  recyclable: {
    id: 'recyclable',
    label: 'Recyclable',
    ra9003Title: 'Recyclable Waste (RA 9003)',
    shortDesc: 'Clean, dry materials that can be recovered and reprocessed.',
    examples: ['Clear PET water bottles', 'Aluminum drink cans', 'Clean cardboard & white paper', 'Unbroken glass bottles'],
    prepTip: 'Empty liquids and give a quick shake dry before dropping in the recyclables bin. Check campus signage.',
    surfaceClass: 'bg-[#F0F8FC]',
    borderClass: 'border-[#BAE0F5]',
    textClass: 'text-[#075985]',
    iconBgClass: 'bg-[#E0F2FE] text-[#0369A1]',
  },
  compostable: {
    id: 'compostable',
    label: 'Compostable',
    ra9003Title: 'Biodegradable / Compostable Waste (RA 9003)',
    shortDesc: 'Organic matter that breaks down naturally in campus composting.',
    examples: ['Fruit & banana peels', 'Leftover food scraps', 'Coffee grounds & tea leaves', 'Dried campus leaves & twigs'],
    prepTip: 'Keep free of plastic wrappers, utensils, and foil packets. Check campus signage.',
    surfaceClass: 'bg-[#F2FAF5]',
    borderClass: 'border-[#BCE3CB]',
    textClass: 'text-[#14532D]',
    iconBgClass: 'bg-[#DCFCE7] text-[#15803D]',
  },
  non_recyclable: {
    id: 'non_recyclable',
    label: 'Non-Recyclable',
    ra9003Title: 'Residual Waste (RA 9003)',
    shortDesc: 'Items that cannot be composted or recycled through standard recovery.',
    examples: ['Foil-lined shampoo or condiment sachets', 'Soiled food wrappers & tissue', 'Single-use plastic straws & stirrers', 'Styrofoam / EPS food containers'],
    prepTip: 'Drain liquids first and consider switching to a reusable container next time. Check campus signage.',
    surfaceClass: 'bg-[#FCF8F0]',
    borderClass: 'border-[#EAD8B1]',
    textClass: 'text-[#78350F]',
    iconBgClass: 'bg-[#FEF3C7] text-[#B45309]',
  },
  hazardous_special: {
    id: 'hazardous_special',
    label: 'Hazardous / Special',
    ra9003Title: 'Special & Hazardous Waste (RA 9003)',
    shortDesc: 'Materials posing health, fire, or environmental risk requiring staff handling.',
    examples: ['Dry-cell & lithium batteries', 'Broken glass & lab shards', 'Medical waste & syringes', 'Chemicals, solvents & busted bulbs'],
    prepTip: 'Do not place in regular hallway bins and do not attempt to open or disassemble. Hand directly to campus staff.',
    surfaceClass: 'bg-[#FEF4F4]',
    borderClass: 'border-[#F3C5C5]',
    textClass: 'text-[#7F1D1D]',
    iconBgClass: 'bg-[#FEE2E2] text-[#B91C1C]',
  },
  none: {
    id: 'none',
    label: 'Retake Needed',
    ra9003Title: 'Pending Clear Image',
    shortDesc: 'Image needs better focus, lighting, or a single isolated waste item.',
    examples: ['Blurry or dark photo', 'Multiple different items in frame', 'Non-waste subject'],
    prepTip: 'Center one item under good campus lighting and retake the photo.',
    surfaceClass: 'bg-[#F4F6F5]',
    borderClass: 'border-[#D5DBD7]',
    textClass: 'text-[#334139]',
    iconBgClass: 'bg-[#E5EAE7] text-[#334139]',
  },
};

export const SAMPLE_WASTE_ITEMS: SampleWasteItem[] = [
  {
    id: 'sample-pet-bottle',
    label: 'Clear plastic bottle',
    hint: 'Recyclable check',
    imageUrl: './src/assets/images/sample_pet_bottle_1795778846392.jpg',
  },
  {
    id: 'sample-banana-peel',
    label: 'Banana peel',
    hint: 'Biodegradable check',
    imageUrl: './src/assets/images/sample_banana_peel_1795778847612.jpg',
  },
  {
    id: 'sample-plastic-sachet',
    label: 'Foil-lined sachet',
    hint: 'Single-use plastic check',
    imageUrl: './src/assets/images/sample_plastic_sachet_1795778847350.jpg',
  },
  {
    id: 'sample-aa-battery',
    label: 'Used AA battery',
    hint: 'Hazardous check',
    imageUrl: './src/assets/images/sample_aa_battery_1795778846754.jpg',
  },
];
