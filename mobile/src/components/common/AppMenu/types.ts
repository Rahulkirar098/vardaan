import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

export type AppMenuPlacement =
  | 'bottom-start'
  | 'bottom-end'
  | 'top-start'
  | 'top-end';

export interface AppMenuTriggerRenderProps {
  visible: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export interface AppMenuItem {
  id?: string;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
  destructive?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
}

export interface AppMenuProps {
  items: AppMenuItem[];
  trigger?: ReactNode;
  renderTrigger?: (controls: AppMenuTriggerRenderProps) => ReactNode;
  visible?: boolean;
  defaultVisible?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  onSelect?: (item: AppMenuItem, index: number) => void;
  closeOnSelect?: boolean;
  placement?: AppMenuPlacement;
  menuWidth?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  menuStyle?: StyleProp<ViewStyle>;
  testID?: string;
}
