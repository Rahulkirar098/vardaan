import React from 'react';
import { ActivityIndicator, Modal, Switch, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  AppCheckbox,
  AppDatePicker,
  AppRadio,
  AppRadioGroup,
  AppSearchInput,
  AppSelect,
  AppSwitch,
  type AppSelectOption,
} from '../src/components/common';

describe('AppCheckbox', () => {
  test('supports controlled and uncontrolled checked/unchecked states and onChange', async () => {
    const onUncontrolledChange = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppCheckbox
          defaultChecked={false}
          onChange={onUncontrolledChange}
          label="Accept policy"
          testID="cb-uncontrolled"
        />,
      );
    });

    const getCheckbox = () =>
      renderer!.root.findAll(
        node => node.props.accessibilityRole === 'checkbox',
      )[0];

    expect(getCheckbox().props.accessibilityState.checked).toBe(false);

    await ReactTestRenderer.act(async () => {
      getCheckbox().props.onPress();
    });

    expect(onUncontrolledChange).toHaveBeenCalledWith(true);
    expect(getCheckbox().props.accessibilityState.checked).toBe(true);

    // Controlled mode
    const onControlledChange = jest.fn();
    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppCheckbox
          checked={true}
          onChange={onControlledChange}
          label="Controlled"
          testID="cb-controlled"
        />,
      );
    });

    expect(getCheckbox().props.accessibilityState.checked).toBe(true);
    await ReactTestRenderer.act(async () => {
      getCheckbox().props.onPress();
    });
    expect(onControlledChange).toHaveBeenCalledWith(false);
    // Still true until parent updates checked prop
    expect(getCheckbox().props.accessibilityState.checked).toBe(true);
  });

  test('respects disabled state and renders error text', async () => {
    const onChange = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppCheckbox
          checked={false}
          disabled
          error="Consent is required"
          onChange={onChange}
          label="Consent"
        />,
      );
    });

    const checkbox = renderer!.root.findAll(
      node => node.props.accessibilityRole === 'checkbox',
    )[0];
    expect(checkbox.props.disabled).toBe(true);
    expect(checkbox.props.onPress).toBeUndefined();
    expect(onChange).not.toHaveBeenCalled();

    const texts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children);
    expect(texts).toContain('Consent is required');
  });
});

describe('AppRadio & AppRadioGroup', () => {
  test('supports single selection in group, disabled option, and onChange', async () => {
    const onChange = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppRadioGroup value="a" onChange={onChange}>
          <AppRadio value="a" label="Option A" testID="radio-a" />
          <AppRadio value="b" label="Option B" testID="radio-b" />
          <AppRadio value="c" label="Option C" disabled testID="radio-c" />
        </AppRadioGroup>,
      );
    });

    const getRadio = (id: string) =>
      renderer!.root
        .findByProps({ testID: id })
        .findAll(node => node.props.accessibilityRole === 'radio')[0];

    const radioA = getRadio('radio-a');
    const radioB = getRadio('radio-b');
    const radioC = getRadio('radio-c');

    expect(radioA.props.accessibilityState.selected).toBe(true);
    expect(radioB.props.accessibilityState.selected).toBe(false);
    expect(radioC.props.disabled).toBe(true);
    expect(radioC.props.onPress).toBeUndefined();

    await ReactTestRenderer.act(async () => {
      radioB.props.onPress();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('b');
  });
});

describe('AppSwitch', () => {
  test('supports controlled, uncontrolled, and disabled states', async () => {
    const onUncontrolledChange = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppSwitch
          defaultValue={false}
          onValueChange={onUncontrolledChange}
          label="Alerts"
        />,
      );
    });

    const getSwitch = () => renderer!.root.findByType(Switch);
    expect(getSwitch().props.value).toBe(false);

    await ReactTestRenderer.act(async () => {
      getSwitch().props.onValueChange(true);
    });
    expect(onUncontrolledChange).toHaveBeenCalledWith(true);
    expect(getSwitch().props.value).toBe(true);

    // Controlled + disabled
    const onControlledChange = jest.fn();
    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppSwitch
          value={true}
          disabled
          onValueChange={onControlledChange}
          label="Alerts"
        />,
      );
    });
    expect(getSwitch().props.disabled).toBe(true);
    await ReactTestRenderer.act(async () => {
      getSwitch().props.onValueChange(false);
    });
    expect(onControlledChange).not.toHaveBeenCalled();
  });
});

