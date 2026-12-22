import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { colors as themeColors, radius, shadows } from '../../../theme';
import { EmptyState } from '../AppEmptyState';
import { Loading } from '../AppLoader';

const isNotEmpty = (value) => value !== null && value !== undefined && value !== '';

const MissingValue = ({ column }) => {
  const fallback = column.empty || '—';

  if (typeof fallback === 'string') {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {fallback}
      </Typography>
    );
  }

  return fallback;
};

const CellValue = ({ row, column, renderCell }) => {
  if (renderCell) {
    return renderCell(row, column);
  }

  if (typeof column.renderCell === 'function') {
    return column.renderCell(row, column);
  }

  if (typeof column.render === 'function') {
    return column.render(row, column);
  }

  const value = row?.[column.key];

  if (!isNotEmpty(value)) {
    return <MissingValue column={column} />;
  }

  return String(value);
};

const TableWrapper = styled(Box)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    width: '100%',
    maxWidth: '100%',
    border: `1px solid ${colors.border || themeColors.border}`,
    borderRadius: `${radius.md}px`,
    backgroundColor: colors.surface || themeColors.surface,
    boxShadow: shadows.none,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };
});

const StyledTableContainer = styled(TableContainer)({
  width: '100%',
  maxWidth: '100%',
  overflowX: 'auto',
  overflowY: 'hidden',
  WebkitOverflowScrolling: 'touch',
});

const StyledHeadCell = styled(TableCell)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    backgroundColor: colors.background || themeColors.background,
    color: colors.textSecondary || themeColors.textSecondary,
    fontSize: '0.75rem', // 12px (mobile caption)
    fontWeight: 600,
    borderBottom: `1px solid ${colors.border || themeColors.border}`,
    padding: '10px 12px',
    whiteSpace: 'nowrap',
  };
});

const StyledBodyCell = styled(TableCell)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    borderBottom: `1px solid ${colors.border || themeColors.border}`,
    padding: '12px',
    fontSize: '0.875rem', // 14px (mobile bodySmall)
    color: colors.textPrimary || themeColors.textPrimary,
  };
});

const StyledPagination = styled(TablePagination)(({ theme }) => {
  const colors = theme.custom?.colors || themeColors;
  return {
    borderTop: `1px solid ${colors.border || themeColors.border}`,
    backgroundColor: colors.surface || themeColors.surface,
    color: colors.textSecondary || themeColors.textSecondary,
    overflow: 'visible',
    '& .MuiTablePagination-toolbar': {
      minHeight: 52,
      paddingLeft: 18,
      paddingRight: 18,
    },
    '& .MuiTablePagination-selectLabel': {
      fontSize: '0.8125rem',
      fontWeight: 500,
      color: colors.textSecondary || themeColors.textSecondary,
    },
    '& .MuiTablePagination-displayedRows': {
      fontSize: '0.8125rem',
      fontWeight: 500,
      color: colors.textSecondary || themeColors.textSecondary,
    },
    '& .MuiTablePagination-select': {
      fontSize: '0.8125rem',
      fontWeight: 600,
      color: colors.textPrimary || themeColors.textPrimary,
    },
    '& .MuiTablePagination-actions': {
      color: colors.textPrimary || themeColors.textPrimary,
    },
  };
});

