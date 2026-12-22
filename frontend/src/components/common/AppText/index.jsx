import { StyledText, VARIANT_STYLE_MAP, WEIGHT_MAP } from './styles';

const MUI_VARIANTS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'subtitle1',
  'subtitle2',
  'body1',
  'body2',
  'caption',
  'button',
  'overline',
  'inherit',
]);

export const AppText = ({
  variant = 'body2',
  weight,
  sx = {},
  children,
  ...props
}) => {
  const customStyle = VARIANT_STYLE_MAP[variant];
  const resolvedMuiVariant = MUI_VARIANTS.has(variant) ? variant : 'body1';
  const resolvedWeight = weight ? WEIGHT_MAP[weight] ?? weight : undefined;

  return (
    <StyledText
      variant={resolvedMuiVariant}
      sx={{
        ...(customStyle && !MUI_VARIANTS.has(variant) ? customStyle : {}),
        ...(resolvedWeight !== undefined ? { fontWeight: resolvedWeight } : {}),
        ...sx,
      }}
      {...props}
    >
      {children}
    </StyledText>
  );
};

export default AppText;
