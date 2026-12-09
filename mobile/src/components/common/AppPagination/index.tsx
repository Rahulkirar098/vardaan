import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { PAGINATION_BUTTON_SIZES, styles } from './styles';
import type { AppPaginationProps } from './types';

function computeVisiblePages(
  currentPage: number,
  totalPages: number,
  maxVisiblePages: number,
): number[] {
  const safeTotal = Math.max(1, totalPages);
  const safeMax = Math.max(1, Math.min(maxVisiblePages, safeTotal));
  const halfWindow = Math.floor(safeMax / 2);

  let start = Math.max(1, currentPage - halfWindow);
  let end = start + safeMax - 1;

  if (end > safeTotal) {
    end = safeTotal;
    start = Math.max(1, end - safeMax + 1);
  }

  const pages: number[] = [];
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  return pages;
}

export function AppPagination({
  currentPage,
  totalPages,
  onPageChange,
  maxVisiblePages = 5,
  showFirstLast = false,
  showSummary = true,
  size = 'medium',
  disabled = false,
  accessibilityLabel = 'Pagination',
  style,
  testID,
}: AppPaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const buttonSize = PAGINATION_BUTTON_SIZES[size];

  const isFirstPage = safeCurrentPage <= 1;
  const isLastPage = safeCurrentPage >= safeTotalPages;
  const prevDisabled = disabled || isFirstPage;
  const nextDisabled = disabled || isLastPage;

  const visiblePages = useMemo(
    () => computeVisiblePages(safeCurrentPage, safeTotalPages, maxVisiblePages),
    [maxVisiblePages, safeCurrentPage, safeTotalPages],
  );

  const navigateTo = (page: number) => {
    if (disabled) {
      return;
    }
    const clamped = Math.min(Math.max(1, page), safeTotalPages);
    if (clamped !== safeCurrentPage) {
      onPageChange(clamped);
    }
  };

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.wrapper, style]}
      testID={testID}
    >
      <View style={styles.controlsRow}>
        {showFirstLast ? (
          <Pressable
            accessibilityLabel="First page"
            accessibilityRole="button"
            accessibilityState={{ disabled: prevDisabled }}
            disabled={prevDisabled}
            onPress={() => navigateTo(1)}
            style={({ pressed }) => [
              styles.buttonBase,
              { minWidth: buttonSize, height: buttonSize },
              pressed && !prevDisabled ? styles.buttonPressed : undefined,
              prevDisabled ? styles.buttonDisabled : undefined,
            ]}
            testID={testID ? `${testID}-first` : undefined}
          >
            <AppIcon
              icon={ChevronsLeft}
              size="sm"
              color={prevDisabled ? colors.textDisabled : colors.textPrimary}
            />
          </Pressable>
        ) : null}

        <Pressable
          accessibilityLabel="Previous page"
          accessibilityRole="button"
          accessibilityState={{ disabled: prevDisabled }}
          disabled={prevDisabled}
          onPress={() => navigateTo(safeCurrentPage - 1)}
          style={({ pressed }) => [
            styles.buttonBase,
            { minWidth: buttonSize, height: buttonSize },
            pressed && !prevDisabled ? styles.buttonPressed : undefined,
            prevDisabled ? styles.buttonDisabled : undefined,
          ]}
          testID={testID ? `${testID}-prev` : undefined}
        >
          <AppIcon
            icon={ChevronLeft}
            size="sm"
            color={prevDisabled ? colors.textDisabled : colors.textPrimary}
          />
        </Pressable>

        {visiblePages.map(page => {
          const isActive = page === safeCurrentPage;
          const isPageDisabled = disabled;

          return (
            <Pressable
              key={page}
              accessibilityLabel={`Page ${page}`}
              accessibilityRole="button"
              accessibilityState={{
                selected: isActive,
                disabled: isPageDisabled,
              }}
              disabled={isPageDisabled}
              onPress={() => navigateTo(page)}
              style={({ pressed }) => [
                styles.buttonBase,
                { minWidth: buttonSize, height: buttonSize },
                isActive ? styles.buttonActive : undefined,
                pressed && !isPageDisabled && !isActive
                  ? styles.buttonPressed
                  : undefined,
                isPageDisabled ? styles.buttonDisabled : undefined,
              ]}
              testID={testID ? `${testID}-page-${page}` : undefined}
            >
              <AppText
                variant={size === 'small' ? 'caption' : 'bodySmall'}
                weight={isActive ? 'bold' : 'medium'}
                color={
                  isPageDisabled
                    ? 'textDisabled'
                    : isActive
                      ? 'white'
                      : 'textPrimary'
                }
              >
                {String(page)}
              </AppText>
            </Pressable>
          );
        })}

        <Pressable
          accessibilityLabel="Next page"
          accessibilityRole="button"
          accessibilityState={{ disabled: nextDisabled }}
          disabled={nextDisabled}
          onPress={() => navigateTo(safeCurrentPage + 1)}
          style={({ pressed }) => [
            styles.buttonBase,
            { minWidth: buttonSize, height: buttonSize },
            pressed && !nextDisabled ? styles.buttonPressed : undefined,
            nextDisabled ? styles.buttonDisabled : undefined,
          ]}
          testID={testID ? `${testID}-next` : undefined}
        >
          <AppIcon
            icon={ChevronRight}
            size="sm"
            color={nextDisabled ? colors.textDisabled : colors.textPrimary}
          />
        </Pressable>

        {showFirstLast ? (
          <Pressable
            accessibilityLabel="Last page"
            accessibilityRole="button"
            accessibilityState={{ disabled: nextDisabled }}
            disabled={nextDisabled}
            onPress={() => navigateTo(safeTotalPages)}
            style={({ pressed }) => [
              styles.buttonBase,
              { minWidth: buttonSize, height: buttonSize },
              pressed && !nextDisabled ? styles.buttonPressed : undefined,
              nextDisabled ? styles.buttonDisabled : undefined,
            ]}
            testID={testID ? `${testID}-last` : undefined}
          >
            <AppIcon
              icon={ChevronsRight}
              size="sm"
              color={nextDisabled ? colors.textDisabled : colors.textPrimary}
            />
          </Pressable>
        ) : null}
      </View>

      {showSummary ? (
        <AppText
          variant="caption"
          color="textSecondary"
          testID={testID ? `${testID}-summary` : undefined}
        >
          {`Page ${safeCurrentPage} of ${safeTotalPages}`}
        </AppText>
      ) : null}
    </View>
  );
}

export type { AppPaginationProps, AppPaginationSize } from './types';
export default AppPagination;
