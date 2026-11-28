export type ClassificationStatus = 'classified' | 'unclear' | 'not_waste';

export type WasteCategory =
  | 'recyclable'
  | 'compostable'
  | 'non_recyclable'
  | 'hazardous_special'
  | 'none';

export interface WasteClassificationResult {
  status: ClassificationStatus;
  item_name: string;
  visible_materials: string[];
  category: WasteCategory;
  ra9003_classification: string;
  bin_guidance: string;
  is_single_use_plastic: boolean;
  alternative_material: string;
  hazardous_warning: string;
  clarification_needed: string;
  observation_note: string;
}

export interface ClassificationHistoryEntry {
  id: string;
  timestamp: string;
  thumbnailDataUrl: string;
  result: WasteClassificationResult;
}

export interface SampleWasteItem {
  id: string;
  label: string;
  hint: string;
  imageUrl: string;
}
