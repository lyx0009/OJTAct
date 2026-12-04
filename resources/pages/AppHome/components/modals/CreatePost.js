import { Modal, StyleSheet, View, Text, TouchableOpacity, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AntDesign from './../../../../../node_modules/@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, useEffect } from "react";

export default function CreatePost({visible, onClose, profileName, onSubmit}) {

    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");

    useEffect(() => {
        if (!visible) {
            setTitle("");
            setBody("");
        }
    }, [visible]);

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={() => {
                onClose();
            }}
        >
            <View style={styles.container}>
                <SafeAreaView
                    edges={["top"]}
                    style={styles.header}
            
                >   <TouchableOpacity   
                        size={24} 
                        color="black"
                        style={styles.closeButton}
                        onPress={() => {
                            onClose();
                        }}
                    >
                        <AntDesign 
                            
                            name ="close" 
                            size = {24}
                            color ="black"

                        />

                    </TouchableOpacity>
                    


                    <Text
                        style={styles.headerText}
                    >
                        New Post</Text>
                </SafeAreaView>

                <View 
                    style={styles.userSection}
                >
                    <View style={styles.userInfo}>
                        <FontAwesome name="user-circle-o" size={80} color="black" />
                        <Text style={styles.userInfoText}>
                            {profileName ?? "User Name"}
                        </Text>

                    </View>

                    <View style={styles.pillButtonsContainer}>
                        <TouchableOpacity style={styles.pillButton}>
                            <FontAwesome6 name="users" size={15} color="black" />
                            <Text style={styles.pillButtonText}>People</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.pillButton}>
                            <Entypo name="location-pin" size={15} color="black" />
                            <Text style={styles.pillButtonText}>Location</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.pillButton}>
                            <Ionicons name="happy-outline" size={15} color="black" />
                            <Text style={styles.pillButtonText}>Feeling Activity</Text>
                        </TouchableOpacity>
                    </View>

                </View>

                <View 
                    style={styles.inputsContainer}
                >
                    <TextInput
                        placeholder="Title"
                        style = {styles.input}
                        value = {title}
                        onChangeText = {setTitle}
                    />
                    <TextInput
                        placeholder = "Body"
                        multiline
                        numberOfLines = {10}
                        textAlignVertical = "top"
                        value = {body}
                        onChangeText = {setBody}
                        style = {[
                            styles.input,
                            {
                                height: "80%",
                            }

                        ]}
                    />

                </View>

                <SafeAreaView
                    edges={["bottom"]}
                    style={styles.footer}
            
                >
                    <TouchableOpacity
                        style={styles.postButton}
                            onPress={() => onSubmit({ title: title.trim(), body:body.trim()})}
                    >
                        <Text
                            style={styles.postButtonText}>POST</Text>
                    </TouchableOpacity>
                </SafeAreaView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // justifyContent: "center",
        alignItems: "center",
        backgroundColor: 'white',
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        padding: 15,
        borderBottomWidth: 1,
        borderColor: "lightgray",
    },
    closeButton: {
        position:"absolute",
        left: 15.
    },
    headerText: {
        fontSize: 20,
        fontWeight: "bold",
    },
    userSection: {
        // flex: 1,
        width: "100%",
        padding: 10,
        paddingHorizontal: 20,
    },
    userInfo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },
    userInfoText: {
        fontSize: 20,
        fontWeight: "bold",
    },
    pillButtonsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 10,
        marginTop: 10,
    },
    pillButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        borderWidth: 1,
        borderRadius: 20,
        padding: 5,
        paddingHorizontal: 10,
    },
    pillButtonText: {
        fontWeight: "bold",
    },
    inputsContainer: {
        flex: 1,
        width: "100%",
        padding: 15,
        gap : 10,
    },
    input: {
        width: "100%",
        paddingHorizontal: 10,
        borderRadius: 15,
        backgroundColor: "#eaedec"
    },
    footer: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
    },
    postButton: {
        borderWidth: 1,
        alignItems: "center",
        alignSelf: "stretch",
        padding: 15,
        borderRadius: 10,
        backgroundColor: "#183d37"
    },
    postButtonText: {
        color:"#fff",
        fontWeight: "bold",
        fontSize: 15,
    }
});