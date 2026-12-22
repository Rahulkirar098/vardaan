import React from 'react';
import { Box } from '@mui/material';

const KPIGrid = ({ children, columns, sx = {} }) => {
  const childCount = React.Children.count(children);
  const mdCols =
    columns ||
    (childCount === 1
      ? 1
      : childCount === 2
        ? 2
        : childCount === 3
          ? 3
          : 4);
  const smCols = mdCols === 1 ? 1 : 2;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: `repeat(${smCols}, minmax(0, 1fr))`,
          md: `repeat(${mdCols}, minmax(0, 1fr))`,
        },
        gap: 2,
        width: '100%',
        boxSizing: 'border-box',
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

export default KPIGrid;
