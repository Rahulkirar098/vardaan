import React from 'react';
import { Modal, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { AppModal, AppPagination } from '../src/components/common';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

function collectText(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAllByType(Text)
    .map(node => node.props?.children)
    .flat()
    .filter(
      (item): item is string =>
        typeof item === 'string' && item.trim().length > 0,
    );
}

describe('Phase 6 Advanced Interaction & Overlay Components', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  describe('AppModal', () => {
    it('renders title, description, footer, handles close, backdrop, Android back, and prevents duplicate close', async () => {
      const onClose = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppModal
            visible={true}
            onClose={onClose}
            title="Confirm Details"
            description="Review before continuing."
            size="large"
            footer={<Text>Modal Footer</Text>}
            testID="test-modal"
          >
            <Text>Modal Body</Text>
          </AppModal>,
        );
      });

      const modalNode = renderer!.root.findByType(Modal);
      expect(modalNode.props.visible).toBe(true);

      const texts = collectText(renderer!);
      expect(texts).toContain('Confirm Details');
      expect(texts).toContain('Review before continuing.');
      expect(texts).toContain('Modal Body');
      expect(texts).toContain('Modal Footer');

      const closeBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-modal-close',
      )[0];
      const backdrop = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-modal-backdrop',
      )[0];

      // Pressing close twice before parent hides visible fires only once
      await ReactTestRenderer.act(async () => {
        closeBtn.props.onPress();
        backdrop.props.onPress();
      });
      expect(onClose).toHaveBeenCalledTimes(1);

      // Reset visible cycle to test backdrop press and hardware back separately
      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppModal visible={false} onClose={onClose} testID="test-modal">
            <Text>Modal Body</Text>
          </AppModal>,
        );
      });
      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppModal
            visible={true}
            onClose={onClose}
            closeOnBackdropPress={false}
            testID="test-modal"
          >
            <Text>Modal Body</Text>
          </AppModal>,
        );
      });

      const lockedBackdrop = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-modal-backdrop',
      )[0];
      await ReactTestRenderer.act(async () => {
        lockedBackdrop.props.onPress();
      });
      expect(onClose).toHaveBeenCalledTimes(1);

      await ReactTestRenderer.act(async () => {
        renderer!.root.findByType(Modal).props.onRequestClose();
      });
      expect(onClose).toHaveBeenCalledTimes(2);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppPagination', () => {
    it('renders page window, disables boundaries, and invokes onPageChange', async () => {
      const onPageChange = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppPagination
            currentPage={1}
            totalPages={10}
            maxVisiblePages={5}
            showFirstLast
            onPageChange={onPageChange}
            testID="test-pagination"
          />,
        );
      });

      const prevBtn = renderer!.root.findByProps({
        testID: 'test-pagination-prev',
      });
      const firstBtn = renderer!.root.findByProps({
        testID: 'test-pagination-first',
      });
      const nextBtn = renderer!.root.findByProps({
        testID: 'test-pagination-next',
      });
      const page3Btn = renderer!.root.findByProps({
        testID: 'test-pagination-page-3',
      });

      expect(prevBtn.props.disabled).toBe(true);
      expect(firstBtn.props.disabled).toBe(true);
      expect(nextBtn.props.disabled).toBe(false);
      expect(
        renderer!.root.findByProps({ testID: 'test-pagination-summary' }).props
          .children,
      ).toBe('Page 1 of 10');

      await ReactTestRenderer.act(async () => {
        page3Btn.props.onPress();
      });
      expect(onPageChange).toHaveBeenCalledWith(3);

      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppPagination
            currentPage={10}
            totalPages={10}
            maxVisiblePages={5}
            showFirstLast
            onPageChange={onPageChange}
            testID="test-pagination"
          />,
        );
      });

      const lastPageNextBtn = renderer!.root.findByProps({
        testID: 'test-pagination-next',
      });
      const lastPageLastBtn = renderer!.root.findByProps({
        testID: 'test-pagination-last',
      });
      expect(lastPageNextBtn.props.disabled).toBe(true);
      expect(lastPageLastBtn.props.disabled).toBe(true);

      await ReactTestRenderer.act(async () => {
        renderer!.root
          .findByProps({ testID: 'test-pagination-prev' })
          .props.onPress();
      });
      expect(onPageChange).toHaveBeenCalledWith(9);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });
});
