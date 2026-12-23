import { Box, Skeleton } from '@mui/material';
import { skeletonStyles } from './styles';

export function AppSkeleton({
  width = '100%',
  height = 16,
  borderRadius = 'sm',
  variant = 'rectangular',
  count = 1,
  gap = 1,
  sx,
  ...props
}) {
  const safeCount = Math.max(1, Math.floor(count));
  const muiVariant = variant === 'circular' ? 'circular' : variant === 'text' ? 'text' : 'rounded';

  if (safeCount === 1) {
    return (
      <Skeleton
        variant={muiVariant}
        width={width}
        height={height}
        sx={skeletonStyles.base(borderRadius, sx)}
        {...props}
      />
    );
  }

  return (
    <Box sx={skeletonStyles.group(gap)}>
      {Array.from({ length: safeCount }, (_, idx) => (
        <Skeleton
          key={idx}
          variant={muiVariant}
          width={width}
          height={height}
          sx={skeletonStyles.base(borderRadius, sx)}
          {...props}
        />
      ))}
    </Box>
  );
}

export default AppSkeleton;
