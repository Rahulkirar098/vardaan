import {
  Box,
  FormControlLabel,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { AppCheckbox, AppInput } from '../../../../components/common';
import { DAYS, positionStyles as sx } from '../style';

export function ScheduleEditor({ value, onChange }) {
  return (
    <Paper variant="outlined" sx={sx.scheduleContainer}>
      <Stack spacing={1}>
        {DAYS.map((day) => {
          const dayConfig = value?.[day.key] || {
            workingDay: false,
            startTime: null,
            endTime: null,
          };
          const isWorking =
            typeof dayConfig === 'boolean'
              ? dayConfig
              : Boolean(dayConfig.workingDay);
          const startTime =
            typeof dayConfig === 'object' && dayConfig.startTime
              ? dayConfig.startTime
              : '09:00';
          const endTime =
            typeof dayConfig === 'object' && dayConfig.endTime
              ? dayConfig.endTime
              : '18:00';

          const handleToggle = (e) => {
            const checked = e.target.checked;
            onChange({
              ...value,
              [day.key]: {
                workingDay: checked,
                startTime: checked ? startTime : null,
                endTime: checked ? endTime : null,
              },
            });
          };

          const handleTimeChange = (field, val) => {
            onChange({
              ...value,
              [day.key]: {
                workingDay: true,
                startTime: field === 'startTime' ? val : startTime,
                endTime: field === 'endTime' ? val : endTime,
              },
            });
          };

          return (
            <Box key={day.key} sx={sx.scheduleDayRow(isWorking)}>
              <FormControlLabel
                control={
                  <AppCheckbox checked={isWorking} onChange={handleToggle} />
                }
                label={
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color={isWorking ? 'text.primary' : 'text.secondary'}
                    sx={sx.scheduleDayLabel}
                  >
                    {day.label}
                  </Typography>
                }
                sx={{ mr: 0 }}
              />

              {isWorking ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <AppInput
                    type="time"
                    size="small"
                    value={startTime}
                    onChange={(e) =>
                      handleTimeChange('startTime', e.target.value)
                    }
                    slotProps={{ htmlInput: { step: 300 } }}
                    sx={sx.timeInput}
                  />
                  <Typography variant="caption" color="text.secondary">
                    to
                  </Typography>
                  <AppInput
                    type="time"
                    size="small"
                    value={endTime}
                    onChange={(e) =>
                      handleTimeChange('endTime', e.target.value)
                    }
                    slotProps={{ htmlInput: { step: 300 } }}
                    sx={sx.timeInput}
                  />
                </Stack>
              ) : (
                <Typography
                  variant="caption"
                  color="text.disabled"
                  sx={sx.offText}
                >
                  OFF
                </Typography>
              )}
            </Box>
          );
        })}
      </Stack>
    </Paper>
  );
}
