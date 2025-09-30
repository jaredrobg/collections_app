import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { AuthProvider } from './context/AuthContext';

import LoginScreen from './screens/LoginScreen';

const Stack = createNativeStackNavigator();

const MainNavigator = ()=>{
    return <LoginScreen />
}

export default function App(){
    return(
        <AuthProvider>
                <MainNavigator />
        </AuthProvider>
    )
}