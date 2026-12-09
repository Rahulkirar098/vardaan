import React from 'react';
import { View } from 'react-native';
import type { ColorValue } from 'react-native';
import { colors, type ColorToken } from '../../../theme';
import { AppEmptyState } from '../AppEmptyState';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { STATUS_COLORS, styles } from './styles';
import type { AppTimelineItem, AppTimelineProps } from './types';

function resolveMarkerColor(item: AppTimelineItem): ColorValue {
  if (item.color !== undefined) {
    if (typeof item.color === 'string' && item.color in colors) {
      return colors[item.color as ColorToken];
    }
    return item.color;
  }
  return STATUS_COLORS[item.status ?? 'active'];
}

export function AppTimeline({
  items,
  renderItem,
  emptyTitle = 'No timeline events',
  emptyDescription,
  style,
  testID,
}: AppTimelineProps) {
  if (items.length === 0) {
    return (
      <View style={[styles.container, style]} testID={testID}>
        <AppEmptyState
          title={emptyTitle}
          description={emptyDescription}
          centered={false}
          testID={testID ? `${testID}-empty` : undefined}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, style]} testID={testID}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const markerColor = resolveMarkerColor(item);
        const itemKey = item.id ?? `${item.title}-${index}`;

        return (
          <View
            key={itemKey}
            style={styles.itemRow}
            testID={testID ? `${testID}-item-${index}` : undefined}
          >
            <View style={styles.railColumn}>
              {item.icon ? (
                <View
                  style={[styles.iconMarker, { backgroundColor: markerColor }]}
                  testID={testID ? `${testID}-marker-${index}` : undefined}
                >
                  <AppIcon icon={item.icon} size="xs" color={colors.white} />
                </View>
              ) : (
                <View
                  style={[styles.dotMarker, { backgroundColor: markerColor }]}
                  testID={testID ? `${testID}-marker-${index}` : undefined}
                />
              )}

              {!isLast ? (
                <View
                  style={styles.connector}
                  testID={testID ? `${testID}-connector-${index}` : undefined}
                />
              ) : null}
            </View>

            <View
              style={[
                styles.contentColumn,
                isLast ? styles.lastContentColumn : undefined,
              ]}
            >
              {renderItem ? (
                renderItem(item, index)
              ) : (
                <>
                  <View style={styles.headerRow}>
                    <AppText
                      variant="bodySmall"
                      weight="semibold"
                      color="textPrimary"
                      style={styles.title}
                    >
                      {item.title}
                    </AppText>
                    {item.timestamp ? (
                      <AppText variant="caption" color="textSecondary">
                        {item.timestamp}
                      </AppText>
                    ) : null}
                  </View>

                  {item.description ? (
                    <AppText variant="bodySmall" color="textSecondary">
                      {item.description}
                    </AppText>
                  ) : null}

                  {item.renderContent ? (
                    <View style={styles.customContent}>
                      {item.renderContent()}
                    </View>
                  ) : null}
                </>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export type {
  AppTimelineItem,
  AppTimelineProps,
  AppTimelineStatus,
} from './types';
export default AppTimeline;
