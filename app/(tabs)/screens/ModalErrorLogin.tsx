import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  message: string;
};

export default function ModalErrorLogin({ visible, onClose, message }: Props) {
  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
              <Text style={styles.modalText}>{message}</Text>
              <TouchableOpacity style={styles.button} onPress={onClose} > 
                  <Text style={styles.buttonText}>Aceptar</Text>
              </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
    modalContainer:{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: "#00000011",
    },
    centeredView: {
        width: '75%',
        height: 150,
        backgroundColor: `#fafafa`,
        borderWidth: 1,
        borderColor: '#999',
        borderRadius: 20,
        margin: "auto",
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    }, 
    modalView:{
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalText:{
        width: '100%',
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '300',
        color: '#222',
        marginTop: 30,
    },
    button:{
        backgroundColor: '#007BFF',
        borderRadius: 5,
        paddingVertical: 7,
        paddingHorizontal: 14,
        marginTop: 30,
    },
    buttonText:{
        color: '#fff',
        fontWeight: '500',
    }   
});