describe('AppSelect', () => {
  const options: AppSelectOption[] = [
    { label: 'Cardiology', value: 'cardio' },
    { label: 'Neurology', value: 'neuro' },
    { label: 'Orthopedics (Disabled)', value: 'ortho', disabled: true },
  ];

  test('opens, filters, selects, clears, shows empty results, and closes on Android Back', async () => {
    const onChange = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppSelect
          label="Department"
          value="cardio"
          onChange={onChange}
          options={options}
          searchable
          clearable
          testID="dept-select"
        />,
      );
    });

    // Clear selection directly
    const clearBtn = renderer!.root.findAll(
      node => node.props.testID === 'dept-select-clear',
    )[0];
    await ReactTestRenderer.act(async () => {
      clearBtn.props.onPress();
    });
    expect(onChange).toHaveBeenCalledWith(null);

    // Open modal
    const trigger = renderer!.root.findAll(
      node =>
        node.props.testID === 'dept-select' &&
        node.props.accessibilityRole === 'button',
    )[0];
    await ReactTestRenderer.act(async () => {
      trigger.props.onPress();
    });

    const getModal = () =>
      renderer!.root.findByProps({ testID: 'dept-select-modal' }).findByType(
        Modal,
      );
    expect(getModal().props.visible).toBe(true);

    // Disabled option cannot be pressed
    const disabledOption = renderer!.root.findAll(
      node => node.props.testID === 'dept-select-option-ortho',
    )[0];
    expect(disabledOption.props.disabled).toBe(true);
    expect(disabledOption.props.onPress).toBeUndefined();

    // Search filter to empty state
    const searchInput = renderer!.root
      .findByProps({ testID: 'dept-select-search' })
      .findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      searchInput.props.onChangeText('Pediatrics');
    });
    expect(
      renderer!.root
        .findAllByType(Text)
        .some(node => node.props.children === 'No matching options'),
    ).toBe(true);

    // Filter to Neurology and select it
    await ReactTestRenderer.act(async () => {
      searchInput.props.onChangeText('Neuro');
    });
    const neuroOption = renderer!.root.findAll(
      node => node.props.testID === 'dept-select-option-neuro',
    )[0];
    await ReactTestRenderer.act(async () => {
      neuroOption.props.onPress();
    });
    expect(onChange).toHaveBeenCalledWith('neuro');
    expect(getModal().props.visible).toBe(false);

    // Re-open and close via Android Back (onRequestClose)
    await ReactTestRenderer.act(async () => {
      trigger.props.onPress();
    });
    expect(getModal().props.visible).toBe(true);
    await ReactTestRenderer.act(async () => {
      getModal().props.onRequestClose();
    });
    expect(getModal().props.visible).toBe(false);
  });
});

