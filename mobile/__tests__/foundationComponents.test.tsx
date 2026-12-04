import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { Mail } from 'lucide-react-native';
import {
  AppButton,
  AppIcon,
  AppInput,
  AppText,
  type AppButtonVariant,
  type AppInputRef,
  type AppTextVariant,
} from '../src/components/common';
import { colors, fontWeight, typography } from '../src/theme';

describe('AppText', () => {
  test('renders text with default body variant and preserves font scaling', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<AppText>Vardaan Staff</AppText>);
    });

    const textNode = renderer!.root.findByType(Text);
    const flattened = StyleSheet.flatten(textNode.props.style);

    expect(textNode.props.children).toBe('Vardaan Staff');
    expect(textNode.props.allowFontScaling).toBe(true);
    expect(flattened.fontSize).toBe(typography.body.fontSize);
    expect(flattened.color).toBe(colors.textPrimary);
  });

  test('supports all variants, semantic colors, weights, and alignment', async () => {
    const variants: AppTextVariant[] = [
      'h1',
      'h2',
      'h3',
      'body',
      'bodySmall',
      'caption',
      'label',
    ];

    for (const variant of variants) {
      let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppText
            variant={variant}
            color="primary"
            weight="bold"
            align="center"
          >
            {variant}
          </AppText>,
        );
      });

      const textNode = renderer!.root.findByType(Text);
      const flattened = StyleSheet.flatten(textNode.props.style);

      expect(flattened.color).toBe(colors.primary);
      expect(flattened.fontWeight).toBe(fontWeight.bold);
      expect(flattened.textAlign).toBe('center');
    }
  });

  test('supports numberOfLines and ellipsizeMode', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppText numberOfLines={2} ellipsizeMode="tail">
          Long shift note text
        </AppText>,
      );
    });

    const textNode = renderer!.root.findByType(Text);
    expect(textNode.props.numberOfLines).toBe(2);
    expect(textNode.props.ellipsizeMode).toBe('tail');
  });
});

describe('AppButton', () => {
  test('renders all variants and triggers onPress when enabled', async () => {
    const variants: AppButtonVariant[] = [
      'primary',
      'secondary',
      'outline',
      'text',
      'danger',
    ];

    for (const variant of variants) {
      const onPress = jest.fn();
      let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppButton title={variant} variant={variant} onPress={onPress} />,
        );
      });

      const pressable = renderer!.root.findAll(
        node => node.props.accessibilityRole === 'button',
      )[0];
      expect(pressable.props.disabled).toBe(false);
      expect(renderer!.root.findByType(Text).props.children).toBe(variant);

      await ReactTestRenderer.act(async () => {
        pressable.props.onPress();
      });
      expect(onPress).toHaveBeenCalledTimes(1);
    }
  });

  test('prevents interaction when disabled', async () => {
    const onPress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppButton title="Submit" disabled onPress={onPress} />,
      );
    });

    const pressable = renderer!.root.findAll(
      node => node.props.accessibilityRole === 'button',
    )[0];
    expect(pressable.props.disabled).toBe(true);
    expect(pressable.props.onPress).toBeUndefined();
    expect(pressable.props.accessibilityState).toEqual({
      disabled: true,
      busy: false,
    });
    expect(onPress).not.toHaveBeenCalled();
  });

  test('renders ActivityIndicator and prevents interaction while loading', async () => {
    const onPress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppButton
          title="Saving"
          loading
          leftIcon={<AppIcon icon={Mail} />}
          onPress={onPress}
        />,
      );
    });

    const pressable = renderer!.root.findAll(
      node => node.props.accessibilityRole === 'button',
    )[0];
    expect(pressable.props.disabled).toBe(true);
    expect(pressable.props.onPress).toBeUndefined();
    expect(pressable.props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
    expect(renderer!.root.findAllByType(ActivityIndicator)).toHaveLength(1);
    expect(renderer!.root.findAllByType(AppIcon)).toHaveLength(0);
    expect(onPress).not.toHaveBeenCalled();
  });

  test('renders leftIcon and rightIcon slots', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppButton
          title="Continue"
          size="large"
          fullWidth
          leftIcon={<AppText testID="left-slot">L</AppText>}
          rightIcon={<AppText testID="right-slot">R</AppText>}
        />,
      );
    });

    expect(
      renderer!.root.findByProps({ testID: 'left-slot' }).props.children,
    ).toBe('L');
    expect(
      renderer!.root.findByProps({ testID: 'right-slot' }).props.children,
    ).toBe('R');
  });
});

