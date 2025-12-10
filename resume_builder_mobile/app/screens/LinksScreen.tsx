import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { Text, Button } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import CustomFormInput from "../../components/CustomForm";
import ProgressIndicator from "../../components/ProgressIndicator";

interface Link {
  name: string;
  url: string;
}

interface ResumeData {
  summary: string;
  education: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  experience: Array<{
    title: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  skills: Array<{ name: string; level: string; description?: string }>;
  certifications: Array<{
    name: string;
    issuingBody: string;
    issueDate: string;
  }>;
  projects: Array<{ name: string; description: string; url: string }>;
  links: Array<{ name: string; url: string }>;
}

export default function LinksScreen() {
  const [links, setLinks] = useState<Link[]>([{ name: "", url: "" }]);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://10.0.2.2:5000/resume", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        if (response.ok) {
          // Ensure all properties have default values
          const safeResumeData = {
            summary: data.summary || "",
            education: data.education || [],
            experience: data.experience || [],
            skills: data.skills || [],
            certifications: data.certifications || [],
            projects: data.projects || [],
            links: data.links || [],
          };
          setResumeData(safeResumeData);
          if (data.links && data.links.length > 0) {
            setLinks(data.links);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleAddLink = () => {
    setLinks([...links, { name: "", url: "" }]);
  };

  const handleDeleteLink = (index: number) => {
    if (links.length > 1) {
      const newLinks = links.filter((_, i) => i !== index);
      setLinks(newLinks);
    }
  };

  const handleLinkChange = (
    index: number,
    field: keyof Link,
    value: string
  ) => {
    const newLinks = [...links];
    newLinks[index][field] = value;
    setLinks(newLinks);
  };

  const handleNext = async () => {
    try {
      const response = await fetch("http://10.0.2.2:5000/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ links }),
      });

      const data = await response.text();
      if (response.ok) {
        Alert.alert("Success", "Links saved!");
        router.push("/screens/ResumePreviewScreen");
      } else {
        Alert.alert("Error", data);
      }
    } catch (error) {
      console.error("Error saving links:", error);
      Alert.alert("Error", "Something went wrong while saving links.");
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Your Links" }} />
      <ProgressIndicator resumeData={resumeData} />
      <Text style={styles.title}>Your Links</Text>
      <ScrollView style={styles.formContainer}>
        {links.map((link, index) => (
          <View key={index} style={styles.linkItem}>
            {links.length > 1 && (
              <View style={styles.itemHeader}>
                <Button
                  mode="text"
                  onPress={() => handleDeleteLink(index)}
                  style={styles.deleteButton}
                  labelStyle={styles.deleteButtonText}
                >
                  Delete
                </Button>
              </View>
            )}
            <CustomFormInput
              label="Link Name"
              value={link.name}
              onChangeText={(text) => handleLinkChange(index, "name", text)}
              placeholder="LinkedIn, GitHub, Portfolio"
            />
            <CustomFormInput
              label="URL"
              value={link.url}
              onChangeText={(text) => handleLinkChange(index, "url", text)}
              placeholder="https://www.linkedin.com/in/yourprofile"
              keyboardType="url"
              autoCapitalize="none"
            />
          </View>
        ))}
        <Button
          mode="outlined"
          onPress={handleAddLink}
          style={styles.addButton}
        >
          Add Another Link
        </Button>
      </ScrollView>
      <View style={styles.navigationButtons}>
        <Button
          mode="contained"
          onPress={handleBack}
          labelStyle={styles.buttonText}
        >
          Back
        </Button>
        <Button
          mode="contained"
          onPress={handleNext}
          labelStyle={styles.buttonText}
        >
          Next
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#000000",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
    color: "#FFFFFF",
  },
  formContainer: {
    flex: 1,
    width: "100%",
  },
  linkItem: {
    marginBottom: 15,
    padding: 12,
    borderWidth: 1,
    borderColor: "#808080",
    borderRadius: 10,
    backgroundColor: "#F5F5DC",
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  deleteButton: {
    backgroundColor: "transparent",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteButtonText: {
    color: "#FF4444",
    fontSize: 14,
  },
  addButton: {
    borderColor: "#808080",
    marginTop: 10,
    marginBottom: 20,
  },
  navigationButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
    paddingHorizontal: 20,
    width: "100%",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    paddingVertical: 12,
    paddingHorizontal: 24,
    minWidth: 120,
    textAlign: "center",
  },
});
