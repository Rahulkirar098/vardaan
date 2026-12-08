import {
  authNavigation,
  mainNavigation,
  startupNavigation,
} from '../src/navigation/navigationConfig';
import { routes } from '../src/navigation/routes';

describe('Navigation Config', () => {
  test('registers unique typed route configs matching routes constants across all groups', () => {
    const allItems = [
      ...startupNavigation,
      ...authNavigation,
      ...mainNavigation,
    ];

    const names = allItems.map(item => item.name);
    expect(new Set(names).size).toBe(names.length);

    expect(startupNavigation.map(item => item.name)).toEqual([
      routes.authentication.splash,
    ]);
    expect(authNavigation.map(item => item.name)).toEqual([
      routes.authentication.login,
      routes.authentication.forgotPassword,
    ]);
    expect(mainNavigation.map(item => item.name)).toEqual([routes.main.home]);
  });
});
