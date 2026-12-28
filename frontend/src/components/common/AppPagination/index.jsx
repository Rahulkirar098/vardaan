import { StyledPagination } from './styles';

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
  return (
    <StyledPagination
      component={component}
      count={count}
      page={page}
      onPageChange={onPageChange}
      rowsPerPage={rowsPerPage}
      onRowsPerPageChange={onRowsPerPageChange}
      rowsPerPageOptions={rowsPerPageOptions}
      sx={sx}
      {...props}
    />
  );
}

export { StyledPagination };
export default AppPagination;
