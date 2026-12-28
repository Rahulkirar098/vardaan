import React from 'react';
import { ScrollView, View } from 'react-native';
import { AppEmptyState } from '../AppEmptyState';
import { AppLoader } from '../AppLoader';
import { AppPagination } from '../AppPagination';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppDataTableColumn, AppDataTableProps } from './types';

function renderCellContent<TRow>(
  row: TRow,
  column: AppDataTableColumn<TRow>,
  index: number,
) {
  if (column.render) {
    return column.render(row, index);
  }
  const raw = (row as Record<string, unknown> | null)?.[column.key];
  if (raw === null || raw === undefined || raw === '') {
    return (
      <AppText color="textSecondary" variant="bodySmall">
        {column.empty ?? '—'}
      </AppText>
    );
  }
  return (
    <AppText color="textPrimary" variant="bodySmall">
      {String(raw)}
    </AppText>
  );
}

export function AppDataTable<TRow = Record<string, unknown>>({
  columns,
  rows,
  getRowKey,
  showSerialNumber = false,
  serialNumberLabel = 'S.No.',
  renderActions,
  loading = false,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  pagination = false,
  page = 1,
  rowsPerPage = 100,
  totalRows,
  onPageChange,
  style,
  testID,
}: AppDataTableProps<TRow>) {
  const effectiveTotal = totalRows ?? rows.length;
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / rowsPerPage));

  if (loading) {
    return (
      <View style={[styles.wrapper, style]} testID={testID}>
        <AppLoader label="Loading records..." />
      </View>
    );
  }

  if (rows.length === 0) {
    return (
      <View style={[styles.wrapper, style]} testID={testID}>
        <AppEmptyState description={emptyDescription} title={emptyTitle} />
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={styles.headerRow}>
            {showSerialNumber ? (
              <View style={styles.serialCell}>
                <AppText color="textSecondary" variant="caption" weight="bold">
                  {serialNumberLabel}
                </AppText>
              </View>
            ) : null}

            {columns.map(col => (
              <View
                key={col.key}
                style={[
                  styles.cell,
                  col.width ? { width: col.width } : undefined,
                  col.align === 'right'
                    ? styles.cellRight
                    : col.align === 'center'
                      ? styles.cellCenter
                      : undefined,
                ]}
              >
                <AppText color="textSecondary" variant="caption" weight="bold">
                  {col.label}
                </AppText>
              </View>
            ))}

            {renderActions ? (
              <View style={styles.cell}>
                <AppText color="textSecondary" variant="caption" weight="bold">
                  Actions
                </AppText>
              </View>
            ) : null}
          </View>

          {rows.map((row, rowIdx) => {
            const key = getRowKey ? getRowKey(row, rowIdx) : String(rowIdx);
            const isLast = rowIdx === rows.length - 1;

            return (
              <View
                key={key}
                style={[styles.dataRow, isLast && styles.lastRow]}
              >
                {showSerialNumber ? (
                  <View style={styles.serialCell}>
                    <AppText color="textSecondary" variant="caption">
                      {String((page - 1) * rowsPerPage + rowIdx + 1)}
                    </AppText>
                  </View>
                ) : null}

                {columns.map(col => (
                  <View
                    key={col.key}
                    style={[
                      styles.cell,
                      col.width ? { width: col.width } : undefined,
                      col.align === 'right'
                        ? styles.cellRight
                        : col.align === 'center'
                          ? styles.cellCenter
                          : undefined,
                    ]}
                  >
                    {renderCellContent(row, col, rowIdx)}
                  </View>
                ))}

                {renderActions ? (
                  <View style={styles.cell}>{renderActions(row, rowIdx)}</View>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {pagination && totalPages > 1 && onPageChange ? (
        <View style={styles.paginationWrap}>
          <AppPagination
            currentPage={page}
            onPageChange={onPageChange}
            showSummary
            size="small"
            totalPages={totalPages}
          />
        </View>
      ) : null}
    </View>
  );
}

export type { AppDataTableColumn, AppDataTableProps } from './types';
export default AppDataTable;
