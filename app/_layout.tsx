import { useFonts } from 'expo-font';
// import { Stack } from 'expo-router';
import { RouteProp } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import 'react-native-reanimated';
import LoginScreen from './(tabs)/screens/LoginScreen';

import UserDashboard from './(tabs)/screens/UserDashboard';
import type { RootStackParamList } from './(tabs)/screens/types';

import { useColorScheme } from '@/hooks/useColorScheme';

const Stack = createNativeStackNavigator<RootStackParamList>();

type HomeRouteProp = RouteProp<RootStackParamList, 'Home'>;

type Props = {
  route: HomeRouteProp;
};

export default function RootLayout({route}: Props) {

  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }
  
  const Stack = createNativeStackNavigator();

  return (
        <Stack.Navigator 
        screenOptions={{
          headerStyle:{
            backgroundColor: "#fafafa"
          }
        }}
        initialRouteName="Home">
          <Stack.Screen name="Home" component={LoginScreen} />
          <Stack.Screen 
          name="UserDashboard" 
          component={UserDashboard}
          options={({route}) =>({
            title: route?.params?.nickname || 'usuario',
          })}/>
        </Stack.Navigator>
  );
}
