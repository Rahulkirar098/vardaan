import React from 'react';
import { Modal, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { Copy, Edit3, Share2, Trash2 } from 'lucide-react-native';
import {
  AppActionSheet,
  AppBottomSheet,
  AppMenu,
  AppModal,
  AppPagination,
  AppStepper,
  AppTooltip,
  type AppActionSheetItem,
  type AppMenuItem,
  type AppStepItem,
} from '../src/components/common';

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

  describe('AppBottomSheet', () => {
    it('supports open/close visibility, backdrop press, Android back, and animation cleanup', async () => {
      jest.useFakeTimers();
      const onClose = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppBottomSheet
            visible={true}
            onClose={onClose}
            title="Sheet Title"
            subtitle="Sheet Subtitle"
            footer={<Text>Sheet Footer</Text>}
            testID="test-sheet"
          >
            <Text>Sheet Content</Text>
          </AppBottomSheet>,
        );
        jest.runAllTimers();
      });

      expect(renderer!.root.findByType(Modal).props.visible).toBe(true);
      const texts = collectText(renderer!);
      expect(texts).toContain('Sheet Title');
      expect(texts).toContain('Sheet Subtitle');
      expect(texts).toContain('Sheet Content');
      expect(texts).toContain('Sheet Footer');

      const backdrop = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-sheet-backdrop',
      )[0];
      await ReactTestRenderer.act(async () => {
        backdrop.props.onPress();
      });
      expect(onClose).toHaveBeenCalledTimes(1);

      // Re-open cycle and test Android hardware back
      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppBottomSheet visible={false} onClose={onClose} testID="test-sheet">
            <Text>Sheet Content</Text>
          </AppBottomSheet>,
        );
      });
      await ReactTestRenderer.act(async () => {
        jest.advanceTimersByTime(300);
      });
      expect(renderer!.root.findByType(Modal).props.visible).toBe(false);

      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppBottomSheet visible={true} onClose={onClose} testID="test-sheet">
            <Text>Sheet Content</Text>
          </AppBottomSheet>,
        );
      });
      await ReactTestRenderer.act(async () => {
        jest.advanceTimersByTime(300);
      });

      await ReactTestRenderer.act(async () => {
        renderer!.root.findByType(Modal).props.onRequestClose();
      });
      expect(onClose).toHaveBeenCalledTimes(2);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppActionSheet', () => {
    it('triggers action selection, blocks disabled actions, and handles cancel', async () => {
      jest.useFakeTimers();
      const onClose = jest.fn();
      const onSelect = jest.fn();
      const onCancel = jest.fn();
      const disabledActionPress = jest.fn();

      const actions: AppActionSheetItem[] = [
        { id: 'share', label: 'Share', icon: Share2 },
        {
          id: 'locked',
          label: 'Disabled Action',
          disabled: true,
          onPress: disabledActionPress,
        },
        { id: 'delete', label: 'Delete', icon: Trash2, destructive: true },
      ];

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppActionSheet
            visible={true}
            onClose={onClose}
            title="Select Action"
            description="Available options"
            actions={actions}
            onSelect={onSelect}
            onCancel={onCancel}
            testID="test-action-sheet"
          />,
        );
        jest.runAllTimers();
      });

      const shareBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-action-sheet-action-0',
      )[0];
      const disabledBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-action-sheet-action-1',
      )[0];

      expect(disabledBtn.props.disabled).toBe(true);
      expect(disabledBtn.props.accessibilityState).toEqual({ disabled: true });

      await ReactTestRenderer.act(async () => {
        shareBtn.props.onPress();
      });
      expect(onSelect).toHaveBeenCalledWith(actions[0], 0);
      expect(onClose).toHaveBeenCalledTimes(1);

      const cancelBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-action-sheet-cancel',
      )[0];
      await ReactTestRenderer.act(async () => {
        cancelBtn.props.onPress();
      });
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(disabledActionPress).not.toHaveBeenCalled();

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppMenu', () => {
    it('opens via trigger, selects items, ignores disabled items, and dismisses on outside press', async () => {
      const onSelect = jest.fn();
      const items: AppMenuItem[] = [
        { id: 'edit', label: 'Edit', icon: Edit3 },
        { id: 'copy', label: 'Duplicate', icon: Copy, disabled: true },
        { id: 'delete', label: 'Delete', icon: Trash2, destructive: true },
      ];

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppMenu
            items={items}
            onSelect={onSelect}
            trigger={<Text>Open Actions</Text>}
            testID="test-menu"
          />,
        );
      });

      expect(renderer!.root.findByType(Modal).props.visible).toBe(false);

      const triggerBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-menu-trigger',
      )[0];
      await ReactTestRenderer.act(async () => {
        triggerBtn.props.onPress();
      });

      expect(renderer!.root.findByType(Modal).props.visible).toBe(true);

      const editItem = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'menuitem' &&
          node.props?.testID === 'test-menu-item-0',
      )[0];
      const disabledItem = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'menuitem' &&
          node.props?.testID === 'test-menu-item-1',
      )[0];
      expect(disabledItem.props.disabled).toBe(true);

      await ReactTestRenderer.act(async () => {
        editItem.props.onPress();
      });
      expect(onSelect).toHaveBeenCalledWith(items[0], 0);
      expect(renderer!.root.findByType(Modal).props.visible).toBe(false);

      // Re-open and dismiss via outside backdrop tap
      await ReactTestRenderer.act(async () => {
        triggerBtn.props.onPress();
      });
      expect(renderer!.root.findByType(Modal).props.visible).toBe(true);

      const backdrop = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-menu-backdrop',
      )[0];
      await ReactTestRenderer.act(async () => {
        backdrop.props.onPress();
      });
      expect(renderer!.root.findByType(Modal).props.visible).toBe(false);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppTooltip', () => {
    it('toggles visibility on press, supports placement, and dismisses on outside tap', async () => {
      const onVisibleChange = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppTooltip
            text="Helpful tooltip note"
            placement="bottom"
            onVisibleChange={onVisibleChange}
            testID="test-tooltip"
          >
            <Text>Info Icon</Text>
          </AppTooltip>,
        );
      });

      expect(renderer!.root.findByType(Modal).props.visible).toBe(false);

      const trigger = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-tooltip-trigger',
      )[0];
      await ReactTestRenderer.act(async () => {
        trigger.props.onPress();
      });

      expect(renderer!.root.findByType(Modal).props.visible).toBe(true);
      expect(onVisibleChange).toHaveBeenCalledWith(true);
      expect(collectText(renderer!)).toContain('Helpful tooltip note');

      const backdrop = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'test-tooltip-backdrop',
      )[0];
      await ReactTestRenderer.act(async () => {
        backdrop.props.onPress();
      });

      expect(renderer!.root.findByType(Modal).props.visible).toBe(false);
      expect(onVisibleChange).toHaveBeenCalledWith(false);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppStepper', () => {
    const steps: AppStepItem[] = [
      { id: 's1', label: 'Details', description: 'Step 1' },
      { id: 's2', label: 'Review', description: 'Step 2' },
      { id: 's3', label: 'Confirm', description: 'Step 3' },
      { id: 's4', label: 'Locked', disabled: true },
    ];

    it('renders completed, active, upcoming, disabled states and supports selection', async () => {
      const onStepChange = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <>
            <AppStepper
              steps={steps}
              defaultStep={1}
              onStepChange={onStepChange}
              orientation="horizontal"
              testID="test-stepper"
            />
            <AppStepper
              steps={steps}
              activeStep={2}
              orientation="vertical"
              testID="test-stepper-vertical"
            />
          </>,
        );
      });

      const step0 = renderer!.root.findByProps({ testID: 'test-stepper-step-0' });
      const step1 = renderer!.root.findByProps({ testID: 'test-stepper-step-1' });
      const step2 = renderer!.root.findByProps({ testID: 'test-stepper-step-2' });
      const step3 = renderer!.root.findByProps({ testID: 'test-stepper-step-3' });

      expect(step0.props.accessibilityHint).toContain('completed');
      expect(step1.props.accessibilityHint).toContain('active');
      expect(step1.props.accessibilityState).toEqual({
        selected: true,
        disabled: false,
      });
      expect(step2.props.accessibilityHint).toContain('upcoming');
      expect(step3.props.accessibilityState.disabled).toBe(true);

      await ReactTestRenderer.act(async () => {
        step2.props.onPress();
      });
      expect(onStepChange).toHaveBeenCalledWith(2);

      const updatedStep2 = renderer!.root.findByProps({
        testID: 'test-stepper-step-2',
      });
      expect(updatedStep2.props.accessibilityState.selected).toBe(true);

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
