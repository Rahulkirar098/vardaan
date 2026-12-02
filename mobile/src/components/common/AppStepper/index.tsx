import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppStepItem, AppStepperProps, AppStepStatus } from './types';

function resolveStepStatus(index: number, currentStep: number): AppStepStatus {
  if (index < currentStep) return 'completed';
  if (index === currentStep) return 'active';
  return 'upcoming';
}

export function AppStepper({
  steps,
  activeStep,
  defaultStep = 0,
  onStepChange,
  orientation = 'horizontal',
  allowStepSelect = true,
  accessibilityLabel = 'Progress steps',
  style,
  testID,
}: AppStepperProps) {
  const isControlled = activeStep !== undefined;
  const [internalStep, setInternalStep] = useState(defaultStep);
  const currentStep = isControlled ? activeStep : internalStep;

  const handleSelectStep = (step: AppStepItem, index: number) => {
    if (!allowStepSelect || step.disabled) {
      return;
    }
    if (!isControlled) {
      setInternalStep(index);
    }
    onStepChange?.(index);
  };

  const renderIndicator = (
    step: AppStepItem,
    index: number,
    status: AppStepStatus,
  ) => {
    const isDisabled = Boolean(step.disabled);
    const circleStyle = isDisabled
      ? styles.circleDisabled
      : status === 'completed'
        ? styles.circleCompleted
        : status === 'active'
          ? styles.circleActive
          : styles.circleUpcoming;

    const iconColor = isDisabled
      ? colors.textDisabled
      : status === 'completed'
        ? colors.white
        : status === 'active'
          ? colors.primary
          : colors.textSecondary;

    return (
      <View
        style={[styles.circleBase, circleStyle]}
        testID={testID ? `${testID}-indicator-${index}` : undefined}
      >
        {status === 'completed' && !step.icon ? (
          <AppIcon icon={Check} size="sm" color={colors.white} />
        ) : step.icon ? (
          <AppIcon icon={step.icon} size="sm" color={iconColor} />
        ) : (
          <AppText
            variant="caption"
            weight="bold"
            color={
              isDisabled
                ? 'textDisabled'
                : status === 'completed'
                  ? 'white'
                  : status === 'active'
                    ? 'primaryDark'
                    : 'textSecondary'
            }
          >
            {String(index + 1)}
          </AppText>
        )}
      </View>
    );
  };

  if (orientation === 'vertical') {
    return (
      <View
        accessibilityLabel={accessibilityLabel}
        style={[styles.verticalContainer, style]}
        testID={testID}
      >
        {steps.map((step, index) => {
          const status = resolveStepStatus(index, currentStep);
          const isLast = index === steps.length - 1;
          const isDisabled = Boolean(step.disabled);
          const canPress = allowStepSelect && !isDisabled;

          return (
            <Pressable
              key={step.id ?? `${step.label}-${index}`}
              accessibilityHint={`Step ${index + 1} of ${steps.length}, ${status}`}
              accessibilityLabel={step.label}
              accessibilityRole="button"
              accessibilityState={{
                selected: status === 'active',
                disabled: !canPress,
              }}
              disabled={!canPress}
              onPress={() => handleSelectStep(step, index)}
              style={styles.verticalRow}
              testID={testID ? `${testID}-step-${index}` : undefined}
            >
              <View style={styles.verticalRail}>
                {renderIndicator(step, index, status)}
                {!isLast ? (
                  <View
                    style={[
                      styles.verticalConnector,
                      index < currentStep
                        ? styles.verticalConnectorCompleted
                        : undefined,
                    ]}
                  />
                ) : null}
              </View>

              <View
                style={[
                  styles.verticalContent,
                  isLast ? styles.verticalLastContent : undefined,
                  isDisabled ? styles.stepDisabledText : undefined,
                ]}
              >
                <AppText
                  variant="bodySmall"
                  weight={status === 'active' ? 'bold' : 'semibold'}
                  color={
                    isDisabled
                      ? 'textDisabled'
                      : status === 'upcoming'
                        ? 'textSecondary'
                        : 'textPrimary'
                  }
                >
                  {step.label}
                </AppText>
                {step.description ? (
                  <AppText
                    variant="caption"
                    color={isDisabled ? 'textDisabled' : 'textSecondary'}
                  >
                    {step.description}
                  </AppText>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.horizontalContainer, style]}
      testID={testID}
    >
      {steps.map((step, index) => {
        const status = resolveStepStatus(index, currentStep);
        const isFirst = index === 0;
        const isLast = index === steps.length - 1;
        const isDisabled = Boolean(step.disabled);
        const canPress = allowStepSelect && !isDisabled;

        return (
          <Pressable
            key={step.id ?? `${step.label}-${index}`}
            accessibilityHint={`Step ${index + 1} of ${steps.length}, ${status}`}
            accessibilityLabel={step.label}
            accessibilityRole="button"
            accessibilityState={{
              selected: status === 'active',
              disabled: !canPress,
            }}
            disabled={!canPress}
            onPress={() => handleSelectStep(step, index)}
            style={styles.horizontalStep}
            testID={testID ? `${testID}-step-${index}` : undefined}
          >
            <View style={styles.horizontalIndicatorRow}>
              <View
                style={[
                  styles.horizontalLine,
                  isFirst ? styles.horizontalLineHidden : undefined,
                  !isFirst && index <= currentStep
                    ? styles.horizontalLineCompleted
                    : undefined,
                ]}
              />
              {renderIndicator(step, index, status)}
              <View
                style={[
                  styles.horizontalLine,
                  isLast ? styles.horizontalLineHidden : undefined,
                  !isLast && index < currentStep
                    ? styles.horizontalLineCompleted
                    : undefined,
                ]}
              />
            </View>

            <View
              style={[
                styles.horizontalTextBlock,
                isDisabled ? styles.stepDisabledText : undefined,
              ]}
            >
              <AppText
                align="center"
                variant="caption"
                weight={status === 'active' ? 'bold' : 'semibold'}
                color={
                  isDisabled
                    ? 'textDisabled'
                    : status === 'active'
                      ? 'primaryDark'
                      : status === 'completed'
                        ? 'textPrimary'
                        : 'textSecondary'
                }
                numberOfLines={2}
              >
                {step.label}
              </AppText>
              {step.description ? (
                <AppText
                  align="center"
                  variant="caption"
                  color={isDisabled ? 'textDisabled' : 'textSecondary'}
                  numberOfLines={2}
                >
                  {step.description}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export type {
  AppStepItem,
  AppStepperOrientation,
  AppStepperProps,
  AppStepStatus,
} from './types';
export default AppStepper;
