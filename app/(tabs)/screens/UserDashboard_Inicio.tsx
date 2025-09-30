import { MaterialIcons } from '@expo/vector-icons';
import NetInfo from "@react-native-community/netinfo";
import { createDrawerNavigator, DrawerNavigationProp } from '@react-navigation/drawer';
import { DrawerActions, RouteProp, useNavigation } from '@react-navigation/native';
import * as Battery from 'expo-battery';
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ModalHistorial from './ModalHistorial';
import ModalRegistroCliente from './ModalRegistroCliente';
import { UserDrawerParamList } from './types';

const Drawer = createDrawerNavigator();

type InicioRouteProp = RouteProp<UserDrawerParamList, 'Inicio'>;

type Props = {
  route: InicioRouteProp;
};

interface Cliente {
    nro_cuenta: string;
    nombre: string;
    domicilio: string;
    telefono: number;
    curp: string;
    capital: number;
    deuda: number;
    MOX: string;
    folio: string;


    
    fecha: string;
    agent: string;
    action_id: string;
    result_id: string;
    data: string;
    comment: string;
}
const UserDashboard_Inicio = ({ route }: Props)=>{
    const { agenteID } = route.params;
    const { nickname } = route.params;
    const navigation = useNavigation<DrawerNavigationProp<UserDrawerParamList>>();
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
    const [searchText, setSearchText] = useState('');

    const [modalVisible, setModalVisible] = useState(false);
    const [modalHistorial, setModalHistorial] = useState(false);
    const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);

    const [batteryLevel, setBatteryLevel] = useState<number|null>(null);
    let estado = "true";
    const appState = useRef(AppState.currentState);

    const handleOpenDrawer = () => {
        navigation.dispatch(DrawerActions.openDrawer());
    };

    useEffect(() => {
        infoConstante();
        const fetchClientes = async () => {
            try {
                const response = await fetch('https://atbalstit.muttech.dev/pages/admin/domiciliario/obtener_cliente.php',{
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ agenteID: agenteID }),
                });
                const data = await response.json();
                setClientes(data);
            }catch(err){
                console.error(err)
            }
        // setClientes(datos);
        };
        fetchClientes();
    }, []);

    const toggleItem = (nro_cuenta: string) => {
        setExpandedItems(prev => ({
            ...prev,
            [nro_cuenta]: !prev[nro_cuenta]
        }));
    };

    const openMap = (domiciolio: string)=>{
        const encodedAddress = encodeURIComponent(domiciolio);
        const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

        Linking.openURL(url).catch(err => console.error("Failed to open map:", err));
    }

    const filteredClientes = clientes.filter(cliente =>
        `${cliente.nombre} ${cliente.domicilio} ${cliente.nro_cuenta}`.toLowerCase().includes(searchText.toLowerCase())
    );

    const handleRegister = (cliente: Cliente) => {
        setSelectedCliente(cliente);
        setModalVisible(true);
    };
    const handleHistorial = (cliente: Cliente) => {
        setSelectedCliente(cliente);
        setModalHistorial(true);
    };

    const obtenerUbicacion = async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
    
            if (status !== 'granted') {
                return null;
            }
    
            const location = await Location.getCurrentPositionAsync({});
            return location.coords;
    };

    function obtenerFechaHoraFormatoSQL() {
        const ahora = new Date();

        const year = ahora.getFullYear();
        const month = String(ahora.getMonth() + 1).padStart(2, '0'); // Enero = 0
        const day = String(ahora.getDate()).padStart(2, '0');

        const hours = String(ahora.getHours()).padStart(2, '0');
        const minutes = String(ahora.getMinutes()).padStart(2, '0');
        const seconds = String(ahora.getSeconds()).padStart(2, '0');

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    const infoConstante = async ()=>{
        const ubicacion = await obtenerUbicacion();
        const conexion = await verificarConexion();
        await getBatteryLevel();

        const fechaHora = obtenerFechaHoraFormatoSQL();


        
        if (!ubicacion) return;

        const registro = {
            agenteID,
            conexion,
            batteryLevel,
            estado,
            fechaHora,
            ubicacion:{
                lat: ubicacion.latitude,
                lng: ubicacion.longitude
            },
        }

        try {
            await fetch("https://atbalstit.muttech.dev/pages/admin/domiciliario/registro_agente.php",{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(registro),
            });
        } catch (error) {
            console.error("Error al enviar el registro:", error);
        }
    }

    setInterval(() => {
        infoConstante();
    }, 120000);

    const verificarConexion= async()=>{
        const state = await NetInfo.fetch();

        return state.type;
    };

    const getBatteryLevel = async()=>{
        const level = await Battery.getBatteryLevelAsync();
        setBatteryLevel(level*100);
    };

    useEffect(()=>{
        const suscription = AppState.addEventListener('change',nextAppState=>{
            if (appState.current=== 'active' && nextAppState.match(/inactive|background/)) {
                
                estado = "false";
                const datos ={
                    agenteID,
                    estado
                };

                try {
                    fetch("https://atbalstit.muttech.dev/pages/admin/domiciliario/registro_agente.php",{
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(datos),
                    });
                } catch (error) {
                    console.error("Error al enviar el registro:", error);
                }
            }
        })
    },[])



    return (
        <View style={styles.container}>
            {/* <View style={styles.header}> */}
                <TouchableOpacity onPress={handleOpenDrawer} style={styles.menuIcon}>
                    <MaterialIcons name="menu" size={28} color="#000" background="#fafafadd" />
                </TouchableOpacity>

                <View style={styles.searchContainer}>
                    <MaterialIcons name="search" size={20} color="#000" style={{ marginRight: 6 }}/>
                    <TextInput 
                    value={searchText}
                    onChangeText={setSearchText}
                    style={styles.searchInput}
                    placeholder='Buscar...'></TextInput>
                </View>
            {/* </View> */}

            <ScrollView contentContainerStyle={styles.content}>
                {filteredClientes.map((cliente,index)=>(
                    <View key={index} style={styles.boxContainer}>
                        <View style={[styles.box, styles.boxCta]} >
                            <Text style={[styles.boxText, styles.boxTextCta]} >No. Cta: {cliente.nro_cuenta}</Text>
                        </View>
                        <TouchableOpacity 
                        onPress={() => toggleItem(cliente.nro_cuenta)}
                        style={styles.box}>
                            <Text style={styles.boxText} >{cliente.nombre}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                        onPress={() => openMap(cliente.domicilio)}
                        style={[styles.box, styles.boxDomicilio]}>
                            <Text style={styles.boxText} >{cliente.domicilio}</Text>
                        </TouchableOpacity>

                        {expandedItems[cliente.nro_cuenta] && (
                            <View style={styles.expandedView} >
                                <TouchableOpacity
                                onPress={()=>handleHistorial(cliente)}
                                style={styles.expandedHistButton} >
                                    <Text style={styles.expandedHistButtonText}>Historial de Gestiones</Text>
                                </TouchableOpacity>
                                <View style={styles.expandedDatos}>
                                    <Text style={styles.expandedTitulo}>DATOS PERSONALES</Text>
                                    <Text style={styles.expandedText}>Telefono: {cliente.telefono}</Text>
                                    <Text style={styles.expandedText}>CURP: {cliente.curp}</Text>
                                </View>
                                <View style={styles.expandedDatos}>
                                    <Text style={styles.expandedTitulo}>DATOS DE COBRO</Text>
                                    <Text style={styles.expandedText}>Folio: {cliente.folio}</Text>
                                    <Text style={styles.expandedText}>Capital: {Number(cliente.capital).toLocaleString('en-US')}</Text>
                                    <Text style={styles.expandedText}>Deuda: {Number(cliente.deuda).toLocaleString('en-US')}</Text>
                                    <Text style={styles.expandedText}>Vigencia de Derechos:{'\n'}{cliente.MOX}</Text>
                                </View>
                                <TouchableOpacity
                                onPress={() => handleRegister(cliente)} 
                                style={styles.expandedViewButton} >
                                    <Text style={styles.expandedViewButtonText}>Registrar</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                ))}
            </ScrollView>

            <ModalRegistroCliente
            agenteID={agenteID}
            visible={modalVisible}
            cliente={selectedCliente}
            onClose={() => setModalVisible(false)}
            onClose1={() => setModalVisible(false)}
            onSubmitSuccess={() => {setModalVisible(false)}}
            />
            <ModalHistorial
            agenteID={agenteID}
            visible={modalHistorial}
            cliente={selectedCliente}
            onClose={() => setModalHistorial(false)}
            onClose1={() => setModalHistorial(false)}
            />
        </View>
    )
}

export default UserDashboard_Inicio;

const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor: "#fcfcfc",
    },
    menuIcon: {
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 10,
        padding: 10,
        backgroundColor: '#fafafadd',
        borderRadius: 0,
        borderBottomRightRadius: 15,
        elevation: 4, // Android shadow
        shadowColor: '#000', // iOS shadow
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },

    searchContainer:{
        position: 'absolute',
        top: 5,
        right: 5,
        zIndex: 10,
        flexDirection: 'row',
        width: '60%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 8,
        marginLeft: 40,
        backgroundColor: '#fafafadd',
    },
    searchInput:{
        height: 40,
    },

    content:{
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fcfcfc',
        paddingBottom: 40,
        paddingTop: 80,
    },
    boxContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        margin: 22,
        marginTop: 20,
        borderWidth: 1,
        borderColor: '#aaa',
        borderRadius: 12,
        backgroundColor: '#f5faff',

        
        shadowColor: '#000',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 4,

        elevation: 6,
    },
    box:{
        justifyContent: 'center',
        flexGrow: 1,
        borderBottomWidth: 1,
        borderColor: '#ccc',
        margin: 0.5,
        overflow: 'hidden',
        padding: 5,
    },
    boxCta:{
        width: '25%',
        borderRightWidth: 1,
        flexGrow: 0,
    },
    boxDomicilio:{
        borderBottomWidth: 0,
        width: '100%',
    },
    boxText: {
        fontSize: 13,
        color: '#333',
        textAlign: 'center',
    },
    boxTextCta:{
        fontWeight: 500,
    },

    expandedView:{
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: '#ccc',
        justifyContent: "center",
        textAlign: "center",
        alignItems: "center"
    },
    expandedDatos:{
        width: "100%",
        borderWidth: 1,
        borderColor: "#ccc",
        margin: 10,
        padding: 13,
        borderRadius: 10,
        justifyContent: "center",
    },
    expandedText:{
        width: 230,
        margin: 2,
        color: "#666"
    },
    expandedTitulo:{
        position: "absolute",
        top: -11,
        left: 20,
        paddingHorizontal: 5,
        backgroundColor: "#f5faff",
        color: "#666",
        fontWeight: "bold",
    },
    expandedHistButton:{
        backgroundColor: '#ddd',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 10,
        marginTop: 5,
        marginBottom: 17,

        shadowColor: '#000',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,

        elevation: 2,
    },
    expandedHistButtonText:{
        color: '#222',
        textAlign: 'center',
        fontSize: 17,
    },
    expandedViewButton: {
        backgroundColor: '#007BFF',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 10,
    },
    expandedViewButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontSize: 17,
    },
});