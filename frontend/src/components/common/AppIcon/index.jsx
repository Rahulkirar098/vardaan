import { getIconSx } from './styles';

export function AppIcon({ icon: Icon, size = 'md', color, sx, ...props }) {
  if (!Icon) return null;
  return <Icon sx={getIconSx({ size, color, sx })} {...props} />;
}

export default AppIcon;
