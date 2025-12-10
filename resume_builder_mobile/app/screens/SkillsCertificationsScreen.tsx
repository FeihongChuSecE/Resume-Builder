import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { Text, Button } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import CustomFormInput from "../../components/CustomForm";
import ProgressIndicator from "../../components/ProgressIndicator";

interface Skill {
  name: string;
  level: string;
}

interface Certification {
  name: string;
  issuingBody: string;
  issueDate: string;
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

export default function SkillsCertificationsScreen() {
  const [skills, setSkills] = useState<Skill[]>([{ name: "", level: "" }]);
  const [certifications, setCertifications] = useState<Certification[]>([
    { name: "", issuingBody: "", issueDate: "" },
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
          if (data.skills && data.skills.length > 0) {
            setSkills(data.skills);
          }
          if (data.certifications && data.certifications.length > 0) {
            setCertifications(data.certifications);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  //Skills
  const handleAddSkill = () => {
    setSkills([...skills, { name: "", level: "" }]);
  };

  const handleDeleteSkill = (index: number) => {
    if (skills.length > 1) {
      const newSkills = skills.filter((_, i) => i !== index);
      setSkills(newSkills);
    }
  };

  const handleSkillChange = (
    index: number,
    field: keyof Skill,
    value: string
  ) => {
    const newSkills = [...skills];
    newSkills[index][field] = value;
    setSkills(newSkills);
  };

  //Certification
  const handleAddCertification = () => {
    setCertifications([
      ...certifications,
      { name: "", issuingBody: "", issueDate: "" },
    ]);
  };

  const handleDeleteCertification = (index: number) => {
    const newCertifications = certifications.filter((_, i) => i !== index);
    setCertifications(newCertifications);
  };

  const handleCertificationChange = (
    index: number,
    field: keyof Certification,
    value: string
  ) => {
    const newCertifications = [...certifications];
    newCertifications[index][field] = value;
    setCertifications(newCertifications);
  };

  const handleNext = async () => {
    try {
      const response = await fetch("http://10.0.2.2:5000/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ skills, certifications }),
      });

      const data = await response.text();
      if (response.ok) {
        Alert.alert("Success", "Skills and Certifications saved!");
        router.push("/screens/ProjectsScreen");
      } else {
        Alert.alert("Error", data);
      }
    } catch (error) {
      console.error("Error saving skills and certifications:", error);
      Alert.alert(
        "Error",
        "Something went wrong while saving skills and certifications."
      );
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Skills & Certifications" }} />
      <ProgressIndicator resumeData={resumeData} />
      <Text style={styles.title}>Your Skills</Text>
      <ScrollView style={styles.formContainer}>
        {skills.map((skill, index) => (
          <View key={index} style={styles.itemContainer}>
            {skills.length > 1 && (
              <View style={styles.itemHeader}>
                <Button
                  mode="text"
                  onPress={() => handleDeleteSkill(index)}
                  style={styles.deleteButton}
                  labelStyle={styles.deleteButtonText}
                >
                  Delete
                </Button>
              </View>
            )}
            <CustomFormInput
              label="Skill Name"
              value={skill.name}
              onChangeText={(text) => handleSkillChange(index, "name", text)}
              placeholder="JavaScript"
            />
            <CustomFormInput
              label="Level (e.g., Expert, Intermediate)"
              value={skill.level}
              onChangeText={(text) => handleSkillChange(index, "level", text)}
              placeholder="Expert"
            />
          </View>
        ))}
        <Button
          mode="outlined"
          onPress={handleAddSkill}
          style={styles.addButton}
        >
          Add Another Skill
        </Button>

        <Text style={[styles.title, { marginTop: 30 }]}>
          Your Certifications
        </Text>
        {certifications.map((cert, index) => (
          <View key={index} style={styles.itemContainer}>
            <View style={styles.itemHeader}>
              <Button
                mode="text"
                onPress={() => handleDeleteCertification(index)}
                style={styles.deleteButton}
                labelStyle={styles.deleteButtonText}
              >
                Delete
              </Button>
            </View>
            <CustomFormInput
              label="Certification Name"
              value={cert.name}
              onChangeText={(text) =>
                handleCertificationChange(index, "name", text)
              }
              placeholder="AWS Certified Developer"
            />
            <CustomFormInput
              label="Issuing Body"
              value={cert.issuingBody}
              onChangeText={(text) =>
                handleCertificationChange(index, "issuingBody", text)
              }
              placeholder="Amazon Web Services"
            />
            <CustomFormInput
              label="Issue Date"
              value={cert.issueDate}
              onChangeText={(text) =>
                handleCertificationChange(index, "issueDate", text)
              }
              placeholder="YYYY-MM-DD"
            />
          </View>
        ))}
        <Button
          mode="outlined"
          onPress={handleAddCertification}
          style={styles.addButton}
        >
          Add Another Certification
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
    backgroundColor: "#000000", // Black background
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
  itemContainer: {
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
    color: "#FF4444", // Red color for delete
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
