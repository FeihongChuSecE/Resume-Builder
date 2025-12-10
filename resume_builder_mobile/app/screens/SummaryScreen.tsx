import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Stack, useRouter } from "expo-router";
import { Button, Text, ProgressBar } from "react-native-paper";
import CustomFormInput from "../../components/CustomForm";

//Define the shape of resume data the app will handle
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

export default function SummaryScreen() {
  //store the text the user enters about themselves
  const [summary, setSummary] = useState("");
  //store the full resume fetched from the backend
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  //used to navigate to the next screen
  const router = useRouter();

  //Run once on component mount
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
          //Ensure all properties have default values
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
          //Check if the backend actually returned a summary text
          if (data.summary) {
            setSummary(data.summary);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleNext = async () => {
    try {
      const response = await fetch("http://10.0.2.2:5000/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ summary }),
      });

      const data = await response.text();
      if (response.ok) {
        Alert.alert("Success", "Summary saved!");
        router.push("/screens/EducationScreen");
      } else {
        Alert.alert("Error", data);
      }
    } catch (error) {
      console.error("Error saving summary:", error);
      Alert.alert("Error", "Something went wrong while saving summary.");
    }
  };

  // Calculate resume completion with 7 sections (certifications optional)
  const calculateProgress = (resumeData: ResumeData | null) => {
    if (!resumeData) return 0;

    let completedSections = 0;
    let totalSections = 7; // summary, education, experience, skills, certifications, projects, links

    // Summary: must have meaningful content
    if (resumeData.summary && resumeData.summary.trim().length > 10)
      completedSections++;

    // Education: must have at least one entry with degree and institution
    if (
      resumeData.education &&
      resumeData.education.length > 0 &&
      resumeData.education.some(
        (edu) => edu.institution?.trim() && edu.degree?.trim()
      )
    )
      completedSections++;

    // Experience: must have at least one entry with title and company
    if (
      resumeData.experience &&
      resumeData.experience.length > 0 &&
      resumeData.experience.some(
        (exp) => exp.title?.trim() && exp.company?.trim()
      )
    )
      completedSections++;

    // Skills: must have at least one skill with name
    if (
      resumeData.skills &&
      resumeData.skills.length > 0 &&
      resumeData.skills.some((skill) => skill.name?.trim())
    )
      completedSections++;

    // Certifications: optional - complete if has valid entries OR if empty (user chose not to add)
    if (
      resumeData.certifications &&
      resumeData.certifications.length > 0 &&
      resumeData.certifications.some((cert) => cert.name?.trim())
    ) {
      completedSections++;
    } else if (
      !resumeData.certifications ||
      resumeData.certifications.length === 0
    ) {
      // Empty certifications count as complete
      completedSections++;
    }

    // Projects: must have at least one project with name
    if (
      resumeData.projects &&
      resumeData.projects.length > 0 &&
      resumeData.projects.some((project) => project.name?.trim())
    )
      completedSections++;

    // Links: must have at least one link with name and url
    if (
      resumeData.links &&
      resumeData.links.length > 0 &&
      resumeData.links.some((link) => link.name?.trim() && link.url?.trim())
    )
      completedSections++;

    return completedSections / totalSections;
  };

  const progress = calculateProgress(resumeData);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Your Summary" }} />
      {/**show resume completion progress*/}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          Resume Completion: {Math.round(progress * 100)}%
        </Text>
        <ProgressBar
          progress={progress}
          color="#808080"
          style={styles.progressBar}
        />
      </View>
      <Text style={styles.title}>Tell us about yourself</Text>
      <CustomFormInput
        label="Summary"
        value={summary}
        onChangeText={setSummary}
        placeholder="A brief overview of your professional background..."
        multiline
        numberOfLines={5}
      />
      <View style={styles.buttonContainer}>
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  progressContainer: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  progressText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
    textAlign: "center",
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
    color: "#FFFFFF",
  },
  buttonContainer: {
    marginTop: 30,
    marginBottom: 20,
    alignItems: "center",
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
