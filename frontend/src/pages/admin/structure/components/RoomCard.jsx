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
  DeleteOutlineRounded,
  EditRounded,
  MoreVertRounded,
} from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import { GlassCard } from '../../../../components/common';
import { StatusBadge } from '../../../../components/common';
import { hasPermission, PERMISSIONS } from '../../../../utils/permissions';
import { structureStyles as sx } from '../style';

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
            <Typography variant="h6" sx={sx.cardTitle} noWrap>
              {room.name}
            </Typography>
            {room.code && (
              <Typography variant="caption" color="text.secondary" sx={sx.roomCodeText}>
                Code: {room.code}
              </Typography>
            )}
          </Box>

          {(canUpdate || canDelete) && (
            <>
              <IconButton
                size="small"
                onClick={handleMenuClick}
                aria-label="Room actions"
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
          <Typography variant="body2" color="text.secondary" sx={sx.descriptionText}>
            {room.description}
          </Typography>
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
