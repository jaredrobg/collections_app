import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


interface Cliente{
    nro_cuenta: string;
    nombre: string;
    domicilio: string;
    fecha: string;
    agent: string;
    action_id: string;
    result_id: string;
    data: string;
    comment: string;
}

interface Props{
    visible: boolean;
    cliente: Cliente | null;
    onClose: () => void;
    onClose1: () => void;
    agenteID: string;
}

const ModalHistorial= ({ visible, cliente, onClose, onClose1, agenteID }: Props)=>{ 
    const [clientes, setClientes] = useState<Cliente[]>([]);

    useEffect(() => {
            const fetchClientes = async () => {
                try {
                    const response = await fetch('https://atbalstit.muttech.dev/pages/admin/domiciliario/obtener_gestiones.php',{
                        method: "POST",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ cliente : cliente?.nro_cuenta }),
                    });
                    const data = await response.json();
                    setClientes(data);
                }catch(err){
                    console.error(err)
                }
            // setClientes(datos);
            };
            if(visible){
                fetchClientes();
            }
        }, [cliente]);

    return (
        <Modal  visible={visible} animationType="slide" transparent onRequestClose={onClose1}>
            <View style={styles.body}>
                <View style={styles.modal}>
                    <Text style={styles.titulo}>{cliente?.nombre}</Text>
                    <Text style={styles.titulo}>{cliente?.nro_cuenta}</Text>
                    <ScrollView contentContainerStyle={styles.content}>
                        {Array.isArray(clientes) && clientes
                        .sort((a,b)=> new Date(b.fecha).getTime()- new Date(a.fecha).getTime())
                        .map((cliente, index)=>(
                            <View key={index} style={styles.container}>
                                <Text style={styles.infoText}>Fecha de Gestion: {cliente.fecha}</Text>
                                <Text style={styles.infoText}>Agente: {cliente.agent}</Text>
                                <Text style={styles.infoText}>Accion: {cliente.action_id}</Text>
                                <Text style={styles.infoText}>Resultado: {cliente.result_id}</Text>
                                <Text style={styles.infoText}>Telefono: {cliente.data}</Text>
                                <Text style={styles.infoText}>Comentario: {cliente.comment}</Text>

                            </View>
                        ))}
                    </ScrollView>
                    
                    <TouchableOpacity style={styles.cancelButton} onPress={()=>{
                       onClose1();
                    }}>
                        <Text style={{ color: '#fff'}}>Cerrar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    )
}
export default ModalHistorial;

const styles = StyleSheet.create({
    body:{
        flex: 1,
        backgroundColor: "#fafafa99",
        justifyContent: "center",
        alignItems:"center"
    },
    modal:{
        width: "85%",
        height: "75%",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fafafa",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 15,
        padding: 10,
        paddingVertical: 15,
        paddingBottom: 60,
    },
    content:{
        textAlign: "center",
        alignItems: "center",
        width: "100%",
    },
    container:{
        padding: 12,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        margin: 12,
    },
    infoText:{
        color: "#444",
        margin: 2,
    },
    cancelButton:{
        position: "absolute",
        bottom: 15,
        backgroundColor: '#ff0000',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 5,
    },
    titulo:{
        color: "#666",
        fontSize: 13,
    },
});