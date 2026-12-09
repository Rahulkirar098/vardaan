import { NavigationContainer } from '@react-navigation/native';
import { navigationRef } from './navigationRef';
import RootStack from './stack';

export function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef}>
      <RootStack />
    </NavigationContainer>
  );
}

export default RootNavigator;
