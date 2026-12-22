import { StyledTab, StyledTabs } from './styles';

export const AppTab = ({ sx = {}, ...props }) => (
  <StyledTab sx={sx} {...props} />
);

export const AppTabs = ({
  items,
  tabs,
  children,
  sx = {},
  ...props
}) => {
  const list = items || tabs;
  return (
    <StyledTabs sx={sx} {...props}>
      {Array.isArray(list)
        ? list.map((item) => (
            <AppTab
              key={item.value}
              value={item.value}
              label={item.label}
              disabled={item.disabled}
              icon={item.icon}
              iconPosition={item.iconPosition}
            />
          ))
        : children}
    </StyledTabs>
  );
};

export default AppTabs;
