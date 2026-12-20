import React from 'react';
import { View } from 'react-native';
import {
  AppCheckbox,
  AppText,
  AppTimePicker,
} from '../../../../components/common';
import type { DayOfWeek, DayScheduleConfig } from '../../../../services/api';
import styles from '../styles';
import { DAYS } from './PositionStatusBadge';

export interface ScheduleEditorProps {
  value: Record<DayOfWeek, DayScheduleConfig>;
  disabled?: boolean;
  onChange: (nextSchedule: Record<DayOfWeek, DayScheduleConfig>) => void;
}

export function ScheduleEditor({
  value,
  disabled = false,
  onChange,
}: ScheduleEditorProps) {
  return (
    <View style={styles.scheduleContainer} testID="position-schedule-editor">
      {DAYS.map(day => {
        const dayConfig = value[day.key] ?? {
          workingDay: false,
          startTime: null,
          endTime: null,
        };
        const isWorking = Boolean(dayConfig.workingDay);
        const startTime = dayConfig.startTime || '09:00';
        const endTime = dayConfig.endTime || '18:00';

        const handleToggle = (checked: boolean) => {
          onChange({
            ...value,
            [day.key]: {
              workingDay: checked,
              startTime: checked ? startTime : null,
              endTime: checked ? endTime : null,
            },
          });
        };

        const handleTimeChange = (
          field: 'startTime' | 'endTime',
          nextTime: string | null,
        ) => {
          if (!nextTime) {
            return;
          }
          onChange({
            ...value,
            [day.key]: {
              workingDay: true,
              startTime: field === 'startTime' ? nextTime : startTime,
              endTime: field === 'endTime' ? nextTime : endTime,
            },
          });
        };

        return (
          <View
            key={day.key}
            style={
              isWorking ? styles.scheduleDayCard : styles.scheduleDayCardOff
            }
          >
            <View style={styles.rowBetweenWrap}>
              <AppCheckbox
                checked={isWorking}
                disabled={disabled}
                label={day.label}
                onChange={handleToggle}
                size="small"
                testID={`position-schedule-day-${day.key}`}
              />
              {!isWorking ? (
                <AppText color="textDisabled" variant="caption" weight="semibold">
                  OFF
                </AppText>
              ) : null}
            </View>

            {isWorking ? (
              <View style={styles.scheduleTimeRow}>
                <View style={styles.scheduleTimeWrap}>
                  <AppTimePicker
                    disabled={disabled}
                    label="Start Time"
                    minuteStep={5}
                    onChange={val => handleTimeChange('startTime', val)}
                    testID={`position-schedule-start-${day.key}`}
                    value={startTime}
                  />
                </View>
                <View style={styles.scheduleTimeWrap}>
                  <AppTimePicker
                    disabled={disabled}
                    label="End Time"
                    minuteStep={5}
                    onChange={val => handleTimeChange('endTime', val)}
                    testID={`position-schedule-end-${day.key}`}
                    value={endTime}
                  />
                </View>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
