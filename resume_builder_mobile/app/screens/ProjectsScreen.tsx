import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { Text, Button } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import CustomFormInput from "../../components/CustomForm";
import ProgressIndicator from "../../components/ProgressIndicator";

interface Project {
  name: string;
  description: string;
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

export default function ProjectsScreen() {
  const [projects, setProjects] = useState<Project[]>([
    { name: "", description: "", url: "" },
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
          if (data.projects && data.projects.length > 0) {
            setProjects(data.projects);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleAddProject = () => {
    setProjects([...projects, { name: "", description: "", url: "" }]);
  };

  //Delete entire project
  const handleDeleteProject = (index: number) => {
    if (projects.length > 1) {
      const newProjects = projects.filter((_, i) => i !== index);
      setProjects(newProjects);
    }
  };

  //clear optional URL field without deleting the project
  const handleDeleteProjectUrl = (index: number) => {
    const newProjects = [...projects];
    newProjects[index].url = "";
    setProjects(newProjects);
  };

  const handleProjectChange = (
    index: number,
    field: keyof Project,
    value: string
  ) => {
    const newProjects = [...projects];
    newProjects[index][field] = value;
    setProjects(newProjects);
  };

  const handleNext = async () => {
    try {
      const response = await fetch("http://10.0.2.2:5000/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ projects }),
      });

      const data = await response.text();
      if (response.ok) {
        Alert.alert("Success", "Projects saved!");
        router.push("/screens/LinksScreen");
      } else {
        Alert.alert("Error", data);
      }
    } catch (error) {
      console.error("Error saving projects:", error);
      Alert.alert("Error", "Something went wrong while saving projects.");
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Your Projects" }} />
      <ProgressIndicator resumeData={resumeData} />
      <Text style={styles.title}>Your Projects</Text>
      <ScrollView style={styles.formContainer}>
        {projects.map((project, index) => (
          <View key={index} style={styles.projectItem}>
            {projects.length > 1 && (
              <View style={styles.itemHeader}>
                <Button
                  mode="text"
                  onPress={() => handleDeleteProject(index)}
                  style={styles.deleteButton}
                  labelStyle={styles.deleteButtonText}
                >
                  Delete
                </Button>
              </View>
            )}
            <CustomFormInput
              label="Project Name"
              value={project.name}
              onChangeText={(text) => handleProjectChange(index, "name", text)}
              placeholder="Resume Builder App"
            />
            <CustomFormInput
              label="Description"
              value={project.description}
              onChangeText={(text) =>
                handleProjectChange(index, "description", text)
              }
              placeholder="Briefly describe your project..."
              multiline
              numberOfLines={3}
            />
            <View>
              <CustomFormInput
                label="Project URL (Optional)"
                value={project.url}
                onChangeText={(text) => handleProjectChange(index, "url", text)}
                placeholder="https://github.com/your-project"
                keyboardType="url"
                autoCapitalize="none"
              />
              {project.url && project.url.trim() !== "" && (
                <View style={styles.urlDeleteContainer}>
                  <Button
                    mode="text"
                    onPress={() => handleDeleteProjectUrl(index)}
                    style={styles.urlDeleteButton}
                    labelStyle={styles.urlDeleteButtonText}
                  >
                    Remove URL
                  </Button>
                </View>
              )}
            </View>
          </View>
        ))}
        <Button
          mode="outlined"
          onPress={handleAddProject}
          style={styles.addButton}
        >
          Add Another Project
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
  projectItem: {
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
  urlDeleteContainer: {
    alignItems: "flex-end",
    marginTop: 5,
  },
  urlDeleteButton: {
    backgroundColor: "transparent",
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  urlDeleteButtonText: {
    color: "#FF6B6B",
    fontSize: 12,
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
