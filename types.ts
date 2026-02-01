
export type StyleID = 'harry_potter' | 'james_bond' | 'anime' | 'black_ink' | 'disney_pixar';

export interface StyleOption {
  id: StyleID;
  label: string;
  icon: string;
  description: string;
  prompt: string;
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';
export type QualityTier = 'standard' | 'ultra_pro';

export interface AppState {
  originalImage: string | null;
  processedImage: string | null;
  isRemastered: boolean;
  selectedStyle: StyleID | null;
  selectedRatio: AspectRatio;
  qualityTier: QualityTier;
  isProcessing: boolean;
  error: string | null;
}
