import React from 'react';
import { Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AppComponentsScreen from '../src/screen/development/AppComponents';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

describe('AppComponentsScreen showcase', () => {
  test('renders AppText variants, AppButton variants, and AppInput types', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<AppComponentsScreen />);
    });

    const texts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children);

    // AppText variants
    expect(texts).toContain('h1 — Vardaan Workforce');
    expect(texts).toContain('h2 — Vardaan Workforce');
    expect(texts).toContain('h3 — Vardaan Workforce');
    expect(texts).toContain('body — Vardaan Workforce');
    expect(texts).toContain('bodySmall — Vardaan Workforce');
    expect(texts).toContain('caption — Vardaan Workforce');
    expect(texts).toContain('label — Vardaan Workforce');

    // AppButton variants
    for (const variant of [
      'primary',
      'secondary',
      'outline',
      'text',
      'danger',
    ]) {
      expect(
        renderer!.root.findByProps({ testID: `btn-variant-${variant}` }),
      ).toBeDefined();
    }

    // AppInput types & states
    expect(
      renderer!.root
        .findByProps({ testID: 'input-text' })
        .findByType(TextInput).props.keyboardType,
    ).toBe('default');
    expect(
      renderer!.root
        .findByProps({ testID: 'input-email' })
        .findByType(TextInput).props.keyboardType,
    ).toBe('email-address');
    expect(
      renderer!.root
        .findByProps({ testID: 'input-password' })
        .findByType(TextInput).props.secureTextEntry,
    ).toBe(true);
    expect(
      renderer!.root
        .findByProps({ testID: 'input-number' })
        .findByType(TextInput).props.keyboardType,
    ).toBe('numeric');
    expect(
      renderer!.root
        .findByProps({ testID: 'input-phone' })
        .findByType(TextInput).props.keyboardType,
    ).toBe('phone-pad');
    expect(
      renderer!.root
        .findByProps({ testID: 'input-disabled' })
        .findByType(TextInput).props.editable,
    ).toBe(false);
    expect(texts).toContain('Shift reason is required');

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('supports interactive buttons, loading toggle, controlled inputs, focus, and password toggle', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<AppComponentsScreen />);
    });

    // Interactive button press updates status banner
    const primaryBtn = renderer!.root.findByProps({
      testID: 'btn-variant-primary',
    });
    await ReactTestRenderer.act(async () => {
      primaryBtn.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'button-status' }).props.children,
    ).toBe('Presses: 1 | Last: Variant: primary');

    // Disabled button inner Pressable prevents interaction
    const disabledPressable = renderer!.root
      .findByProps({ testID: 'btn-disabled' })
      .findAll(node => node.props.accessibilityRole === 'button')[0];
    expect(disabledPressable.props.disabled).toBe(true);
    expect(disabledPressable.props.onPress).toBeUndefined();

    // Toggle loading state blocks interaction on loading demo button
    const toggleLoadingBtn = renderer!.root.findByProps({
      testID: 'btn-toggle-loading',
    });
    await ReactTestRenderer.act(async () => {
      toggleLoadingBtn.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'btn-loading-demo' }).props.loading,
    ).toBe(true);

    // Controlled input & error state clearing
    const errorInput = renderer!.root.findByProps({ testID: 'input-error' });
    await ReactTestRenderer.act(async () => {
      errorInput.props.onChangeText('Emergency cover');
    });
    const updatedTexts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children);
    expect(updatedTexts).not.toContain('Shift reason is required');
    expect(updatedTexts).toContain('Helper text appears once error clears');

    // Password visibility toggle
    const passwordToggle = renderer!.root.findByProps({
      testID: 'input-password-password-toggle',
    });
    await ReactTestRenderer.act(async () => {
      passwordToggle.props.onPress();
    });
    expect(
      renderer!.root
        .findByProps({ testID: 'input-password' })
        .findByType(TextInput).props.secureTextEntry,
    ).toBe(false);

    // Focus & blur callbacks
    const textInput = renderer!.root
      .findByProps({ testID: 'input-text' })
      .findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      textInput.props.onFocus({});
    });
    expect(
      renderer!.root.findByProps({ testID: 'focus-status' }).props.children,
    ).toBe('Text input focused: Yes');

    await ReactTestRenderer.act(async () => {
      textInput.props.onBlur({});
    });
    expect(
      renderer!.root.findByProps({ testID: 'focus-status' }).props.children,
    ).toBe('Text input focused: No');

    // Section 04 - Layout Components interactions
    expect(updatedTexts).toContain('04 – Layout Components');
    expect(
      renderer!.root.findByProps({ testID: 'showcase-container' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'divider-horizontal' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'divider-vertical' }),
    ).toBeDefined();

    const interactiveCardPressable = renderer!.root
      .findByProps({ testID: 'card-interactive' })
      .findAll(node => node.props.accessibilityRole === 'button')[0];
    await ReactTestRenderer.act(async () => {
      interactiveCardPressable.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'layout-status' }).props.children,
    ).toBe('Interactive card pressed');

    const headerBack = renderer!.root.findAll(
      node => node.props.testID === 'header-with-back-back-button',
    )[0];
    await ReactTestRenderer.act(async () => {
      headerBack.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'layout-status' }).props.children,
    ).toBe('Header back pressed');

    // Section 05 - Form Components
    expect(updatedTexts).toContain('05 – Form Components');
    expect(
      renderer!.root.findByProps({ testID: 'showcase-checkbox-checked' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-radio-group' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-switch-enabled' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-select' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-date-picker' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-search-input' }),
    ).toBeDefined();

    // Section 06 - Feedback & Status Components
    expect(updatedTexts).toContain(
      'Section 06 – Feedback & Status Components',
    );
    expect(
      renderer!.root.findByProps({ testID: 'loader-small' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'skeleton-circle' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'badge-success' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'progress-65' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-toast' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'empty-state-action' }),
    ).toBeDefined();

    const retryBtn = renderer!.root
      .findByProps({ testID: 'showcase-error-state-retry' })
      .findAll(node => node.props.accessibilityRole === 'button')[0];
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'feedback-status' }).props.children,
    ).toBe('Retry pressed | Retries: 1');

    // Section 07 - Data Display Components
    expect(updatedTexts).toContain(
      'Section 07 – Data Display Components',
    );
    expect(
      renderer!.root.findByProps({ testID: 'avatar-small' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'stat-card-members' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'list-item-avatar' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-tabs-underline' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-data-table' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-accordion-controlled' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-timeline' }),
    ).toBeDefined();

    const listItemBtn = renderer!.root.findAll(
      node =>
        node.props.accessibilityRole === 'button' &&
        node.props.testID === 'list-item-avatar',
    )[0];
    await ReactTestRenderer.act(async () => {
      listItemBtn.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'data-display-status' }).props
        .children,
    ).toBe('List item pressed: Ananya Sharma');

    // Section 08 - Advanced Interaction & Overlay Components
    expect(updatedTexts).toContain(
      'Section 08 – Advanced Interaction & Overlay Components',
    );
    expect(
      renderer!.root.findByProps({ testID: 'showcase-open-modal' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-open-bottom-sheet' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-open-action-sheet' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-open-menu' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-tooltip-top' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-stepper-horizontal' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-pagination' }),
    ).toBeDefined();

    const nextPageBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'showcase-pagination-next',
    )[0];
    await ReactTestRenderer.act(async () => {
      nextPageBtn.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'interaction-status' }).props
        .children,
    ).toBe('Page changed to 4');

    // Section 09 - Specialized & Utility Components
    expect(updatedTexts).toContain(
      'Section 09 – Specialized & Utility Components',
    );
    expect(
      renderer!.root.findByProps({ testID: 'icon-btn-primary' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'chip-select-morning' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-phone-input' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-otp-input' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-date-range-picker' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-file-picker' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-image-picker' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'showcase-open-auth-layout' }),
    ).toBeDefined();

    const primaryIconBtn = renderer!.root.findByProps({
      testID: 'icon-btn-primary',
    });
    await ReactTestRenderer.act(async () => {
      primaryIconBtn.props.onPress();
    });
    expect(
      renderer!.root.findByProps({ testID: 'specialized-status' }).props
        .children,
    ).toBe('IconButton pressed: primary');

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});
