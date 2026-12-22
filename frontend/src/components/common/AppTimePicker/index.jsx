import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Popover,
  Stack,
  Typography,
} from '@mui/material';
import { AccessTimeRounded, CloseRounded } from '@mui/icons-material';
import { colors } from '../../../theme/tokens';
import { formatTime12h } from '../../../utils/dateUtils';
import { AppInput } from '../AppInput';
import { AppButton } from '../AppButton';

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const pad2 = (n) => String(n).padStart(2, '0');

function parseTime24h(value) {
  if (typeof value === 'string' && value.includes(':')) {
    const [rawH, rawM = '0'] = value.trim().split(':');
    const parsedH = parseInt(rawH, 10);
    const parsedM = parseInt(rawM, 10);
    if (
      !Number.isNaN(parsedH) &&
      parsedH >= 0 &&
      parsedH <= 23 &&
      !Number.isNaN(parsedM) &&
      parsedM >= 0 &&
      parsedM <= 59
    ) {
      return {
        hour12: parsedH % 12 || 12,
        minute: parsedM,
        period: parsedH >= 12 ? 'PM' : 'AM',
      };
    }
  }
  return { hour12: 9, minute: 0, period: 'AM' };
}

function toTime24h({ hour12, minute, period }) {
  let hour24 = hour12 % 12;
  if (period === 'PM') {
    hour24 += 12;
  }
  return `${pad2(hour24)}:${pad2(minute)}`;
}

