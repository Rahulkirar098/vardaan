import { useMemo } from 'react';
import { Box, MenuItem, Typography } from '@mui/material';
import {
  PageNavButton,
  PageNumberButton,
  PaginationControlsWrap,
  PaginationSummaryWrap,
  RowsPerPageSelect,
  StyledPagination,
} from './styles';

function buildPageList(currentPageZero, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx);
  }
  const items = [];
  const start = Math.max(1, currentPageZero - 1);
  const end = Math.min(totalPages - 2, currentPageZero + 1);
  items.push(0);
  if (start > 1) items.push('ellipsis-left');
  for (let p = start; p <= end; p += 1) {
    items.push(p);
  }
  if (end < totalPages - 2) items.push('ellipsis-right');
  items.push(totalPages - 1);
  return items;
}

export function AppPagination({
  count = 0,
  page = 0,
  rowsPerPage = 100,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [10, 20, 25, 50, 100],
  component = 'div',
  sx,
  ...props
}) {
  const safeCount = Math.max(0, Number(count) || 0);
  const safeRowsPerPage = Math.max(1, Number(rowsPerPage) || 100);
  const totalPages = Math.max(1, Math.ceil(safeCount / safeRowsPerPage));
  const safePage = Math.min(Math.max(0, Number(page) || 0), totalPages - 1);

  const startRow = safeCount === 0 ? 0 : safePage * safeRowsPerPage + 1;
  const endRow = Math.min(safeCount, (safePage + 1) * safeRowsPerPage);

  const pageItems = useMemo(
    () => buildPageList(safePage, totalPages),
    [safePage, totalPages],
  );

  const normalizedOptions = useMemo(() => {
    const base = Array.isArray(rowsPerPageOptions) ? [...rowsPerPageOptions] : [10, 20, 50, 100];
    if (!base.includes(safeRowsPerPage)) {
      base.push(safeRowsPerPage);
    }
    return base.sort((a, b) => a - b);
  }, [rowsPerPageOptions, safeRowsPerPage]);

  const handleGoTo = (e, nextPageZero) => {
    const clamped = Math.min(Math.max(0, nextPageZero), totalPages - 1);
    if (clamped !== safePage) {
      onPageChange?.(e, clamped);
    }
  };

  return (
    <StyledPagination component={component} sx={sx} {...props}>
      <PaginationSummaryWrap>
        <Typography component="span" variant="body2" sx={{ fontSize: '0.8125rem', color: 'inherit' }}>
          {safeCount === 0 ? (
            'Showing 0 records'
          ) : (
            <>
              {'Showing '}
              <Box component="strong" sx={{ color: '#0F172A', fontWeight: 700 }}>
                {`${startRow}–${endRow}`}
              </Box>
              {' of '}
              <Box component="strong" sx={{ color: '#0F172A', fontWeight: 700 }}>
                {safeCount}
              </Box>
              {` record${safeCount === 1 ? '' : 's'}`}
            </>
          )}
        </Typography>

        {onRowsPerPageChange ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <RowsPerPageSelect
              size="small"
              value={safeRowsPerPage}
              onChange={onRowsPerPageChange}
              aria-label="Rows per page"
            >
              {normalizedOptions.map((opt) => (
                <MenuItem key={opt} value={opt} sx={{ fontSize: '0.8125rem' }}>
                  {`${opt} / page`}
                </MenuItem>
              ))}
            </RowsPerPageSelect>
          </Box>
        ) : null}
      </PaginationSummaryWrap>

      <PaginationControlsWrap>
        <PageNavButton
          disabled={safePage <= 0 || safeCount === 0}
          onClick={(e) => handleGoTo(e, safePage - 1)}
        >
          Previous
        </PageNavButton>

        {pageItems.map((item) =>
          typeof item === 'string' ? (
            <Typography
              key={item}
              variant="body2"
              sx={{ px: 0.5, color: 'text.disabled', userSelect: 'none' }}
            >
              …
            </Typography>
          ) : (
            <PageNumberButton
              key={item}
              active={item === safePage ? 1 : 0}
              onClick={(e) => handleGoTo(e, item)}
              aria-current={item === safePage ? 'page' : undefined}
            >
              {item + 1}
            </PageNumberButton>
          ),
        )}

        <PageNavButton
          disabled={safePage >= totalPages - 1 || safeCount === 0}
          onClick={(e) => handleGoTo(e, safePage + 1)}
        >
          Next
        </PageNavButton>
      </PaginationControlsWrap>
    </StyledPagination>
  );
}

export { StyledPagination };
export default AppPagination;
