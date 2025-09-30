import React, { useRef, useState } from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ModalErrorLogin from './ModalErrorLogin';


function LoginScreen({navigation}) {
    const [username, setUsername] =useState("");
    const [password, setPassword] = useState("");
    const [showError, setShowError] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const passwordRef = useRef<TextInput>(null);

    const handleLogin = async() => {
        try{
            const response  = await fetch("https://atbalstit.muttech.dev/pages/admin/domiciliario/validar.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"  
                },
                body: JSON.stringify({
                    username: username.trim(),
                    password: password.trim()
                })
            });
            const data = await response.json();
            // data = {
            //     success: true,
            //     message: "Login successful"
            // }
            if (data.success){
                navigation.navigate(`UserDashboard`, {agenteID: data.user_id, nickname: data.nickname});
            } else {
                setErrorMsg(data.message || 'Credenciales incorrectas');
                setShowError(true);
            }
        } catch(error){
            setErrorMsg(error.message||'Error de conexión en fetch');
            setShowError(true);
        }

        
        setUsername('');
        setPassword('');
        
    }

    return(
        <View style={styles.container}>
            <Image style={styles.image} source={require("../../../assets/images/logo.png")}></Image>
            <TextInput 
                style={styles.input} 
                value={username} 
                onChangeText={setUsername} 
                autoCapitalize="none"
                placeholder="Usuario"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                ></TextInput>
            <TextInput 
                style={styles.input} 
                secureTextEntry={true} 
                placeholder="Contraseña" 
                value={password} 
                onChangeText={setPassword}
                autoCapitalize="none"
                ref={passwordRef}
                ></TextInput>
            <TouchableOpacity style={styles.button} onPress={handleLogin}>
                <Text style={styles.buttonText}>Ingresar</Text>
            </TouchableOpacity>

            <ModalErrorLogin
            visible={showError}
            onClose={() => setShowError(false)}
            message={errorMsg}/>
        </View>
    )
}

export default LoginScreen;

const styles = StyleSheet.create({
    container:{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5FCFF',
    },
    image:{
        width: 150,
        height: 150,
    },
    input:{
        borderWidth: 1,
        borderColor: "#666",
        borderRadius: 7,
        margin: 5,
        textAlign: "center",
        width: "70%",
        height: 45,
        fontSize: 18,
    },
    button:{
        backgroundColor: "#007BFF",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        marginTop: 10,
    },
    buttonText:{
        color: "#fff",
        fontSize: 16
    }
})