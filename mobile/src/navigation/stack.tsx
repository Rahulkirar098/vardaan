import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../redux';
import LoginScreen from '../screen/auth/login';
import SplashScreen from '../screen/auth/splash';
import HomeScreen from '../screen/main/home';
import { routes, type RootStackParamList } from './routes';
import { selectCanAccessMainRoutes } from './guards';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootStack() {
  const canAccessMainRoutes = useAppSelector(selectCanAccessMainRoutes);

  return (
    <Stack.Navigator
      initialRouteName={routes.authentication.splash}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen
        name={routes.authentication.splash}
        component={SplashScreen}
      />
      {canAccessMainRoutes ? (
        <Stack.Screen name={routes.main.home} component={HomeScreen} />
      ) : (
        <Stack.Screen name={routes.authentication.login} component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default RootStack;
