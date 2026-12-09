import type { StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

export interface AppActionSheetItem {
  id?: string;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
  destructive?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
}

export interface AppActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  actions: AppActionSheetItem[];
  onSelect?: (action: AppActionSheetItem, index: number) => void;
  showCancel?: boolean;
  cancelLabel?: string;
  onCancel?: () => void;
  closeOnSelect?: boolean;
  closeOnBackdropPress?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