describe('AppDatePicker', () => {
  test('opens, enforces min/max dates, cancels without emitting, and confirms selection', async () => {
    const onChange = jest.fn();
    const minDate = new Date(2026, 11, 5);
    const maxDate = new Date(2026, 11, 15);
    const initial = new Date(2026, 11, 10);

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppDatePicker
          label="Effective Date"
          value={initial}
          onChange={onChange}
          minimumDate={minDate}
          maximumDate={maxDate}
          testID="date-picker"
        />,
      );
    });

    const trigger = renderer!.root.findAll(
      node =>
        node.props.testID === 'date-picker' &&
        node.props.accessibilityRole === 'button',
    )[0];
    await ReactTestRenderer.act(async () => {
      trigger.props.onPress();
    });

    const getModal = () =>
      renderer!.root.findByProps({ testID: 'date-picker-modal' }).findByType(
        Modal,
      );
    expect(getModal().props.visible).toBe(true);

    // Day outside range (Dec 3 < Dec 5) is disabled
    const outOfRangeDay = renderer!.root.findAll(
      node => node.props.testID === 'date-picker-day-20261203',
    )[0];
    expect(outOfRangeDay.props.disabled).toBe(true);
    expect(outOfRangeDay.props.onPress).toBeUndefined();

    // Select valid day Dec 12 then Cancel -> onChange NOT called
    const validDay = renderer!.root.findAll(
      node => node.props.testID === 'date-picker-day-20261212',
    )[0];
    await ReactTestRenderer.act(async () => {
      validDay.props.onPress();
    });
    const cancelBtn = renderer!.root
      .findByProps({ testID: 'date-picker-cancel' })
      .findAll(node => node.props.accessibilityRole === 'button')[0];
    await ReactTestRenderer.act(async () => {
      cancelBtn.props.onPress();
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(getModal().props.visible).toBe(false);

    // Re-open, pick Dec 12, Confirm -> onChange receives local Dec 12
    await ReactTestRenderer.act(async () => {
      trigger.props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      renderer!.root
        .findAll(node => node.props.testID === 'date-picker-day-20261212')[0]
        .props.onPress();
    });
    const confirmBtn = renderer!.root
      .findByProps({ testID: 'date-picker-confirm' })
      .findAll(node => node.props.accessibilityRole === 'button')[0];
    await ReactTestRenderer.act(async () => {
      confirmBtn.props.onPress();
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const confirmedDate = onChange.mock.calls[0][0] as Date;
    expect(confirmedDate.getFullYear()).toBe(2026);
    expect(confirmedDate.getMonth()).toBe(11);
    expect(confirmedDate.getDate()).toBe(12);
    expect(getModal().props.visible).toBe(false);
  });

  test('does not open when disabled', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppDatePicker
          value={null}
          onChange={jest.fn()}
          disabled
          testID="disabled-date"
        />,
      );
    });

    const trigger = renderer!.root.findAll(
      node =>
        node.props.testID === 'disabled-date' &&
        node.props.accessibilityRole === 'button',
    )[0];
    expect(trigger.props.disabled).toBe(true);
    expect(trigger.props.onPress).toBeUndefined();
  });
});

describe('AppSearchInput', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test('supports typing, clearing, loading, and disabled states', async () => {
    const onChangeText = jest.fn();
    const onClear = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppSearchInput
          value="Ward"
          onChangeText={onChangeText}
          onClear={onClear}
          testID="search-box"
        />,
      );
    });

    const input = renderer!.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('Ward A');
    });
    expect(onChangeText).toHaveBeenCalledWith('Ward A');

    const clearBtn = renderer!.root.findAll(
      node => node.props.testID === 'search-box-clear',
    )[0];
    await ReactTestRenderer.act(async () => {
      clearBtn.props.onPress();
    });
    expect(onChangeText).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalledTimes(1);

    // Loading state shows ActivityIndicator instead of clear button
    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppSearchInput
          value="Ward"
          onChangeText={onChangeText}
          loading
          testID="search-box"
        />,
      );
    });
    expect(renderer!.root.findAllByType(ActivityIndicator)).toHaveLength(1);
    expect(
      renderer!.root.findAll(node => node.props.testID === 'search-box-clear'),
    ).toHaveLength(0);

    // Disabled state
    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppSearchInput
          value="Ward"
          onChangeText={onChangeText}
          disabled
          testID="search-box"
        />,
      );
    });
    expect(renderer!.root.findByType(TextInput).props.editable).toBe(false);
  });

  test('debounces onChangeText when debounceMs is set and cleans up on unmount', async () => {
    jest.useFakeTimers();
    const onChangeText = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppSearchInput
          value=""
          onChangeText={onChangeText}
          debounceMs={300}
          testID="debounced-search"
        />,
      );
    });

    const input = renderer!.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('ICU');
    });
    expect(onChangeText).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(300);
    });
    expect(onChangeText).toHaveBeenCalledTimes(1);
    expect(onChangeText).toHaveBeenCalledWith('ICU');

    // Pending debounce is cancelled when unmounted
    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('ER');
    });
    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(300);
    });
    expect(onChangeText).toHaveBeenCalledTimes(1);
  });
});
