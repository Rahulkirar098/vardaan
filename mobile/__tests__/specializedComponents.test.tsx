import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Plus } from 'lucide-react-native';
import { AppIconButton } from '../src/components/common';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

describe('Phase 7 Specialized & Utility Components', () => {
  describe('AppIconButton', () => {
    it('supports variants, onPress, disabled, and loading states', async () => {
      const onPress = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <>
            <AppIconButton
              icon={Plus}
              variant="primary"
              accessibilityLabel="Add item"
              onPress={onPress}
              testID="icon-btn-primary"
            />
            <AppIconButton
              icon={Plus}
              variant="outline"
              shape="rounded"
              size="small"
              accessibilityLabel="Small add"
              testID="icon-btn-small"
            />
            <AppIconButton
              icon={Plus}
              loading
              accessibilityLabel="Loading action"
              onPress={onPress}
              testID="icon-btn-loading"
            />
          </>,
        );
      });

      const primary = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'icon-btn-primary',
      )[0];
      await ReactTestRenderer.act(async () => {
        primary.props.onPress();
      });
      expect(onPress).toHaveBeenCalledTimes(1);

      const loadingBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'icon-btn-loading',
      )[0];
      expect(loadingBtn.props.accessibilityState).toEqual({
        disabled: true,
        busy: true,
      });
      expect(
        renderer!.root.findByProps({ testID: 'icon-btn-loading-loading' }),
      ).toBeDefined();

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });
});
