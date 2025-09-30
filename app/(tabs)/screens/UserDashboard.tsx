import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { RouteProp } from '@react-navigation/native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { RootStackParamList, UserDrawerParamList } from './types';
import UserDashboard_Inicio from './UserDashboard_Inicio';
import UserDashboardRutas from './UserDashboardRutas';

type UserDashboardRouteProp = RouteProp<RootStackParamList, 'UserDashboard'>;

type Props = {
  route: UserDashboardRouteProp;
};

const Drawer = createDrawerNavigator<UserDrawerParamList>();
type DrawerParamList = {
    Inicio: undefined;
    Configuracion: undefined;
};




function UserDashboard({ route }:Props){
    const { agenteID } = route.params;
    const { nickname } = route.params;
        return(
            <Drawer.Navigator 
                screenOptions={{
                    headerShown: false,
                    drawerStyle: {
                        backgroundColor: '#fff',
                        width: 240,
                    },
                }}
                initialRouteName="Inicio">
                    <Drawer.Screen 
                        name="Inicio" 
                        component={UserDashboard_Inicio}
                        initialParams={{agenteID, nickname}}
                        options={{
                            drawerIcon: ({color}) => (
                                <FontAwesome5 name="home" size={20} color={color} />
                            )
                        }} />
                    <Drawer.Screen 
                        name="Mapa" 
                        component={UserDashboardRutas}
                        initialParams={{agenteID, nickname}}
                        options={{
                            drawerIcon: ({color}) => (
                                <FontAwesome5 name="map" size={24} color="black" />
                            )
                        }} />
            </Drawer.Navigator>
        )
}

export default UserDashboard;

const styles = StyleSheet.create({
    container:{
        flex: 1,
    },
    menuIcon: {
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 10,
        padding: 10,
        backgroundColor: '#fff',
        borderRadius: 0,
        borderBottomRightRadius: 15,
        elevation: 5, // Android shadow
        shadowColor: '#000', // iOS shadow
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    content:{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F5FCFF',
    },
    boxContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: 40,
    },
    box:{

    },
    boxText: {
        fontSize: 16,
        color: '#333',
    },
});