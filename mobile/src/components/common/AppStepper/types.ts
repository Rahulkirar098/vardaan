import type { StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

export type AppStepStatus = 'completed' | 'active' | 'upcoming';

export type AppStepperOrientation = 'horizontal' | 'vertical';

export interface AppStepItem {
  id?: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  disabled?: boolean;
}

export interface AppStepperProps {
  steps: AppStepItem[];
  activeStep?: number;
  defaultStep?: number;
  onStepChange?: (stepIndex: number) => void;
  orientation?: AppStepperOrientation;
  allowStepSelect?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
