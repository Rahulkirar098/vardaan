import type { ImageSourcePropType, ImageStyle, StyleProp, ViewStyle } from 'react-native';
import type { ColorValue } from 'react-native';
import type { ColorToken } from '../../../theme';

export type AppAvatarSize = 'small' | 'medium' | 'large' | 'xlarge';

export type AppAvatarStatus = 'online' | 'offline' | 'busy' | 'away';

export interface AppAvatarProps {
  source?: ImageSourcePropType | null;
  name?: string;
  initials?: string;
  size?: AppAvatarSize;
  backgroundColor?: ColorToken | ColorValue;
  textColor?: ColorToken;
  status?: AppAvatarStatus;
  showStatus?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  testID?: string;
}
