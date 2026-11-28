import {
  Camera,
  PackageX,
  Recycle,
  ShieldAlert,
  Sprout,
} from 'lucide-react';
import type { WasteCategory } from '../types/waste';

interface CategoryIconProps {
  category: WasteCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (category) {
    case 'recyclable':
      return <Recycle className={className} aria-hidden="true" />;
    case 'compostable':
      return <Sprout className={className} aria-hidden="true" />;
    case 'non_recyclable':
      return <PackageX className={className} aria-hidden="true" />;
    case 'hazardous_special':
      return <ShieldAlert className={className} aria-hidden="true" />;
    case 'none':
    default:
      return <Camera className={className} aria-hidden="true" />;
  }
}