const DataTable = ({
  columns = [],
  rows = [],
  getRowKey,
  renderCell,
  renderActions,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyIcon,
  loading = false,
  onRowClick,
  minWidth,
  stickyHeader = false,
  maxHeight,
  size = 'medium',
  wrapperSx,
  headRowSx,
  headCellSx,
  bodyRowSx,
  bodyCellSx,
  showSerialNumber = true,
  serialNumberLabel = 'S.No.',
  serialNumberAlign = 'center',
  startIndex,
  renderSerialNumber,
  pagination = true,
  rowsPerPageOptions = [10, 20, 25, 50, 100],
  defaultRowsPerPage = 10,
}) => {
  const isPaginationEnabled = Boolean(pagination);
  const paginationConfig = typeof pagination === 'object' ? pagination : {};
  const isServerPagination = Boolean(
    paginationConfig.server || typeof paginationConfig.onPageChange === 'function'
  );

  const initialRowsPerPage =
    paginationConfig.pageSize || paginationConfig.limit || defaultRowsPerPage;

  const [clientPage, setClientPage] = useState(0);
  const [clientRowsPerPage, setClientRowsPerPage] = useState(initialRowsPerPage);

  // Auto-reset page if filtering/search reduced rows count below current page
  useEffect(() => {
    if (!isServerPagination && clientPage > 0 && clientPage * clientRowsPerPage >= rows.length) {
      setClientPage(0);
    }
  }, [rows.length, clientPage, clientRowsPerPage, isServerPagination]);

  const activePage = isServerPagination
    ? Math.max(0, (paginationConfig.page || 1) - 1)
    : clientPage;

  const activeRowsPerPage = isServerPagination
    ? (paginationConfig.pageSize || paginationConfig.limit || defaultRowsPerPage)
    : clientRowsPerPage;

  const totalCount = isServerPagination
    ? (paginationConfig.total ?? rows.length)
    : rows.length;

  const effectiveRowsPerPageOptions = useMemo(() => {
    const baseOptions = paginationConfig.rowsPerPageOptions || rowsPerPageOptions;
    if (baseOptions.includes(activeRowsPerPage)) {
      return baseOptions;
    }
    return [...baseOptions, activeRowsPerPage].sort((a, b) => a - b);
  }, [paginationConfig.rowsPerPageOptions, rowsPerPageOptions, activeRowsPerPage]);

  const displayedRows = useMemo(() => {
    if (!isPaginationEnabled || isServerPagination) {
      return rows;
    }
    const start = clientPage * clientRowsPerPage;
    return rows.slice(start, start + clientRowsPerPage);
  }, [rows, isPaginationEnabled, isServerPagination, clientPage, clientRowsPerPage]);

  const handlePageChange = (event, newPage) => {
    if (isServerPagination) {
      paginationConfig.onPageChange?.(newPage + 1);
    } else {
      setClientPage(newPage);
    }
  };

  const handleRowsPerPageChange = (event) => {
    const newLimit = parseInt(event.target.value, 10);
    if (isServerPagination) {
      const onRowsChange = paginationConfig.onRowsPerPageChange || paginationConfig.onLimitChange;
      onRowsChange?.(newLimit);
    } else {
      setClientRowsPerPage(newLimit);
      setClientPage(0);
    }
  };

  const baseStartIndex =
    startIndex !== undefined
      ? startIndex
      : isPaginationEnabled
      ? (activePage * activeRowsPerPage) + 1
      : 1;

  if (loading) {
    return (
      <TableWrapper>
        <Loading label="Loading…" height="auto" />
      </TableWrapper>
    );
  }

  if (!rows.length) {
    return (
      <TableWrapper>
        <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />
      </TableWrapper>
    );
  }

  const calculatedMinWidth = Math.max(
    650,
    (columns.length + (showSerialNumber ? 0.5 : 0) + (renderActions ? 1 : 0)) * 100
  );
  const effectiveMinWidth = minWidth || calculatedMinWidth;

  const shouldRenderPagination =
    isPaginationEnabled &&
    (!paginationConfig.hideOnSinglePage || totalCount > activeRowsPerPage);

  return (
    <TableWrapper sx={wrapperSx}>
      <StyledTableContainer
        sx={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}
      >
        <Table
          stickyHeader={stickyHeader}
          size={size}
          sx={{ minWidth: effectiveMinWidth, width: '100%', tableLayout: 'auto' }}
        >
          <TableHead>
            <TableRow sx={headRowSx}>
              {showSerialNumber && (
                <StyledHeadCell
                  key="__serial_number__"
                  align={serialNumberAlign}
                  sx={{
                    width: 64,
                    minWidth: 54,
                    maxWidth: 72,
                    px: 1.5,
                    textAlign: serialNumberAlign,
                    ...headCellSx,
                  }}
                >
                  {serialNumberLabel}
                </StyledHeadCell>
              )}
              {columns.map((column) => (
                <StyledHeadCell
                  key={column.key}
                  align={column.align || 'left'}
                  sx={{
                    width: column.width,
                    minWidth: column.minWidth || (column.key === 'employee' || column.key === 'name' ? 180 : undefined),
                    maxWidth: column.maxWidth,
                    ...headCellSx,
                    ...column.headerSx,
                  }}
                >
                  {typeof column.renderHeader === 'function'
                    ? column.renderHeader(column)
                    : column.label}
                </StyledHeadCell>
              ))}
              {renderActions && (
                <StyledHeadCell
                  align="right"
                  sx={{
                    width: 120,
                    minWidth: 100,
                    ...headCellSx,
                  }}
                >
                  Actions
                </StyledHeadCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedRows.map((row, index) => {
              const rowKey = getRowKey ? getRowKey(row, index) : index;

              return (
                <TableRow
                  key={rowKey}
                  hover
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  sx={{
                    cursor: onRowClick ? 'pointer' : 'default',
                    '&:last-of-type td': {
                      borderBottom: shouldRenderPagination ? undefined : 'none',
                    },
                    ...bodyRowSx,
                  }}
                >
                  {showSerialNumber && (
                    <StyledBodyCell
                      key="__serial_number__"
                      align={serialNumberAlign}
                      sx={{
                        width: 64,
                        minWidth: 54,
                        maxWidth: 72,
                        px: 1.5,
                        textAlign: serialNumberAlign,
                        color: 'text.secondary',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        fontVariantNumeric: 'tabular-nums',
                        ...bodyCellSx,
                      }}
                    >
                      {typeof renderSerialNumber === 'function'
                        ? renderSerialNumber(row, index, baseStartIndex + index)
                        : baseStartIndex + index}
                    </StyledBodyCell>
                  )}
                  {columns.map((column) => (
                    <StyledBodyCell
                      key={column.key}
                      align={column.align || 'left'}
                      sx={{
                        width: column.width,
                        minWidth: column.minWidth || (column.key === 'employee' || column.key === 'name' ? 180 : undefined),
                        maxWidth: column.maxWidth,
                        whiteSpace: column.whiteSpace || (column.key === 'employee' ? 'normal' : 'nowrap'),
                        ...bodyCellSx,
                        ...column.cellSx,
                      }}
                    >
                      <CellValue row={row} column={column} renderCell={renderCell} />
                    </StyledBodyCell>
                  ))}
                  {renderActions && (
                    <StyledBodyCell
                      align="right"
                      sx={{
                        whiteSpace: 'nowrap',
                        minWidth: 100,
                        ...bodyCellSx,
                      }}
                    >
                      {renderActions(row)}
                    </StyledBodyCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </StyledTableContainer>
      {shouldRenderPagination && (
        <StyledPagination
          component="div"
          count={totalCount}
          page={activePage}
          onPageChange={handlePageChange}
          rowsPerPage={activeRowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={effectiveRowsPerPageOptions}
        />
      )}
    </TableWrapper>
  );
};

export const AppDataTable = DataTable;
export { DataTable };
export default AppDataTable;