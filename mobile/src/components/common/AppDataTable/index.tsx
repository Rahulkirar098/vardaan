import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { AppEmptyState } from '../AppEmptyState';
import { AppLoader } from '../AppLoader';
import { AppText } from '../AppText';
import {
  CELL_FLEX_ALIGN,
  DEFAULT_COLUMN_WIDTH,
  styles,
} from './styles';
import type { AppDataTableColumn, AppDataTableProps } from './types';

function getColumnLayoutStyle<T>(column: AppDataTableColumn<T>): ViewStyle {
  const alignItems = CELL_FLEX_ALIGN[column.align ?? 'left'];
  if (column.width !== undefined) {
    return { width: column.width, alignItems };
  }
  if (column.flex !== undefined) {
    return { flex: column.flex, minWidth: DEFAULT_COLUMN_WIDTH, alignItems };
  }
  return { width: DEFAULT_COLUMN_WIDTH, alignItems };
}

function getDefaultCellValue<T>(row: T, key: string): string {
  const record = row as Record<string, unknown>;
  const raw = record[key];
  if (raw === null || raw === undefined) {
    return '—';
  }
  return String(raw);
}

export function AppDataTable<T>({
  columns,
  data,
  keyExtractor,
  onRowPress,
  loading = false,
  loadingMessage = 'Loading records...',
  emptyTitle = 'No records available',
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  striped = false,
  accessibilityLabel = 'Data table',
  style,
  testID,
}: AppDataTableProps<T>) {
  if (loading) {
    return (
      <View
        accessibilityLabel={accessibilityLabel}
        style={[styles.container, styles.stateContainer, style]}
        testID={testID}
      >
        <AppLoader
          size="medium"
          message={loadingMessage}
          testID={testID ? `${testID}-loader` : undefined}
        />
      </View>
    );
  }

  if (data.length === 0) {
    return (
      <View
        accessibilityLabel={accessibilityLabel}
        style={[styles.container, styles.stateContainer, style]}
        testID={testID}
      >
        <AppEmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
          centered={false}
          testID={testID ? `${testID}-empty` : undefined}
        />
      </View>
    );
  }

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.container, style]}
      testID={testID}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.tableWrapper}>
          <View
            style={styles.headerRow}
            testID={testID ? `${testID}-header` : undefined}
          >
            {columns.map(column => (
              <View
                key={column.key}
                style={[styles.cell, getColumnLayoutStyle(column)]}
              >
                <AppText
                  variant="caption"
                  weight="semibold"
                  color="textSecondary"
                  align={column.align ?? 'left'}
                  numberOfLines={1}
                >
                  {column.title}
                </AppText>
              </View>
            ))}
          </View>

          {data.map((row, rowIndex) => {
            const rowKey = keyExtractor ? keyExtractor(row, rowIndex) : String(rowIndex);
            const isLast = rowIndex === data.length - 1;
            const rowTestId = testID ? `${testID}-row-${rowIndex}` : undefined;

            const cells = columns.map(column => {
              const rendered = column.renderCell ? (
                column.renderCell(row, rowIndex)
              ) : (
                <AppText
                  variant="bodySmall"
                  color="textPrimary"
                  align={column.align ?? 'left'}
                  numberOfLines={2}
                >
                  {getDefaultCellValue(row, column.key)}
                </AppText>
              );

              return (
                <View
                  key={column.key}
                  style={[styles.cell, getColumnLayoutStyle(column)]}
                >
                  {rendered}
                </View>
              );
            });

            if (onRowPress) {
              return (
                <Pressable
                  key={rowKey}
                  accessibilityRole="button"
                  onPress={() => onRowPress(row, rowIndex)}
                  style={({ pressed }) => [
                    styles.row,
                    striped && rowIndex % 2 === 1 ? styles.rowStriped : undefined,
                    !isLast ? styles.rowBorder : undefined,
                    pressed ? styles.rowPressed : undefined,
                  ]}
                  testID={rowTestId}
                >
                  {cells}
                </Pressable>
              );
            }

            return (
              <View
                key={rowKey}
                style={[
                  styles.row,
                  striped && rowIndex % 2 === 1 ? styles.rowStriped : undefined,
                  !isLast ? styles.rowBorder : undefined,
                ]}
                testID={rowTestId}
              >
                {cells}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

export type {
  AppDataTableAlign,
  AppDataTableColumn,
  AppDataTableProps,
} from './types';
export default AppDataTable;
