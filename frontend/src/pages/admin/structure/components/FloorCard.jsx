import { useState } from 'react';
import {
  Box,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import {
  ArrowForwardRounded,
  DeleteOutlineRounded,
  EditRounded,
  MeetingRoomRounded,
  MoreVertRounded,
} from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import GlassCard from '../../../../components/GlassCard';
import StatusBadge from '../../../../components/StatusBadge';
import { hasPermission, PERMISSIONS } from '../../../../utils/permissions';
import { structureStyles as sx } from '../style';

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
            <Typography variant="h6" sx={sx.cardTitle} noWrap>
              {floor.name}
            </Typography>
            <Stack direction="row" spacing={1} sx={sx.floorMetaRow}>
              <Typography variant="caption" sx={sx.floorNumberLabel}>
                Floor {floor.floorNumber}
              </Typography>
              {floor.code && (
                <>
                  <Typography variant="caption" sx={sx.bulletDot}>
                    •
                  </Typography>
                  <Typography variant="caption" sx={sx.codeChip}>
                    {floor.code}
                  </Typography>
                </>
              )}
            </Stack>
          </Box>

          {(canUpdate || canDelete) && (
            <>
              <IconButton
                size="small"
                onClick={handleMenuClick}
                aria-label="Floor actions"
              >
                <MoreVertRounded fontSize="small" />
              </IconButton>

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
          <Typography variant="body2" color="text.secondary" sx={sx.descriptionText}>
            {floor.description}
          </Typography>
        )}

        <Stack direction="row" spacing={1} sx={sx.statusRow}>
          <StatusBadge
            status={floor.status || (floor.isActive ? 'active' : 'inactive')}
          />
          <Typography variant="caption" sx={sx.roomCountLabel}>
            <MeetingRoomRounded sx={sx.roomCountIcon} />
            {floor.roomCount !== undefined ? `${floor.roomCount} Rooms` : '0 Rooms'}
          </Typography>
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
