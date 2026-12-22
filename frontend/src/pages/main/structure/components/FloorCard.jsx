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
  ArrowForwardRounded,
  DeleteOutlineRounded,
  EditRounded,
  MeetingRoomRounded,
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

export function FloorCard({ floor, onEdit, onDeactivate, onViewRooms }) {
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
              {floor.name}
            </AppText>
            <Stack direction="row" spacing={1} sx={sx.floorMetaRow}>
              <AppText variant="caption" sx={sx.floorNumberLabel}>
                Floor {floor.floorNumber}
              </AppText>
              {floor.code && (
                <>
                  <AppText variant="caption" sx={sx.bulletDot}>
                    •
                  </AppText>
                  <AppText variant="caption" sx={sx.codeChip}>
                    {floor.code}
                  </AppText>
                </>
              )}
            </Stack>
          </Box>

          {(canUpdate || canDelete) && (
            <>
              <AppIconButton
                size="small"
                onClick={handleMenuClick}
                aria-label="Floor actions"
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
                      onEdit(floor);
                    }}
                  >
                    <ListItemIcon>
                      <EditRounded fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Edit Floor" />
                  </MenuItem>
                )}
                {canDelete && (
                  <MenuItem
                    onClick={() => {
                      handleMenuClose();
                      onDeactivate(floor);
                    }}
                    sx={{ color: 'error.main' }}
                  >
                    <ListItemIcon sx={{ color: 'inherit' }}>
                      <DeleteOutlineRounded fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Deactivate Floor" />
                  </MenuItem>
                )}
              </Menu>
            </>
          )}
        </Stack>

        {floor.description && (
          <AppText variant="body2" color="text.secondary" sx={sx.descriptionText}>
            {floor.description}
          </AppText>
        )}

        <Stack direction="row" spacing={1} sx={sx.statusRow}>
          <StatusBadge
            status={floor.status || (floor.isActive ? 'active' : 'inactive')}
          />
          <AppText variant="caption" sx={sx.roomCountLabel}>
            <MeetingRoomRounded sx={sx.roomCountIcon} />
            {floor.roomCount !== undefined ? `${floor.roomCount} Rooms` : '0 Rooms'}
          </AppText>
        </Stack>
      </Box>

      <AppButton
        variant="secondary"
        fullWidth
        endIcon={<ArrowForwardRounded />}
        onClick={() => onViewRooms(floor._id)}
      >
        View Rooms
      </AppButton>
    </GlassCard>
  );
}
