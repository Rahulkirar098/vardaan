import {
  authNavigation,
  drawerNavigation,
  publicNavigation,
  startupNavigation,
} from '../src/navigation/navigationConfig';
import { routes } from '../src/navigation/routes';

describe('Navigation Config', () => {
  test('registers unique typed route configs matching routes constants across all groups', () => {
    const allItems = [
      ...startupNavigation,
      ...authNavigation,
      ...publicNavigation,
      ...drawerNavigation,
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
    expect(publicNavigation.map(item => item.name)).toEqual([
      routes.public.aboutUs,
      routes.public.privacyPolicy,
      routes.public.termsPolicy,
    ]);
    expect(drawerNavigation.map(item => item.name)).toEqual([
      routes.main.overview,
      routes.main.hospital,
      routes.main.structure,
      routes.main.positions,
      routes.main.employees,
      routes.main.attendance,
      routes.main.leave,
      routes.main.roster,
      routes.main.accessManagement,
      routes.main.profile,
      routes.main.superAdminHospitals,
    ]);
  });
});
