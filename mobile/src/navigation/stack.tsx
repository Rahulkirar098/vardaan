import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../redux';
import ForgotPasswordScreen from '../screen/auth/forgotPassword';
import LoginScreen from '../screen/auth/login';
import SplashScreen from '../screen/auth/splash';
import AppComponentsScreen from '../screen/development/AppComponents';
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
      {__DEV__ ? (
        <Stack.Screen
          name={routes.development.appComponents}
          component={AppComponentsScreen}
        />
      ) : null}
      {canAccessMainRoutes ? (
        <Stack.Screen name={routes.main.home} component={HomeScreen} />
      ) : (
        <>
          <Stack.Screen
            name={routes.authentication.login}
            component={LoginScreen}
          />
          <Stack.Screen
            name={routes.authentication.forgotPassword}
            component={ForgotPasswordScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default RootStack;
