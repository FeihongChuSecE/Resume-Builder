import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Button, Text } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import CustomFormInput from "../../components/CustomForm";

export default function SignupScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignup = async () => {
    console.log("Attempting signup with:", { username, password });
    try {
      const response = await fetch("http://10.0.2.2:5000/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      //read server response
      const data = await response.text();
      console.log("Signup response status:", response.status);
      console.log("Signup response data:", data);

      if (response.ok) {
        Alert.alert("Signup Successful", data);
        router.push("/auth/Login");
      } else {
        Alert.alert("Signup Failed", data);
      }
    } catch (error) {
      console.error("Signup error:", error);
      Alert.alert(
        "Error",
        "Something went wrong during signup. Check server status and network connection."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Sign Up" }} />
      <Text style={styles.title}>Sign Up</Text>
      <CustomFormInput
        label="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <CustomFormInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handleSignup}
          labelStyle={styles.buttonText}
        >
          Sign Up
        </Button>
        <Button
          mode="text"
          onPress={() => router.push("/auth/Login")}
          labelStyle={styles.secondaryButtonText}
        >
          Already have an account? Login
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#000000", // Black background
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#FFFFFF", // White text
  },
  buttonContainer: {
    width: "100%",
    marginTop: 10,
  },
  buttonText: {
    color: "#FFFFFF", // White text
    fontSize: 18,
    fontWeight: "bold",
    padding: 8,
  },
  secondaryButtonText: {
    color: "#FFFFFF", // White text
    fontSize: 16,
  },
});
