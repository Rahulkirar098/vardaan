import { Avatar } from '@mui/material';
import { getAvatarSx } from './styles';

const getInitials = (name) => {
  if (!name) return 'U';

  const parts = String(name).trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();

  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

export const AppAvatar = ({ name, src = null, size = 40, sx = {} }) => (
  <Avatar src={src || undefined} sx={getAvatarSx(size, sx)}>
    {!src && getInitials(name)}
  </Avatar>
);

export const InitialsAvatar = AppAvatar;
export default AppAvatar;
