import React from 'react';
import { Stack, useRouter } from 'expo-router';
import * as Progress from 'react-native-progress';
import { View, StyleSheet } from 'react-native';
import { PaperProvider, DefaultTheme } from 'react-native-paper';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#808080',
    accent: '#F5F5DC',
    background: '#000000',
    text: '#FFFFFF',
    placeholder: '#A9A9A9',
  },
};

export default function RootLayout() {
  const progress = 0.2; 
  const router = useRouter();

  return (
    <PaperProvider theme={theme}>
      <View style={styles.container}>
        <View style={styles.progressBarContainer}>
          <Progress.Bar
            progress={progress}
            width={null}
            color='#808080' // Grey accent color for progress
            unfilledColor='#F5F5DC' // Cream color for unfilled part
            borderColor='#808080' // Border color matching progress
            borderRadius={10}
            height={10}
          />
        </View>
        <Stack>
          <Stack.Screen name="auth/Login" options={{ headerShown: false }} />
          <Stack.Screen name="auth/Signup" options={{ headerShown: false }} />
          <Stack.Screen name="screens/SummaryScreen" options={{ headerShown: false }} />
          <Stack.Screen name="screens/EducationScreen" options={{ headerShown: false }} />
          <Stack.Screen name="screens/ExperienceScreen" options={{ headerShown: false }} />
          <Stack.Screen name="screens/SkillsCertificationsScreen" options={{ headerShown: false }} />
          <Stack.Screen name="screens/ProjectsScreen" options={{ headerShown: false }} />
          <Stack.Screen name="screens/LinksScreen" options={{ headerShown: false }} />
          <Stack.Screen name="screens/ResumePreviewScreen" options={{ headerShown: false }} />
          {/* Add more screens here as needed */}
        </Stack>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // Black background
  },
  progressBarContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: '#000000', // Black background
  },
});
