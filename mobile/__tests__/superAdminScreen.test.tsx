import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import SuperAdminHospitalsScreen from '../src/screen/main/superAdmin';
import { apiClient, API_ENDPOINTS } from '../src/services/api';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const flushPromises = () =>
  new Promise<void>(resolve => setImmediate(resolve));

function collectTexts(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAllByType(Text)
    .map(node => node.props?.children)
    .flat()
    .filter(
      (item): item is string =>
        typeof item === 'string' && item.trim().length > 0,
    );
}

const SAMPLE_HOSPITALS = [
  {
    id: 'h-1',
    name: 'Apollo Care Hospital',
    code: 'APOLLO-01',
    registrationNumber: 'REG-101',
    status: 'active',
    createdAt: '2026-01-10T00:00:00.000Z',
    contact: { phone: '9876543210', email: 'care@apollo.org', website: 'apollo.org' },
    address: {
      addressLine1: '12 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      pincode: '560001',
    },
    createdBy: {
      id: 'u-1',
      name: 'Dr. Vikram Mehta',
      email: 'vikram@apollo.org',
      phone: '9999988888',
      status: 'active',
    },
  },
  {
    id: 'h-2',
    name: 'Sunrise Clinic',
    code: 'SUN-02',
    status: 'pending',
    createdAt: '2026-02-15T00:00:00.000Z',
    createdBy: {
      id: 'u-2',
      name: 'Anita Rao',
      email: 'anita@sunrise.org',
      status: 'active',
    },
  },
];

describe('SuperAdminHospitalsScreen', () => {
  let activeRenderer: ReactTestRenderer.ReactTestRenderer | undefined;

  afterEach(async () => {
    if (activeRenderer) {
      const target = activeRenderer;
      activeRenderer = undefined;
      await ReactTestRenderer.act(async () => {
        target.unmount();
        await flushPromises();
      });
    }
    jest.restoreAllMocks();
  });

  test('renders KPI counts, search filter, and hospital details drill-down', async () => {
    const getSpy = jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.superAdmin.hospitals) {
        return { data: { success: true, data: SAMPLE_HOSPITALS } };
      }
      if (url === API_ENDPOINTS.superAdmin.hospitalById('h-1')) {
        return { data: { success: true, data: SAMPLE_HOSPITALS[0] } };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(<SuperAdminHospitalsScreen />);
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.superAdmin.hospitals, undefined);
    expect(
      activeRenderer!.root.findByProps({ testID: 'super-admin-kpi-total' }).props
        .value,
    ).toBe(2);
    expect(
      activeRenderer!.root.findByProps({ testID: 'super-admin-kpi-active' }).props
        .value,
    ).toBe(1);
    expect(
      activeRenderer!.root.findByProps({ testID: 'super-admin-kpi-pending' })
        .props.value,
    ).toBe(1);

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Apollo Care Hospital');
    expect(texts).toContain('Sunrise Clinic');

    const searchInput = activeRenderer!.root.findByProps({
      testID: 'super-admin-hospitals-search',
    });
    await ReactTestRenderer.act(async () => {
      searchInput.props.onChangeText('Sunrise');
      await flushPromises();
    });

    const filteredTexts = collectTexts(activeRenderer!);
    expect(filteredTexts).toContain('Sunrise Clinic');
    expect(filteredTexts).not.toContain('Apollo Care Hospital');

    await ReactTestRenderer.act(async () => {
      searchInput.props.onChangeText('');
      await flushPromises();
    });

    const viewBtn = activeRenderer!.root.findByProps({
      testID: 'super-admin-view-hospital-h-1',
    });
    await ReactTestRenderer.act(async () => {
      viewBtn.props.onPress();
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.superAdmin.hospitalById('h-1'),
    );
    const detailTexts = collectTexts(activeRenderer!);
    expect(detailTexts).toContain('REG-101');
    expect(detailTexts).toContain('vikram@apollo.org');

    const backBtn = activeRenderer!.root.findByProps({
      testID: 'super-admin-back-to-hospitals',
    });
    await ReactTestRenderer.act(async () => {
      backBtn.props.onPress();
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Sunrise Clinic');
  });

  test('renders error state and retries loading hospitals', async () => {
    let shouldFail = true;
    const getSpy = jest.spyOn(apiClient, 'get').mockImplementation(async () => {
      if (shouldFail) {
        throw new Error('Server unreachable');
      }
      return { data: { success: true, data: SAMPLE_HOSPITALS } };
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(<SuperAdminHospitalsScreen />);
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Unable to Load Hospitals');

    shouldFail = false;
    const retryBtn = activeRenderer!.root.findByProps({
      accessibilityLabel: 'Try Again',
    });
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledTimes(2);
    expect(collectTexts(activeRenderer!)).toContain('Apollo Care Hospital');
  });

  test('filters hospitals by status dropdown', async () => {
    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_HOSPITALS },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(<SuperAdminHospitalsScreen />);
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Apollo Care Hospital');
    expect(collectTexts(activeRenderer!)).toContain('Sunrise Clinic');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'super-admin-hospitals-status-filter' })
        .props.onChange('pending');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).not.toContain('Apollo Care Hospital');
    expect(collectTexts(activeRenderer!)).toContain('Sunrise Clinic');
  });
});
