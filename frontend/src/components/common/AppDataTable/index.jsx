import { useState, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { EmptyState } from '../AppEmptyState';
import { Loading } from '../AppLoader';
import { AppPagination } from '../AppPagination';
import {
  TableWrapper,
  StyledTableContainer,
  StyledHeadCell,
  StyledBodyCell,
} from './styles';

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

export { TableWrapper };

const DataTable = ({
  columns = [],
  rows = [],
  getRowKey,
  renderCell,
  renderActions,
  toolbar,
  headerContent,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyIcon,
  emptyActionLabel,
  onEmptyAction,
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
  serialNumberLabel = 'S.NO.',
  serialNumberAlign = 'left',
  startIndex,
  renderSerialNumber,
  pagination = true,
  rowsPerPageOptions = [10, 20, 25, 50, 100],
  defaultRowsPerPage = 100,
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

  const maxClientPage = Math.max(0, Math.ceil(rows.length / clientRowsPerPage) - 1);
  const activePage = isServerPagination
    ? Math.max(0, (paginationConfig.page || 1) - 1)
    : clientPage > maxClientPage
    ? 0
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

  const toolbarSection = toolbar ? (
    <Box
      sx={{
        p: 2,
        borderBottom: '1px solid #F1F5F9',
        backgroundColor: '#FFFFFF',
      }}
    >
      {toolbar}
    </Box>
  ) : null;

  if (loading) {
    return (
      <TableWrapper sx={wrapperSx}>
        {toolbarSection}
        {headerContent}
        <Box sx={{ p: 3 }}>
          <Loading label="Loading…" height="auto" />
        </Box>
      </TableWrapper>
    );
  }

  if (!rows.length) {
    return (
      <TableWrapper sx={wrapperSx}>
        {toolbarSection}
        {headerContent}
        <Box sx={{ p: 3 }}>
          <EmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
          />
        </Box>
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
      {toolbarSection}
      {headerContent}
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
                    textAlign: column.align || 'left',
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
                  align="left"
                  sx={{
                    width: 120,
                    minWidth: 100,
                    textAlign: 'left',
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
                    transition: 'background-color 140ms ease',
                    '&:hover': {
                      backgroundColor: '#F8FAFC',
                    },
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
                        textAlign: column.align || 'left',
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
                      align="left"
                      sx={{
                        whiteSpace: 'nowrap',
                        minWidth: 100,
                        textAlign: 'left',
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
        <AppPagination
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