export function AppTimePicker({
  label,
  value = '',
  onChange,
  placeholder = 'Select time',
  helperText,
  error,
  required = false,
  disabled = false,
  clearable = true,
  minuteStep = 1,
  fullWidth = true,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [draft, setDraft] = useState(() => parseTime24h(value));

  const minutesList = useMemo(() => {
    const step = Math.max(1, Math.min(30, Math.floor(minuteStep)));
    const list = [];
    for (let m = 0; m < 60; m += step) {
      list.push(m);
    }
    return list;
  }, [minuteStep]);

  const isOpen = Boolean(anchorEl);
  const displayValue = value ? formatTime12h(value) : '';
  const draftPreview = `${pad2(draft.hour12)}:${pad2(draft.minute)} ${draft.period}`;

  const handleOpen = (event) => {
    if (disabled) return;
    setDraft(parseTime24h(value));
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClear = (event) => {
    event?.stopPropagation();
    onChange?.('');
    setAnchorEl(null);
  };

  const handleConfirm = () => {
    onChange?.(toTime24h(draft));
    setAnchorEl(null);
  };

  return (
    <>
      <AppInput
        label={label}
        value={displayValue}
        placeholder={placeholder}
        helperText={helperText}
        error={Boolean(error)}
        required={required}
        disabled={disabled}
        fullWidth={fullWidth}
        onClick={handleOpen}
        InputLabelProps={{ shrink: true }}
        slotProps={{
          input: {
            readOnly: true,
            sx: { cursor: disabled ? 'not-allowed' : 'pointer' },
            endAdornment: (
              <InputAdornment position="end">
                {clearable && value && !disabled && (
                  <IconButton
                    size="small"
                    aria-label={`Clear ${label || 'time'}`}
                    onClick={handleClear}
                    edge="end"
                    sx={{ mr: 0.25 }}
                  >
                    <CloseRounded fontSize="small" />
                  </IconButton>
                )}
                <AccessTimeRounded
                  fontSize="small"
                  sx={{ color: colors.secondaryText }}
                />
              </InputAdornment>
            ),
          },
        }}
      />

      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              p: 2,
              width: { xs: 280, sm: 312 },
              borderRadius: '14px',
              border: `1px solid ${colors.border}`,
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.14)',
            },
          },
        }}
      >
        <Stack spacing={1.75}>
          <Box
            sx={{
              p: 1,
              borderRadius: '10px',
              backgroundColor: colors.background,
              border: `1px solid ${colors.border}`,
              textAlign: 'center',
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 800,
                color: colors.foreground,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {draftPreview}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 1,
            }}
          >
            {/* Hour Column */}
            <Box>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  textAlign: 'center',
                  fontWeight: 700,
                  color: colors.secondaryText,
                  mb: 0.5,
                }}
              >
                Hour
              </Typography>
              <Box
                sx={{
                  maxHeight: 190,
                  overflowY: 'auto',
                  p: 0.5,
                  borderRadius: '10px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.background,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.25,
                }}
              >
                {HOURS_12.map((hr) => {
                  const selected = draft.hour12 === hr;
                  return (
                    <Button
                      key={hr}
                      size="small"
                      onClick={() => setDraft((prev) => ({ ...prev, hour12: hr }))}
                      sx={{
                        minWidth: 0,
                        py: 0.5,
                        borderRadius: '8px',
                        fontWeight: selected ? 700 : 500,
                        backgroundColor: selected ? colors.primary : 'transparent',
                        color: selected ? colors.primaryForeground : colors.foreground,
                        '&:hover': {
                          backgroundColor: selected
                            ? colors.primaryHover
                            : colors.lightGrayBg,
                        },
                      }}
                    >
                      {pad2(hr)}
                    </Button>
                  );
                })}
              </Box>
            </Box>

            {/* Minute Column */}
            <Box>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  textAlign: 'center',
                  fontWeight: 700,
                  color: colors.secondaryText,
                  mb: 0.5,
                }}
              >
                Min
              </Typography>
              <Box
                sx={{
                  maxHeight: 190,
                  overflowY: 'auto',
                  p: 0.5,
                  borderRadius: '10px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.background,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.25,
                }}
              >
                {minutesList.map((min) => {
                  const selected = draft.minute === min;
                  return (
                    <Button
                      key={min}
                      size="small"
                      onClick={() => setDraft((prev) => ({ ...prev, minute: min }))}
                      sx={{
                        minWidth: 0,
                        py: 0.5,
                        borderRadius: '8px',
                        fontWeight: selected ? 700 : 500,
                        backgroundColor: selected ? colors.primary : 'transparent',
                        color: selected ? colors.primaryForeground : colors.foreground,
                        '&:hover': {
                          backgroundColor: selected
                            ? colors.primaryHover
                            : colors.lightGrayBg,
                        },
                      }}
                    >
                      {pad2(min)}
                    </Button>
                  );
                })}
              </Box>
            </Box>

            {/* AM / PM Column */}
            <Box>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  textAlign: 'center',
                  fontWeight: 700,
                  color: colors.secondaryText,
                  mb: 0.5,
                }}
              >
                AM / PM
              </Typography>
              <Stack
                spacing={1}
                justifyContent="center"
                sx={{
                  height: 190,
                  p: 0.5,
                  borderRadius: '10px',
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.background,
                }}
              >
                {['AM', 'PM'].map((periodOption) => {
                  const selected = draft.period === periodOption;
                  return (
                    <Button
                      key={periodOption}
                      size="small"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, period: periodOption }))
                      }
                      sx={{
                        minWidth: 0,
                        py: 0.75,
                        borderRadius: '8px',
                        fontWeight: selected ? 700 : 500,
                        backgroundColor: selected ? colors.primary : 'transparent',
                        color: selected ? colors.primaryForeground : colors.foreground,
                        '&:hover': {
                          backgroundColor: selected
                            ? colors.primaryHover
                            : colors.lightGrayBg,
                        },
                      }}
                    >
                      {periodOption}
                    </Button>
                  );
                })}
              </Stack>
            </Box>
          </Box>

          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
            {clearable && value ? (
              <AppButton size="small" variant="text" onClick={handleClear}>
                Clear
              </AppButton>
            ) : (
              <Box />
            )}
            <Stack direction="row" spacing={1}>
              <AppButton size="small" variant="outlined" onClick={handleClose}>
                Cancel
              </AppButton>
              <AppButton size="small" variant="primary" onClick={handleConfirm}>
                Set Time
              </AppButton>
            </Stack>
          </Stack>
        </Stack>
      </Popover>
    </>
  );
}

export default AppTimePicker;
