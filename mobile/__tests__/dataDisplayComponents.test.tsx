import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { FileText, Users } from 'lucide-react-native';
import {
  AppAvatar,
  AppListItem,
  AppStatCard,
  AppTabs,
  type AppTabItem,
} from '../src/components/common';

function collectText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .flat()
    .filter(
      (item): item is string =>
        typeof item === 'string' && item.trim().length > 0,
    );
}

describe('Phase 5 Data Display Components', () => {
  describe('AppAvatar', () => {
    it('renders initials from name and supports explicit initials, sizes, and status dot', async () => {
      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <>
            <AppAvatar
              name="Ananya Sharma"
              size="small"
              status="online"
              testID="avatar-multi"
            />
            <AppAvatar
              name="Kiran"
              size="medium"
              status="away"
              testID="avatar-single"
            />
            <AppAvatar
              initials="mn"
              size="large"
              status="busy"
              testID="avatar-explicit"
            />
            <AppAvatar
              name="Rohan Verma"
              size="xlarge"
              status="offline"
              showStatus={false}
              testID="avatar-no-status"
            />
          </>,
        );
      });

      expect(
        renderer!.root.findByProps({ testID: 'avatar-multi-initials' }).props
          .children,
      ).toBe('AS');
      expect(
        renderer!.root.findByProps({ testID: 'avatar-single-initials' }).props
          .children,
      ).toBe('K');
      expect(
        renderer!.root.findByProps({ testID: 'avatar-explicit-initials' }).props
          .children,
      ).toBe('MN');

      expect(
        renderer!.root.findByProps({ testID: 'avatar-multi-status' }),
      ).toBeDefined();
      expect(
        renderer!.root.findAllByProps({ testID: 'avatar-no-status-status' }),
      ).toHaveLength(0);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });

    it('renders image and falls back to initials when image loading fails, resetting on source change', async () => {
      const source1 = { uri: 'https://example.com/one.png' };
      const source2 = { uri: 'https://example.com/two.png' };

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppAvatar source={source1} name="Priya Nair" testID="avatar-img" />,
        );
      });

      const img = renderer!.root.findByProps({ testID: 'avatar-img-image' });
      expect(img).toBeDefined();

      await ReactTestRenderer.act(async () => {
        img.props.onError();
      });

      expect(
        renderer!.root.findByProps({ testID: 'avatar-img-initials' }).props
          .children,
      ).toBe('PN');

      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppAvatar source={source2} name="Priya Nair" testID="avatar-img" />,
        );
      });

      expect(
        renderer!.root.findByProps({ testID: 'avatar-img-image' }),
      ).toBeDefined();

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppListItem', () => {
    it('renders title, subtitle, avatar, badge, and handles press', async () => {
      const onPress = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppListItem
            title="Ananya Sharma"
            subtitle="Coordinator"
            avatar={{ name: 'Ananya Sharma', status: 'online' }}
            badge={{ label: 'Active', variant: 'success' }}
            showChevron
            showDivider
            onPress={onPress}
            testID="list-item"
          />,
        );
      });

      const texts = collectText(renderer!);
      expect(texts).toContain('Ananya Sharma');
      expect(texts).toContain('Coordinator');
      expect(texts).toContain('Active');

      const rowButton = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'list-item',
      )[0];
      await ReactTestRenderer.act(async () => {
        rowButton.props.onPress();
      });
      expect(onPress).toHaveBeenCalledTimes(1);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });

    it('supports disabled and non-interactive modes', async () => {
      const onPress = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <>
            <AppListItem
              title="Read Only Row"
              leftIcon={FileText}
              testID="list-static"
            />
            <AppListItem
              title="Disabled Row"
              disabled
              onPress={onPress}
              testID="list-disabled"
            />
          </>,
        );
      });

      const staticButtons = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'list-static',
      );
      expect(staticButtons).toHaveLength(0);

      const disabledRow = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'list-disabled',
      )[0];
      expect(disabledRow.props.disabled).toBe(true);
      expect(disabledRow.props.accessibilityState).toEqual({ disabled: true });

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppTabs', () => {
    const tabs: AppTabItem[] = [
      { label: 'Overview', value: 'overview', badge: 2 },
      { label: 'Logs', value: 'logs' },
      { label: 'Locked', value: 'locked', disabled: true },
    ];

    it('switches active tab in uncontrolled mode and fires onChange', async () => {
      const onChange = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppTabs
            tabs={tabs}
            defaultValue="overview"
            onChange={onChange}
            variant="pill"
            testID="tabs"
          />,
        );
      });

      const tabOverview = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'tab' &&
          node.props?.testID === 'tabs-tab-overview',
      )[0];
      const tabLogs = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'tab' &&
          node.props?.testID === 'tabs-tab-logs',
      )[0];
      const tabLocked = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'tab' &&
          node.props?.testID === 'tabs-tab-locked',
      )[0];

      expect(tabOverview.props.accessibilityState).toEqual({
        selected: true,
        disabled: false,
      });
      expect(tabLocked.props.accessibilityState).toEqual({
        selected: false,
        disabled: true,
      });

      await ReactTestRenderer.act(async () => {
        tabLogs.props.onPress();
      });

      expect(onChange).toHaveBeenCalledWith('logs');

      const updatedLogsTab = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'tab' &&
          node.props?.testID === 'tabs-tab-logs',
      )[0];
      expect(updatedLogsTab.props.accessibilityState.selected).toBe(true);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppStatCard', () => {
    it('renders label, value, subtitle, trend directions, and handles press', async () => {
      const onPress = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <>
            <AppStatCard
              label="Total Staff"
              value={142}
              subtitle="Active roster"
              icon={Users}
              trend="+8%"
              trendDirection="up"
              onPress={onPress}
              testID="stat-up"
            />
            <AppStatCard
              label="Open Alerts"
              value={3}
              trend="-1"
              trendDirection="down"
              variant="compact"
              testID="stat-down"
            />
          </>,
        );
      });

      const texts = collectText(renderer!);
      expect(texts).toContain('Total Staff');
      expect(texts).toContain('142');
      expect(texts).toContain('+8%');
      expect(texts).toContain('Active roster');
      expect(texts).toContain('Open Alerts');
      expect(texts).toContain('3');
      expect(texts).toContain('-1');

      const pressable = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'stat-up',
      )[0];
      await ReactTestRenderer.act(async () => {
        pressable.props.onPress();
      });
      expect(onPress).toHaveBeenCalledTimes(1);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });
});
