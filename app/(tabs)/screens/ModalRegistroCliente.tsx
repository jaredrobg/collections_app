import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import ModalErrorLogin from './ModalErrorLogin';

interface Cliente{
    nro_cuenta: string;
    nombre: string;
    domicilio: string;
}

interface Props{
    visible: boolean;
    cliente: Cliente | null;
    onClose: () => void;
    onClose1: () => void;
    onSubmitSuccess: () => void;
    agenteID: string;
}

const ModalRegistroCliente: React.FC<Props> = ({ visible, cliente, onClose, onClose1, onSubmitSuccess, agenteID }) => {
    const[comentario, setComentario] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const [showError, setShowError] = useState(false);
    const [showSucces, setShowSucces] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [isSending, setIsSending] = useState(false)
    const action = "GD";

    const tomarFoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            setErrorMsg("Se necesita permiso para acceder a la cámara");
            setShowError(true);
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 1,
            base64: true,
        });

        if (!result.canceled) {
            const base64 = result.assets[0].base64;
            setImage("data:image/jpeg;base64,"+base64);
        }
    };

    const obtenerUbicacion = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
            setErrorMsg("Se necesita permiso para acceder a la ubicación");
            setShowError(true);
            return null;
        }

        const location = await Location.getCurrentPositionAsync({});
        return location.coords;
    };

    const enviarDatos = async () => {
        setIsSending(true);
        if (!cliente) return;
        if (image==null){
            setErrorMsg("Se requiere fotografia para enviar datos");
            setIsSending(false);
            setShowError(true)
            return;
        }

        const ubicacion = await obtenerUbicacion();
        if (!ubicacion) return;

        const registro = {
            agenteID,
            cliente,
            comentario,
            action,
            codigo,
            image,
            ubicacion:{
                lat: ubicacion.latitude,
                lng: ubicacion.longitude
            },
        };
        console.log("Registro a enviar:", registro);

        try {
            await fetch("https://atbalstit.muttech.dev/pages/admin/domiciliario/registro_cliente.php",{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(registro),
            });

            setErrorMsg("Registro enviado exitosamente");
            setShowSucces(true);
            setComentario('');
            setImage(null);
            setCodigo(null);
        } catch (error) {
            console.error("Error al enviar el registro:", error);
            setErrorMsg("Error al enviar el registro");
            setShowError(true);
        } finally{
            setIsSending(false);
        }
    };

    //Datos para select


    


    const [open, setOpen] = useState(false);
    const [codigo, setCodigo] = useState<string | null>(null);
    const [items, setItems] = useState<{ label: string; value: string }[]>([]);
    useEffect(()=>{
        const fetchCodes = async () => {
            try {
                const response = await fetch('https://atbalstit.muttech.dev/pages/admin/domiciliario/obtener_codigos.php',{
                    method: "GET",
                    headers: { "content-type": "application/json" },
                });
                const data = await response.json();

                const itemsFormateados =  await data.map((item: any) => ({
                    label: `${item.result_code} - ${item.desc_result_code}`,
                    value: item.result_code,
                   })).filter((item: any, index: any, self: any)=>
                    index === self.findIndex((t: any) => t.value === item.value)
                );

                setItems(itemsFormateados);
            }catch(err){
                console.error(err)
            }
        // setClientes(datos);
        };
        if(visible){
            fetchCodes();
        }
    },[visible]);

    return(
        <Modal  visible={visible} animationType="slide" transparent onRequestClose={onClose1}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Registro de Cliente</Text>

                    <Text style={styles.modalNroCuenta}>Cuenta:  {cliente?.nro_cuenta}</Text>
                    <Text style={styles.modalLabel}>Comentarios:</Text>
                    <TextInput 
                    value={comentario}
                    onChangeText={setComentario}
                    multiline
                    placeholder='Escribe un comentario...'
                    style={styles.modalInput}></TextInput>

                    <DropDownPicker 
                    open={open}
                    value={codigo}
                    items={items}
                    setOpen={setOpen}
                    setValue={setCodigo}
                    containerStyle={{ height: 10, padding: 0}}
                    style={styles.optionPicker}
                    placeholderStyle={{ color: '#fff', margin:0 }}
                    placeholder='Codigo'
                    textStyle={{fontSize: 12}}
                    />
                    <TouchableOpacity style={styles.imagePicker} onPress={tomarFoto}>
                        <Text style={styles.modalButtonText}>
                            {image ? "Cambiar Foto" : "Tomar Foto"}
                        </Text>
                    </TouchableOpacity>

                    {image && (
                        <Image 
                        source={{ uri: image }}
                        style={{ width: 200, height: 100, marginVertical: 10 }}
                        />
                    )}

                    <View style={styles.botones}>
                        <TouchableOpacity style={[styles.sendButton, isSending &&{backgroundColor:"#999"}]} 
                        onPress={enviarDatos} disabled={isSending}>
                            <Text style={styles.sendButtonText}>{isSending?"Enviando...":"Enviar"}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.cancelButton} onPress={()=>{
                            onClose1;
                            setComentario('');
                            setImage(null);
                            onSubmitSuccess();
                            setCodigo(null);
                        }}>
                            <Text style={{ color: '#fff'}}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            <ModalErrorLogin
            visible={showError}
            onClose={() => setShowError(false) }
            message={errorMsg}
            />
            <ModalErrorLogin
            visible={showSucces}
            onClose={() => {
                setShowSucces(false);
                onSubmitSuccess();
            } }
            message={errorMsg}
            />
        </Modal>
    )
}

export default ModalRegistroCliente;

const styles = StyleSheet.create({
    modalContainer:{
        flex:1,
        backgroundColor: "#fafafa99",
        justifyContent: "center",
        alignItems:"center"
    },
    modalContent:{
        width: "85%",
        height: "80%",
        backgroundColor:"#fafafa",
        borderRadius: 15,
        justifyContent: "center",
        alignItems:"center",
        borderWidth: 1,
        borderColor: "#ccc"
    },
    modalTitle:{
        marginTop: -50,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#aaa",
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        fontSize: 16,
        fontWeight: 400,
    },
    modalLabel:{
        marginBottom: 15,
        textAlign: "center",
        width: "45%",
        borderBottomWidth: 1,
        borderBottomColor: "#ccc",
    },
    modalNroCuenta:{
        marginBottom: 30,
        textAlign: "center",
        width: "45%",
        fontSize: 11,
        color: "#888",
    },
    modalInput:{
        marginBottom: 10,
        width: "70%",
        height: "21%",
        textAlign: "center",
        padding:5,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 7,
        flexWrap: "wrap",
    },
    imagePicker:{
        backgroundColor: '#55bBFF',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 15,
        marginBottom: 10,
        marginTop: 55,
    },
    optionPicker:{
        height: 10,
        width: "30%",
        paddingVertical: 0,
        margin: "auto",
        backgroundColor: "#55bBFF",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 15,
    },
    modalButtonText:{
        color: "#fff",
        fontSize: 16,
    },

    botones:{
        position: "absolute",
        bottom: 15,
        flexDirection: "row",
        width: "80%",
        justifyContent: "space-between",
    },
    sendButton:{
        backgroundColor: '#007BFF',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    sendButtonText:{
        fontSize: 17,
        color: "#fff"
    },
    cancelButton:{
        backgroundColor: '#ff0000',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
});