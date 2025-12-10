import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Button, Text } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import CustomFormInput from "../../components/CustomForm";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      return Alert.alert("Validation", "Please enter username and password");
    }
    console.log("Attempting login with:", { username, password });

    try {
      //send a POST request to backend
      const response = await fetch("http://10.0.2.2:5000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      // backend returns plain text message (not JSON)
      const data = await response.text();
      console.log("Login response status:", response.status);
      console.log("Login response data:", data);

      if (response.ok) {
        Alert.alert("Login Successful", data);
        //navigate to the Summary screen
        router.push("/screens/SummaryScreen");
      } else {
        Alert.alert("Login Failed", data);
      }
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert(
        "Error",
        "Something went wrong during login. Check server status and network connection."
      );
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Login" }} />
      <Text style={styles.title}>Login</Text>
      <CustomFormInput
        label="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <CustomFormInput
        label="Password"
        value={password}
        onChangeText={setPassword} //onChangeText={(text) => setUsername(text)}
        secureTextEntry
      />
      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handleLogin}
          labelStyle={styles.buttonText}
        >
          Login
        </Button>
        <Button
          mode="text"
          onPress={() => router.push("/auth/Signup")}
          labelStyle={styles.secondaryButtonText}
        >
          Don't have an account? Sign Up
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
