import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { colors } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppTabItem, AppTabsProps } from './types';

export function AppTabs({
  tabs,
  value,
  defaultValue,
  onChange,
  variant = 'underline',
  fullWidth = false,
  accessibilityLabel = 'Tabs',
  style,
  testID,
}: AppTabsProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? tabs[0]?.value ?? '',
  );
  const activeValue = isControlled ? value : internalValue;

  const handleSelect = (tab: AppTabItem) => {
    if (tab.disabled) {
      return;
    }
    if (!isControlled) {
      setInternalValue(tab.value);
    }
    onChange?.(tab.value);
  };

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tablist"
      style={[
        variant === 'pill' ? styles.pillContainer : styles.underlineContainer,
        style,
      ]}
      testID={testID}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          fullWidth ? styles.fullWidthContent : undefined,
        ]}
      >
        {tabs.map(tab => {
          const isActive = tab.value === activeValue;
          const isDisabled = Boolean(tab.disabled);
          const textColor = isDisabled
            ? 'textDisabled'
            : isActive
              ? 'primaryDark'
              : 'textSecondary';

          return (
            <Pressable
              key={tab.value}
              accessibilityLabel={tab.label}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive, disabled: isDisabled }}
              disabled={isDisabled}
              onPress={() => handleSelect(tab)}
              style={[
                styles.tabBase,
                fullWidth ? styles.tabFullWidth : undefined,
                variant === 'pill' ? styles.tabPill : styles.tabUnderline,
                isActive
                  ? variant === 'pill'
                    ? styles.tabPillActive
                    : styles.tabUnderlineActive
                  : undefined,
                isDisabled ? styles.tabDisabled : undefined,
              ]}
              testID={testID ? `${testID}-tab-${tab.value}` : undefined}
            >
              {tab.icon ? (
                <AppIcon
                  icon={tab.icon}
                  size="sm"
                  color={colors[textColor]}
                />
              ) : null}

              <AppText
                variant="bodySmall"
                weight={isActive ? 'semibold' : 'medium'}
                color={textColor}
                numberOfLines={1}
              >
                {tab.label}
              </AppText>

              {tab.badge !== undefined ? (
                <View
                  style={[
                    styles.tabBadge,
                    isActive ? styles.tabBadgeActive : undefined,
                  ]}
                >
                  <AppText
                    variant="caption"
                    weight="semibold"
                    color={isActive ? 'primaryDark' : 'textSecondary'}
                  >
                    {String(tab.badge)}
                  </AppText>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export type { AppTabItem, AppTabsProps, AppTabsVariant } from './types';
export default AppTabs;