describe('AppInput', () => {
  test('supports controlled value and onChangeText', async () => {
    const onChangeText = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppInput
          label="Full Name"
          required
          value="Dr. Rao"
          onChangeText={onChangeText}
          placeholder="Enter name"
        />,
      );
    });

    const input = renderer!.root.findByType(TextInput);
    expect(input.props.value).toBe('Dr. Rao');
    expect(input.props.editable).toBe(true);

    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('Dr. Sharma');
    });
    expect(onChangeText).toHaveBeenCalledWith('Dr. Sharma');
  });

  test('hides password by default and toggles visibility on press', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppInput
          label="Password"
          type="password"
          value="secret123"
          onChangeText={jest.fn()}
          testID="pwd-input"
        />,
      );
    });

    expect(renderer!.root.findByType(TextInput).props.secureTextEntry).toBe(
      true,
    );

    const toggle = renderer!.root.findByProps({
      testID: 'pwd-input-password-toggle',
    });
    expect(toggle.props.accessibilityLabel).toBe('Show password');

    await ReactTestRenderer.act(async () => {
      toggle.props.onPress();
    });

    expect(renderer!.root.findByType(TextInput).props.secureTextEntry).toBe(
      false,
    );
    expect(
      renderer!.root.findByProps({ testID: 'pwd-input-password-toggle' }).props
        .accessibilityLabel,
    ).toBe('Hide password');
  });

  test('hides password visibility toggle when showPasswordToggle is false', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppInput
          label="Password"
          type="password"
          showPasswordToggle={false}
          value="secret123"
          onChangeText={jest.fn()}
          testID="pwd-no-toggle"
        />,
      );
    });

    expect(renderer!.root.findByType(TextInput).props.secureTextEntry).toBe(
      true,
    );
    expect(
      renderer!.root.findAllByProps({
        testID: 'pwd-no-toggle-password-toggle',
      }),
    ).toHaveLength(0);
  });

  test('renders helperText and prioritizes error message', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppInput
          label="Email"
          value=""
          onChangeText={jest.fn()}
          helperText="Use your hospital email"
        />,
      );
    });

    expect(
      renderer!.root
        .findAllByType(Text)
        .some(node => node.props.children === 'Use your hospital email'),
    ).toBe(true);

    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppInput
          label="Email"
          value=""
          onChangeText={jest.fn()}
          helperText="Use your hospital email"
          error="Email is required"
        />,
      );
    });

    const texts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children);
    expect(texts).toContain('Email is required');
    expect(texts).not.toContain('Use your hospital email');
  });

  test('applies disabled state to TextInput and password toggle', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppInput
          label="Password"
          type="password"
          value="secret"
          onChangeText={jest.fn()}
          disabled
          testID="disabled-pwd"
        />,
      );
    });

    expect(renderer!.root.findByType(TextInput).props.editable).toBe(false);
    expect(
      renderer!.root.findByProps({ testID: 'disabled-pwd-password-toggle' })
        .props.disabled,
    ).toBe(true);
  });

  test('configures keyboard defaults for email, phone, and number and forwards ref', async () => {
    const inputRef = React.createRef<AppInputRef>();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppInput
          ref={inputRef}
          type="email"
          value=""
          onChangeText={jest.fn()}
        />,
      );
    });

    let input = renderer!.root.findByType(TextInput);
    expect(input.props.keyboardType).toBe('email-address');
    expect(input.props.autoCapitalize).toBe('none');
    expect(input.props.autoCorrect).toBe(false);
    expect(inputRef.current).not.toBeNull();

    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppInput type="phone" value="" onChangeText={jest.fn()} />,
      );
    });
    input = renderer!.root.findByType(TextInput);
    expect(input.props.keyboardType).toBe('phone-pad');

    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppInput type="number" value="" onChangeText={jest.fn()} />,
      );
    });
    input = renderer!.root.findByType(TextInput);
    expect(input.props.keyboardType).toBe('numeric');
  });
});
