import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { Text, Button } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import CustomFormInput from "../../components/CustomForm";
import ProgressIndicator from "../../components/ProgressIndicator";

interface Experience {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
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

export default function ExperienceScreen() {
  const [experience, setExperience] = useState<Experience[]>([
    {
      title: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  ]);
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
          if (data.experience && data.experience.length > 0) {
            setExperience(data.experience);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleAddExperience = () => {
    setExperience([
      ...experience,
      {
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  };

  const handleDeleteExperience = (index: number) => {
    if (experience.length > 1) {
      const newExperience = experience.filter((_, i) => i !== index);
      setExperience(newExperience);
    }
  };

  const handleExperienceChange = (
    index: number,
    field: keyof Experience,
    value: string
  ) => {
    const newExperience = [...experience];
    newExperience[index][field] = value;
    setExperience(newExperience);
  };

  const handleNext = async () => {
    try {
      const response = await fetch("http://10.0.2.2:5000/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ experience }),
      });

      const data = await response.text();
      if (response.ok) {
        Alert.alert("Success", "Experience saved!");
        router.push("/screens/SkillsCertificationsScreen");
      } else {
        Alert.alert("Error", data);
      }
    } catch (error) {
      console.error("Error saving experience:", error);
      Alert.alert("Error", "Something went wrong while saving experience.");
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Your Experience" }} />
      <ProgressIndicator resumeData={resumeData} />
      <Text style={styles.title}>Your Work Experience</Text>
      <ScrollView style={styles.formContainer}>
        {experience.map((exp, index) => (
          <View key={index} style={styles.experienceItem}>
            {experience.length > 1 && (
              <View style={styles.itemHeader}>
                <Button
                  mode="text"
                  onPress={() => handleDeleteExperience(index)}
                  style={styles.deleteButton}
                  labelStyle={styles.deleteButtonText}
                >
                  Delete
                </Button>
              </View>
            )}
            <CustomFormInput
              label="Job Title"
              value={exp.title}
              onChangeText={(text) =>
                handleExperienceChange(index, "title", text)
              }
              placeholder="Software Engineer"
            />
            <CustomFormInput
              label="Company"
              value={exp.company}
              onChangeText={(text) =>
                handleExperienceChange(index, "company", text)
              }
              placeholder="Tech Solutions Inc."
            />
            <CustomFormInput
              label="Location"
              value={exp.location}
              onChangeText={(text) =>
                handleExperienceChange(index, "location", text)
              }
              placeholder="City, Country"
            />
            <CustomFormInput
              label="Start Date"
              value={exp.startDate}
              onChangeText={(text) =>
                handleExperienceChange(index, "startDate", text)
              }
              placeholder="YYYY-MM-DD"
            />
            <CustomFormInput
              label="End Date"
              value={exp.endDate}
              onChangeText={(text) =>
                handleExperienceChange(index, "endDate", text)
              }
              placeholder="YYYY-MM-DD (or Present)"
            />
            <CustomFormInput
              label="Description"
              value={exp.description}
              onChangeText={(text) =>
                handleExperienceChange(index, "description", text)
              }
              placeholder="Key responsibilities and achievements..."
              multiline
              numberOfLines={3}
            />
          </View>
        ))}
        <Button
          mode="outlined"
          onPress={handleAddExperience}
          style={styles.addButton}
        >
          Add More Experience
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
  experienceItem: {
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
