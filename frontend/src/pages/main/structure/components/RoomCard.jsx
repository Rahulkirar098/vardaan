import { useState } from 'react';
import {
  Box,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
} from '@mui/material';
import {
  DeleteOutlineRounded,
  EditRounded,
  MoreVertRounded,
} from '@mui/icons-material';

import { hasPermission, PERMISSIONS } from '../../../../utils/permissions';
import { structureStyles as sx } from '../styles';
import {
  AppButton,
  AppIconButton,
  AppText,
  GlassCard,
  StatusBadge,
} from '../../../../components/common';

export function RoomCard({ room, onEdit, onDeactivate }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  const canUpdate = hasPermission(PERMISSIONS.STRUCTURE_UPDATE);
  const canDelete = hasPermission(PERMISSIONS.STRUCTURE_DELETE);

  const handleMenuClick = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <GlassCard sx={sx.card}>
      <Box>
        <Stack direction="row" sx={sx.cardTopRow}>
          <Box sx={sx.cardTitleBox}>
            <AppText variant="h6" sx={sx.cardTitle} noWrap>
              {room.name}
            </AppText>
            {room.code && (
              <AppText variant="caption" color="text.secondary" sx={sx.roomCodeText}>
                Code: {room.code}
              </AppText>
            )}
          </Box>

          {(canUpdate || canDelete) && (
            <>
              <AppIconButton
                size="small"
                onClick={handleMenuClick}
                aria-label="Room actions"
              >
                <MoreVertRounded fontSize="small" />
              </AppIconButton>

              <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleMenuClose}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                {canUpdate && (
                  <MenuItem
                    onClick={() => {
                      handleMenuClose();
                      onEdit(room);
                    }}
                  >
                    <ListItemIcon>
                      <EditRounded fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Edit Room" />
                  </MenuItem>
                )}
                {canDelete && (
                  <MenuItem
                    onClick={() => {
                      handleMenuClose();
                      onDeactivate(room);
                    }}
                    sx={{ color: 'error.main' }}
                  >
                    <ListItemIcon sx={{ color: 'inherit' }}>
                      <DeleteOutlineRounded fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Deactivate Room" />
                  </MenuItem>
                )}
              </Menu>
            </>
          )}
        </Stack>

        {room.description && (
          <AppText variant="body2" color="text.secondary" sx={sx.descriptionText}>
            {room.description}
          </AppText>
        )}

        <Stack direction="row" spacing={1} sx={sx.roomStatusRow}>
          <StatusBadge
            status={room.status || (room.isActive ? 'active' : 'inactive')}
          />
        </Stack>
      </Box>

      {canUpdate && (
        <Box sx={sx.cardFooterActions}>
          <AppButton
            variant="outlined"
            startIcon={<EditRounded />}
            onClick={() => onEdit(room)}
            sx={sx.flexBtn}
          >
            Edit
          </AppButton>
        </Box>
      )}
    </GlassCard>
  );
}
