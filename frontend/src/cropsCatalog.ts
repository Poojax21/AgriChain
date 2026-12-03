import { BACKEND_URL } from './contracts';

export interface CropItem {
  id: string;
  name: string;
  category: 'Fruits' | 'Vegetables' | 'Grains, Pulses & Cash Crops';
  inspection_status: 'SUPPORTED' | 'DATA_REQUIRED';
  inspection_type: 'freshness_rot' | 'grain_defect';
}

export interface CropCatalog {
  total: number;
  counts: {
    total: number;
    supported: number;
    data_required: number;
    categories: Record<string, number>;
  };
  categories: {
    Fruits: CropItem[];
    Vegetables: CropItem[];
    'Grains, Pulses & Cash Crops': CropItem[];
  };
  crops: CropItem[];
}

export const FALLBACK_CROPS_CATALOG: CropCatalog = {
  total: 48,
  counts: {
    total: 48,
    supported: 15,
    data_required: 33,
    categories: {
      Fruits: 20,
      Vegetables: 17,
      'Grains, Pulses & Cash Crops': 11
    }
  },
  categories: {
    Fruits: [
      { id: 'apple', name: 'Apple', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'banana', name: 'Banana', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'guava', name: 'Guava', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'lime', name: 'Lime', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'orange', name: 'Orange', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'pomegranate', name: 'Pomegranate', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'mango', name: 'Mango', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'strawberry', name: 'Strawberry', category: 'Fruits', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'papaya', name: 'Papaya', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'pineapple', name: 'Pineapple', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'grapes', name: 'Grapes', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'watermelon', name: 'Watermelon', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'avocado', name: 'Avocado', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'pear', name: 'Pear', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'peach', name: 'Peach', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'plum', name: 'Plum', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'lychee', name: 'Lychee', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'fig', name: 'Fig', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'chikoo', name: 'Chikoo (Sapodilla)', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'jackfruit', name: 'Jackfruit', category: 'Fruits', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' }
    ],
    Vegetables: [
      { id: 'tomato', name: 'Tomato', category: 'Vegetables', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'potato', name: 'Potato', category: 'Vegetables', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'bell_pepper', name: 'Bell Pepper', category: 'Vegetables', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'cucumber', name: 'Cucumber', category: 'Vegetables', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'carrot', name: 'Carrot', category: 'Vegetables', inspection_status: 'SUPPORTED', inspection_type: 'freshness_rot' },
      { id: 'onion', name: 'Onion', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'cauliflower', name: 'Cauliflower', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'cabbage', name: 'Cabbage', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'brinjal', name: 'Brinjal (Eggplant)', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'okra', name: "Okra (Lady's Finger)", category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'green_chilli', name: 'Green Chilli', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'sweet_potato', name: 'Sweet Potato', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'beetroot', name: 'Beetroot', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'radish', name: 'Radish', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'pumpkin', name: 'Pumpkin', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'zucchini', name: 'Zucchini', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' },
      { id: 'garlic', name: 'Garlic', category: 'Vegetables', inspection_status: 'DATA_REQUIRED', inspection_type: 'freshness_rot' }
    ],
    'Grains, Pulses & Cash Crops': [
      { id: 'basmati_rice', name: 'Basmati Rice', category: 'Grains, Pulses & Cash Crops', inspection_status: 'SUPPORTED', inspection_type: 'grain_defect' },
      { id: 'wheat', name: 'Wheat', category: 'Grains, Pulses & Cash Crops', inspection_status: 'SUPPORTED', inspection_type: 'grain_defect' },
      { id: 'maize', name: 'Maize', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'soybean', name: 'Soybean', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'chickpea', name: 'Chickpea', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'lentils', name: 'Lentils', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'kidney_beans', name: 'Kidney Beans', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'groundnut', name: 'Groundnut', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'pearl_millet', name: 'Pearl Millet', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'sorghum', name: 'Sorghum', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' },
      { id: 'turmeric', name: 'Turmeric', category: 'Grains, Pulses & Cash Crops', inspection_status: 'DATA_REQUIRED', inspection_type: 'grain_defect' }
    ]
  },
  crops: []
};

// Flatten all crops for direct iteration
FALLBACK_CROPS_CATALOG.crops = [
  ...FALLBACK_CROPS_CATALOG.categories.Fruits,
  ...FALLBACK_CROPS_CATALOG.categories.Vegetables,
  ...FALLBACK_CROPS_CATALOG.categories['Grains, Pulses & Cash Crops']
];

export async function fetchCropsCatalog(): Promise<CropCatalog> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/crops`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.categories && data.crops) {
        return data as CropCatalog;
      }
    }
  } catch (_e) {
    // Fall back to built-in 48-crop registry
  }
  return FALLBACK_CROPS_CATALOG;
}
