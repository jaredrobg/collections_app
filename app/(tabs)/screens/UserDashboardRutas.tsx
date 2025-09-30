import { MaterialIcons } from '@expo/vector-icons';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { DrawerActions, RouteProp, useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { UserDrawerParamList } from './types';


type RutasRouteProp = RouteProp<UserDrawerParamList, 'Mapa'>;
type Props = {
  route: RutasRouteProp;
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

    latitud: number;
    longitud: number;

    direccion: string;
    

    
    fecha: string;
    agent: string;
    action_id: string;
    result_id: string;
    data: string;
    comment: string;
}

const UserDashboardRutas =  ({ route }: Props) => {
  const { agenteID } = route.params;
  const navigation = useNavigation<DrawerNavigationProp<UserDrawerParamList>>();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]= useState(false);
  const [fallidos, setFallidos] = useState<Cliente[]>([]);
  const [marcadores, setMarcadores] = useState<Cliente[]>([]);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);


  const openMap = (domiciolio: string)=>{
          const encodedAddress = encodeURIComponent(domiciolio);
          const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
  
          Linking.openURL(url).catch(err => console.error("Failed to open map:", err));
      }

  const handleOpenDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const iniciarGeocodificacion = async (clientesFormateados: any[]) => {
    console.log("Enviando clientes para geocodificación:", clientesFormateados.length);

    try {
      const res = await fetch("https://atbalstit.muttech.dev/pages/admin/domiciliario/iniciar_geocodificacion.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agenteID,
          clientes: clientesFormateados.map(c => ({
            nombre: c.nombre,
            direccion: c.direccion,
            nro_cuenta: c.nro_cuenta
          }))
        })
      });
      const data = await res.json();
      console.log("Geocodificación iniciada:", data);
    } catch (err) {
      console.error("Error iniciando geocodificación:", err);
    }

    const verificar = async () => {
    try {
      const res = await fetch(`https://atbalstit.muttech.dev/pages/admin/domiciliario/obtener_coordenadas.php?agenteID=${agenteID}`);
      const data = await res.json();

      if (Array.isArray(data)) {
        const geocodificados = data.filter(c => c.latitud && c.longitud);
        const noGeocodificados = data.filter(c => c.error);

        setMarcadores(geocodificados);
        setFallidos(noGeocodificados);

        // Si aún hay pocos marcadores, seguir verificando
        if (geocodificados.length + noGeocodificados.length < clientes.length) {
          setTimeout(verificar, 7000);
        }
      } else {
        // Si la respuesta no fue un array, intenta de nuevo después
        setTimeout(verificar, 7000);
      }
    } catch (error) {
      console.error("Error verificando coordenadas:", error);
      setTimeout(verificar, 7000); // intentar de nuevo si hay error
    }
  };



    verificar();
  };


  





  useEffect(() => {
          const fetchClientes = async () => {
              console.log("Obteniendo clientes...");//
              try {
                  const response = await fetch('https://atbalstit.muttech.dev/pages/admin/domiciliario/obtener_cliente.php',{
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ agenteID: agenteID }),
                  });
                  const clientes = await response.json();
                  setClientes(clientes);

                  // Convertir clientes a formato { nombre, direccion }
                  const clientesFormateados = clientes.map((c: any) => ({
                    nombre: c.nombre,
                    direccion: c.domicilio,
                    nro_cuenta: c.nro_cuenta,
                  }));

                  await iniciarGeocodificacion(clientesFormateados);


                  console.log("Clientes recibidos:", clientes.length);

                  
              }catch(err){
                  console.error('Error cargando clientes', err);
              }
              finally {
                  setLoading(false);
              }
          };
          fetchClientes();

          const obtenerUbicacionUsuario = async () => {
            try {
              const { status } = await Location.requestForegroundPermissionsAsync();
              if (status !== 'granted') {
                console.warn('Permiso de ubicación denegado');
                return;
              }

              const location = await Location.getCurrentPositionAsync({});
              setUserLocation({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              });
            } catch (error) {
              console.error('Error obteniendo ubicación:', error);
            }
          };

          obtenerUbicacionUsuario();
          setInterval(() => {
            obtenerUbicacionUsuario();
          }, 60000); // Actualizar ubicación cada 60 segundos

      }, []);
  const handleRetry = () => {
    setLoading(true);
    setError(false);
    iniciarGeocodificacion(clientes.map(c => ({
      nombre: c.nombre,
      direccion: c.domicilio,
      nro_cuenta: c.nro_cuenta
    })));
    setLoading(false);
  }
  
  if (loading) return <ActivityIndicator size="large" color="#0000ff" />;

  if (marcadores.length === 0) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleOpenDrawer} style={styles.menuIcon}>
        <MaterialIcons name="menu" size={28} color="#000" />
      </TouchableOpacity>
      <View style={styles.content}>
        <Text>No se pudieron geocodificar los domicilios</Text>
        
        <TouchableOpacity onPress={handleRetry} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  }

  const fallidosFiltrados = [...new Map(
    fallidos
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
      .map(item => [item.nombre, item]) // clave única: nombre
  ).values()];
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleOpenDrawer} style={styles.menuIcon}>
        <MaterialIcons name="menu" size={28} color="#000" />
      </TouchableOpacity>
      
      <ScrollView style={{marginTop: 10}}>
      <View style={styles.content}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: marcadores[0]?.latitud,
            longitude: marcadores[0]?.longitud,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1

          }}>
          {marcadores.map((cliente, index)=>
          (
            <Marker
              key={index}
              coordinate={{
                latitude: cliente?.latitud,
                longitude: cliente?.longitud
              }}
              title={cliente.nombre}
              description={cliente.domicilio}>

              </Marker>
          ))}
          {userLocation && (
            <Marker
              coordinate={userLocation}
              title="Tu ubicación"
              pinColor="blue"
            />
          )}
        </MapView>
        {fallidos.length > 0 && (
          <View style={styles.fallidosContainer}>
            <Text style={styles.fallidosTitle}>Domicilios No Encontrados: {fallidosFiltrados.length} de {marcadores.length + fallidosFiltrados.length}</Text>
            {fallidosFiltrados.map((cliente, index) => (
              <View key={index} style={styles.fallidoItemContainer}>
                <View style={styles.fallidoItem}>
                  <Text style={styles.fallidoItemText}>
                    Cuenta: {cliente.nro_cuenta}
                  </Text>
                </View>
                <View style={styles.fallidoItem}>
                  <Text style={styles.fallidoItemText}>
                    {cliente.nombre}
                  </Text>
                </View>
                <TouchableOpacity 
                  onPress={() => openMap(cliente.direccion)}
                  style={styles.fallidoItem}>
                      <Text style={[styles.fallidoItemText, styles.domicilioText]} >{cliente.direccion}</Text>
                  </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>
      </ScrollView>
    </View>
  );
};

export default UserDashboardRutas;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
  },
  menuIcon: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
    padding: 10,
    backgroundColor: '#fafafa',
    borderRadius: 0,
    borderBottomRightRadius: 15,
    elevation: 5, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  content: {
    marginTop: 30,
    alignItems: 'center',
    height: "100%"
  },
  map:{
    width: "87%",
    height: 500,
  },
  fallidosContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#ffe6e6',
    borderTopWidth: 1,
    borderColor: '#ccc',
    alignItems: "center",
    width: "100%"
  },
  fallidosTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#cc0000',
  },
  fallidoItemContainer:{
    width: "90%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    marginVertical: 15,
    alignItems: "center",
    paddingVertical: 7,
  },
  fallidoItem: {
    marginBottom: 2,
  },
  fallidoItemText:{
    textAlign: "center",
  },
  domicilioText:{
    color: "#0000bb"
  },
  retryButton: {
    backgroundColor: '#007bff',
    padding: 10,
    borderRadius: 5,
    marginTop: 15,
  },
  retryButtonText: {
    color: '#fff',
    textAlign: 'center',
  },
});