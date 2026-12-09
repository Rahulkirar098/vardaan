import React from 'react';
import { Modal, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { Check, Plus } from 'lucide-react-native';
import {
  AppChip,
  AppDateRangePicker,
  AppFilePicker,
  AppIconButton,
  AppImagePicker,
  AppOtpInput,
  AppPhoneInput,
  type AppDateRange,
  type AppPickedFile,
  type AppPickedImage,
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
              icon={Check}
              variant="ghost"
              disabled
              accessibilityLabel="Disabled action"
              onPress={onPress}
              testID="icon-btn-disabled"
            />
            <AppIconButton
              icon={Check}
              variant="danger"
              loading
              accessibilityLabel="Loading action"
              testID="icon-btn-loading"
            />
          </>,
        );
      });

      const primaryBtn = renderer!.root.findByProps({
        testID: 'icon-btn-primary',
      });
      await ReactTestRenderer.act(async () => {
        primaryBtn.props.onPress();
      });
      expect(onPress).toHaveBeenCalledTimes(1);

      const disabledBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'icon-btn-disabled',
      )[0];
      expect(disabledBtn.props.disabled).toBe(true);
      expect(disabledBtn.props.accessibilityState).toEqual({
        disabled: true,
        busy: false,
      });

      const loadingBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'icon-btn-loading',
      )[0];
      expect(loadingBtn.props.disabled).toBe(true);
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

  describe('AppChip', () => {
    it('supports selection, removal, variants, and disabled state', async () => {
      const onPress = jest.fn();
      const onRemove = jest.fn();
      const disabledPress = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <>
            <AppChip
              label="Active Tag"
              variant="outlined"
              color="primary"
              selected
              onPress={onPress}
              onRemove={onRemove}
              testID="chip-interactive"
            />
            <AppChip
              label="Locked Tag"
              variant="soft"
              color="neutral"
              disabled
              removable
              onPress={disabledPress}
              testID="chip-disabled"
            />
          </>,
        );
      });

      const interactiveChip = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'chip-interactive',
      )[0];
      expect(interactiveChip.props.accessibilityState).toEqual({
        selected: true,
        disabled: false,
      });

      await ReactTestRenderer.act(async () => {
        interactiveChip.props.onPress();
      });
      expect(onPress).toHaveBeenCalledTimes(1);

      const removeBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'chip-interactive-remove',
      )[0];
      await ReactTestRenderer.act(async () => {
        removeBtn.props.onPress();
      });
      expect(onRemove).toHaveBeenCalledTimes(1);

      const disabledChip = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'chip-disabled',
      )[0];
      expect(disabledChip.props.disabled).toBe(true);
      expect(
        renderer!.root.findAll(
          node =>
            node.props?.accessibilityRole === 'button' &&
            node.props?.testID === 'chip-disabled-remove',
        )[0].props.disabled,
      ).toBe(true);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppPhoneInput', () => {
    it('supports country code selection, controlled phone entry, and validation display', async () => {
      const onChangeText = jest.fn();
      const onCountryChange = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppPhoneInput
            label="Phone"
            value="98765"
            defaultCountryCode="IN"
            onCountryChange={onCountryChange}
            onChangeText={onChangeText}
            error="Invalid phone format"
            testID="phone-input"
          />,
        );
      });

      expect(collectText(renderer!)).toContain('IN +91');
      expect(collectText(renderer!)).toContain('Invalid phone format');

      const countryTrigger = renderer!.root.findByProps({
        testID: 'phone-input-country-trigger',
      });
      await ReactTestRenderer.act(async () => {
        countryTrigger.props.onPress();
      });

      const usOption = renderer!.root.findByProps({
        testID: 'phone-input-country-option-US',
      });
      await ReactTestRenderer.act(async () => {
        usOption.props.onPress();
      });

      expect(onCountryChange).toHaveBeenCalledWith({
        iso2: 'US',
        name: 'United States',
        callingCode: '+1',
      });
      expect(collectText(renderer!)).toContain('US +1');

      const input = renderer!.root.findByProps({ testID: 'phone-input' });
      await ReactTestRenderer.act(async () => {
        input.props.onChangeText('9876543210');
      });
      expect(onChangeText).toHaveBeenCalledWith('9876543210');

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppOtpInput', () => {
    it('handles digit entry, next-field focus, backspace navigation, paste, and onComplete', async () => {
      const onChange = jest.fn();
      const onComplete = jest.fn();
      const focusMock0 = jest.fn();
      const focusMock1 = jest.fn();
      const blurMock3 = jest.fn();

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppOtpInput
            label="One-Time Code"
            length={4}
            onChange={onChange}
            onComplete={onComplete}
            testID="otp-input"
          />,
        );
      });

      const cells = renderer!.root.findAllByType(TextInput);
      cells[0].instance.focus = focusMock0;
      cells[1].instance.focus = focusMock1;
      cells[3].instance.blur = blurMock3;

      const cell0 = cells[0];
      await ReactTestRenderer.act(async () => {
        cell0.props.onChangeText('4');
      });
      expect(onChange).toHaveBeenLastCalledWith('4');
      expect(focusMock1).toHaveBeenCalledTimes(1);

      // Backspace on empty cell 1 navigates back to cell 0 and clears it
      const cell1 = renderer!.root.findByProps({ testID: 'otp-input-cell-1' });
      await ReactTestRenderer.act(async () => {
        cell1.props.onKeyPress({ nativeEvent: { key: 'Backspace' } });
      });
      expect(onChange).toHaveBeenLastCalledWith('');
      expect(focusMock0).toHaveBeenCalledTimes(1);

      // Multi-digit paste fills all cells and fires onComplete
      await ReactTestRenderer.act(async () => {
        cell0.props.onChangeText('9284');
      });
      expect(onChange).toHaveBeenLastCalledWith('9284');
      expect(onComplete).toHaveBeenCalledWith('9284');
      expect(blurMock3).toHaveBeenCalledTimes(1);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppDateRangePicker', () => {
    it('supports date selection, validates end before start, and handles cancel and confirm', async () => {
      const onChange = jest.fn();
      const minDate = new Date(2026, 11, 1);
      const maxDate = new Date(2026, 11, 20);
      const initialRange: AppDateRange = {
        startDate: new Date(2026, 11, 5),
        endDate: new Date(2026, 11, 10),
      };

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppDateRangePicker
            label="Schedule Range"
            value={initialRange}
            minimumDate={minDate}
            maximumDate={maxDate}
            onChange={onChange}
            testID="date-range"
          />,
        );
      });

      expect(collectText(renderer!)).toContain('05 Dec 2026 – 10 Dec 2026');

      const trigger = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'date-range',
      )[0];
      await ReactTestRenderer.act(async () => {
        trigger.props.onPress();
      });

      const rangeModal = renderer!.root.findByProps({
        testID: 'date-range-modal',
      });
      expect(rangeModal.findByType(Modal).props.visible).toBe(true);

      // Select an invalid range where end date < start date (e.g. start = Dec 12, end = Dec 10)
      const startPickerTrigger = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'date-range-start',
      )[0];
      await ReactTestRenderer.act(async () => {
        startPickerTrigger.props.onPress();
      });
      const day12 = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'date-range-start-day-20261212',
      )[0];
      await ReactTestRenderer.act(async () => {
        day12.props.onPress();
      });
      const startConfirm = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'date-range-start-confirm',
      )[0];
      await ReactTestRenderer.act(async () => {
        startConfirm.props.onPress();
      });

      expect(collectText(renderer!)).toContain(
        'End date cannot be earlier than start date.',
      );
      expect(
        renderer!.root.findAll(
          node =>
            node.props?.accessibilityRole === 'button' &&
            node.props?.testID === 'date-range-confirm',
        )[0].props.disabled,
      ).toBe(true);

      // Cancel closes without calling onChange
      await ReactTestRenderer.act(async () => {
        renderer!.root
          .findAll(
            node =>
              node.props?.accessibilityRole === 'button' &&
              node.props?.testID === 'date-range-cancel',
          )[0]
          .props.onPress();
      });
      expect(onChange).not.toHaveBeenCalled();

      // Re-open, pick valid end date Dec 15, and confirm
      await ReactTestRenderer.act(async () => {
        trigger.props.onPress();
      });
      const endPickerTrigger = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'date-range-end',
      )[0];
      await ReactTestRenderer.act(async () => {
        endPickerTrigger.props.onPress();
      });
      const day15 = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'date-range-end-day-20261215',
      )[0];
      await ReactTestRenderer.act(async () => {
        day15.props.onPress();
      });
      await ReactTestRenderer.act(async () => {
        renderer!.root
          .findAll(
            node =>
              node.props?.accessibilityRole === 'button' &&
              node.props?.testID === 'date-range-end-confirm',
          )[0]
          .props.onPress();
      });
      await ReactTestRenderer.act(async () => {
        renderer!.root
          .findAll(
            node =>
              node.props?.accessibilityRole === 'button' &&
              node.props?.testID === 'date-range-confirm',
          )[0]
          .props.onPress();
      });

      expect(onChange).toHaveBeenCalledTimes(1);
      const committed = onChange.mock.calls[0][0] as AppDateRange;
      expect(committed.startDate?.getDate()).toBe(5);
      expect(committed.endDate?.getDate()).toBe(15);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppFilePicker', () => {
    it('displays files, handles selection and removal, and validates type and max size', async () => {
      const onSelectPress = jest.fn();
      const onRemoveFile = jest.fn();

      const validFile: AppPickedFile = {
        id: '1',
        name: 'record.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 2048,
      };
      const oversizedInvalidFile: AppPickedFile = {
        id: '2',
        name: 'video.mp4',
        mimeType: 'video/mp4',
        sizeBytes: 5 * 1024 * 1024,
      };

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppFilePicker
            label="Documents"
            files={[validFile]}
            allowedTypes={['.pdf']}
            maxFileSizeBytes={1024 * 1024}
            onSelectPress={onSelectPress}
            onRemoveFile={onRemoveFile}
            testID="file-picker"
          />,
        );
      });

      const texts = collectText(renderer!);
      expect(texts).toContain('record.pdf');
      expect(texts).toContain('application/pdf · 2.0 KB');

      await ReactTestRenderer.act(async () => {
        renderer!.root
          .findByProps({ testID: 'file-picker-select-button' })
          .props.onPress();
      });
      expect(onSelectPress).toHaveBeenCalledTimes(1);

      await ReactTestRenderer.act(async () => {
        renderer!.root
          .findByProps({ testID: 'file-picker-remove-0' })
          .props.onPress();
      });
      expect(onRemoveFile).toHaveBeenCalledWith(validFile, 0);

      // Update with invalid file type
      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppFilePicker
            label="Documents"
            files={[oversizedInvalidFile]}
            allowedTypes={['.pdf']}
            maxFileSizeBytes={1024 * 1024}
            onSelectPress={onSelectPress}
            onRemoveFile={onRemoveFile}
            testID="file-picker"
          />,
        );
      });

      expect(
        renderer!.root.findByProps({ testID: 'file-picker-error' }).props
          .children,
      ).toContain('does not match allowed file types');

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });

  describe('AppImagePicker', () => {
    it('renders preview, handles removal, validates size limits, and handles image error', async () => {
      const onSelectPress = jest.fn();
      const onRemove = jest.fn();
      const sampleImage: AppPickedImage = {
        uri: 'https://example.com/photo.jpg',
        fileName: 'photo.jpg',
        fileSizeBytes: 512000,
        width: 800,
        height: 600,
      };

      let renderer: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppImagePicker
            label="Photo"
            value={sampleImage}
            maxFileSizeBytes={1024 * 1024}
            onSelectPress={onSelectPress}
            onRemove={onRemove}
            testID="image-picker"
          />,
        );
      });

      const preview = renderer!.root.findByProps({
        testID: 'image-picker-preview',
      });
      expect(preview.props.source).toEqual({ uri: sampleImage.uri });
      expect(collectText(renderer!)).toContain('photo.jpg');
      expect(collectText(renderer!)).toContain('800×600px · 500.0 KB');

      await ReactTestRenderer.act(async () => {
        renderer!.root
          .findByProps({ testID: 'image-picker-remove' })
          .props.onPress();
      });
      expect(onRemove).toHaveBeenCalledTimes(1);

      await ReactTestRenderer.act(async () => {
        preview.props.onError();
      });
      expect(
        renderer!.root.findByProps({ testID: 'image-picker-error' }).props
          .children,
      ).toBe('Unable to load image preview.');

      // Constraint error for oversized image
      await ReactTestRenderer.act(async () => {
        renderer.update(
          <AppImagePicker
            label="Photo"
            value={{ ...sampleImage, fileSizeBytes: 2 * 1024 * 1024 }}
            maxFileSizeBytes={1024 * 1024}
            onSelectPress={onSelectPress}
            onRemove={onRemove}
            testID="image-picker"
          />,
        );
      });
      expect(
        renderer!.root.findByProps({ testID: 'image-picker-error' }).props
          .children,
      ).toContain('exceeds the 1.00 MB size limit');

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    });
  });
});
