import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
  Modal,
} from "react-native";
import { Text, Button, ProgressBar } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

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

export default function ResumePreviewScreen() {
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [showIncompleteModal, setShowIncompleteModal] = useState(false);
  const [incompleteSections, setIncompleteSections] = useState<string[]>([]);
  const router = useRouter();

  const formatDate = (dateString: string) => {
    if (!dateString || dateString === "") return "Present";
    try {
      // Handle different date formats
      let date;
      if (dateString.includes("T")) {
        // ISO format with time, extract date part
        date = new Date(dateString.split("T")[0]);
      } else {
        // Assume YYYY-MM-DD format
        date = new Date(dateString);
      }

      if (isNaN(date.getTime())) {
        return dateString; // Return original if invalid
      }

      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      });
    } catch {
      return dateString;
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

  //Return an array of strings describing missing or incomplete sections.
  //Display a Modal warning if the user tries to export an incomplete resume
  const getIncompleteSections = (resumeData: ResumeData | null) => {
    if (!resumeData) return [];
    const incompleteSections = [];

    if (!resumeData.summary || resumeData.summary.trim().length <= 10) {
      incompleteSections.push("Summary (needs more content)");
    }

    if (
      !resumeData.education ||
      resumeData.education.length === 0 ||
      !resumeData.education.some(
        (edu) => edu.institution?.trim() && edu.degree?.trim()
      )
    ) {
      incompleteSections.push(
        "Education (add at least one entry with degree and institution)"
      );
    }

    if (
      !resumeData.experience ||
      resumeData.experience.length === 0 ||
      !resumeData.experience.some(
        (exp) => exp.title?.trim() && exp.company?.trim()
      )
    ) {
      incompleteSections.push(
        "Experience (add at least one entry with job title and company)"
      );
    }

    if (
      !resumeData.skills ||
      resumeData.skills.length === 0 ||
      !resumeData.skills.some((skill) => skill.name?.trim())
    ) {
      incompleteSections.push("Skills (add at least one skill)");
    }

    // Certifications: optional - only flag as incomplete if they exist but are incomplete
    if (
      resumeData.certifications &&
      resumeData.certifications.length > 0 &&
      !resumeData.certifications.some((cert) => cert.name?.trim())
    ) {
      incompleteSections.push(
        "Certifications (complete the certification entries or delete them)"
      );
    }

    if (
      !resumeData.projects ||
      resumeData.projects.length === 0 ||
      !resumeData.projects.some((project) => project.name?.trim())
    ) {
      incompleteSections.push("Projects (add at least one project)");
    }

    if (
      !resumeData.links ||
      resumeData.links.length === 0 ||
      !resumeData.links.some((link) => link.name?.trim() && link.url?.trim())
    ) {
      incompleteSections.push("Links (add at least one link)");
    }

    return incompleteSections;
  };

  //Handles errors and sets defaults for missing fields to avoid crashes
  useEffect(() => {
    const fetchResume = async () => {
      try {
        const response = await fetch("http://10.0.2.2:5000/resume", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        if (response.ok) {
          // Ensure all properties have default values to prevent null reference errors
          const safeResumeData = {
            summary: data.summary || "",
            education: data.education || [],
            experience: data.experience || [],
            skills: data.skills || [],
            certifications: data.certifications || [],
            projects: data.projects || [],
            links: data.links || [],
          };
          setResume(safeResumeData);
        } else {
          Alert.alert("Error", data);
        }
      } catch (error) {
        console.error("Error fetching resume:", error);
        Alert.alert("Error", "Something went wrong while fetching resume.");
      }
    };
    fetchResume();
  }, []);

  const generateHtml = (resumeData: ResumeData) => {
    let htmlContent = `
      <h1>Resume</h1>
      <h2>Summary</h2>
      <p>${resumeData.summary || "N/A"}</p>
      
      <h2>Education</h2>
      <ul>
    `;
    resumeData.education.forEach((edu) => {
      htmlContent += `
        <li>
          <strong>${edu.degree}</strong> in ${edu.fieldOfStudy} from ${
        edu.institution
      } (${formatDate(edu.startDate)} - ${formatDate(edu.endDate)})
          <p>${edu.description}</p>
        </li>
      `;
    });
    htmlContent += `</ul>
      <h2>Experience</h2>
      <ul>
    `;
    resumeData.experience.forEach((exp) => {
      htmlContent += `
        <li>
          <strong>${exp.title}</strong> at ${exp.company}, ${
        exp.location
      } (${formatDate(exp.startDate)} - ${formatDate(exp.endDate)})
          <p>${exp.description}</p>
        </li>
      `;
    });
    htmlContent += `</ul>
      <h2>Skills</h2>
      <ul>
    `;
    resumeData.skills.forEach((skill) => {
      htmlContent += `<li>${skill.name} (${skill.level})</li>`;
    });
    htmlContent += `</ul>
      <h2>Certifications</h2>
      <ul>
    `;
    resumeData.certifications.forEach((cert) => {
      htmlContent += `<li>${cert.name} from ${cert.issuingBody} (${formatDate(
        cert.issueDate
      )})</li>`;
    });
    htmlContent += `</ul>
      <h2>Projects</h2>
      <ul>
    `;
    resumeData.projects.forEach((project) => {
      htmlContent += `
        <li>
          <strong>${project.name}</strong>: ${project.description} (<a href="${project.url}">${project.url}</a>)
        </li>
      `;
    });
    htmlContent += `</ul>
      <h2>Links</h2>
      <ul>
    `;
    resumeData.links.forEach((link) => {
      htmlContent += `<li><a href="${link.url}">${link.name}</a></li>`;
    });
    htmlContent += `</ul>
    `;
    return htmlContent;
  };

  //PDF Export
  //it belongs to your app's sandbox and is not publicly accessible.
  const createPdf = async () => {
    if (!resume) {
      Alert.alert("Error", "Resume data not loaded yet.");
      return;
    }

    // Check if resume is 100% complete
    const progress = calculateProgress(resume);
    if (progress < 1.0) {
      const incomplete = getIncompleteSections(resume);
      setIncompleteSections(incomplete);
      setShowIncompleteModal(true);
      return;
    }

    const html = generateHtml(resume);

    try {
      const { uri } = await Print.printToFileAsync({
        html: html,
        base64: false,
      });

      // Use native share so the user can save/download the PDF on any platform
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          UTI: "com.adobe.pdf",
          mimeType: "application/pdf",
        });
      } else {
        Alert.alert("PDF Created", `PDF saved to ${uri}`);
      }
    } catch (error) {
      console.error("Error creating PDF:", error);
      Alert.alert("Error", "Failed to create PDF.");
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Resume Preview" }} />
      <Text style={styles.title}>Your Resume Preview</Text>
      {resume && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Resume Completion: {Math.round(calculateProgress(resume) * 100)}%
          </Text>
          <ProgressBar
            progress={calculateProgress(resume)}
            color="#808080"
            style={styles.progressBar}
          />
        </View>
      )}
      <ScrollView
        style={styles.previewContainer}
        contentContainerStyle={styles.previewContent}
        showsVerticalScrollIndicator={true}
        bounces={true}
        alwaysBounceVertical={false}
      >
        {resume ? (
          <View style={styles.resumeContent}>
            {/**Clicking navigates back to the corresponding editing screen */}
            <TouchableOpacity
              onPress={() => router.push("/screens/SummaryScreen")}
            >
              <Text style={styles.sectionTitle}>Summary</Text>
            </TouchableOpacity>
            <View style={styles.item}>
              <Text style={styles.itemText}>
                {resume.summary || "No summary provided"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/screens/EducationScreen")}
            >
              <Text style={styles.sectionTitle}>Education</Text>
            </TouchableOpacity>
            {resume.education?.map((edu, index) => (
              <View key={index} style={styles.item}>
                <Text style={styles.itemTitle}>
                  {edu.degree} in {edu.fieldOfStudy}
                </Text>
                <Text style={styles.itemText}>
                  {edu.institution} ({formatDate(edu.startDate)} -{" "}
                  {formatDate(edu.endDate)})
                </Text>
                <Text style={styles.itemText}>{edu.description}</Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.push("/screens/ExperienceScreen")}
            >
              <Text style={styles.sectionTitle}>Experience</Text>
            </TouchableOpacity>
            {resume.experience?.map((exp, index) => (
              <View key={index} style={styles.item}>
                <Text style={styles.itemTitle}>
                  {exp.title} at {exp.company}
                </Text>
                <Text style={styles.itemText}>
                  {exp.location} ({formatDate(exp.startDate)} -{" "}
                  {formatDate(exp.endDate)})
                </Text>
                <Text style={styles.itemText}>{exp.description}</Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.push("/screens/SkillsCertificationsScreen")}
            >
              <Text style={styles.sectionTitle}>Skills</Text>
            </TouchableOpacity>
            {resume.skills?.map((skill, index) => (
              <View key={index} style={styles.item}>
                <Text style={styles.itemTitle}>
                  {skill.name} ({skill.level})
                </Text>
                {skill.description && (
                  <Text style={styles.itemText}>{skill.description}</Text>
                )}
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.push("/screens/SkillsCertificationsScreen")}
            >
              <Text style={styles.sectionTitle}>Certifications</Text>
            </TouchableOpacity>
            {resume.certifications?.map((cert, index) => (
              <View key={index} style={styles.item}>
                <Text style={styles.itemTitle}>{cert.name}</Text>
                <Text style={styles.itemText}>
                  from {cert.issuingBody} ({formatDate(cert.issueDate)})
                </Text>
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.push("/screens/ProjectsScreen")}
            >
              <Text style={styles.sectionTitle}>Projects</Text>
            </TouchableOpacity>
            {resume.projects?.map((project, index) => (
              <View key={index} style={styles.item}>
                <Text style={styles.itemTitle}>{project.name}</Text>
                <Text style={styles.itemText}>{project.description}</Text>
                {project.url && (
                  <Text style={styles.itemText}>URL: {project.url}</Text>
                )}
              </View>
            ))}

            <TouchableOpacity
              onPress={() => router.push("/screens/LinksScreen")}
            >
              <Text style={styles.sectionTitle}>Links</Text>
            </TouchableOpacity>
            {resume.links?.map((link, index) => (
              <View key={index} style={styles.item}>
                <Text style={styles.itemTitle}>{link.name}</Text>
                <Text style={styles.itemText}>{link.url}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.loadingText}>Loading resume data...</Text>
        )}
      </ScrollView>
      <View style={styles.navigationButtons}>
        <Button
          mode="contained"
          onPress={createPdf}
          labelStyle={styles.buttonText}
          style={{ flex: 1 }}
        >
          Export as PDF
        </Button>
        <Button
          mode="contained"
          onPress={() => router.back()}
          labelStyle={styles.buttonText}
          style={{ flex: 1 }}
        >
          Back
        </Button>
      </View>

      {/* Incomplete Resume Modal */}
      <Modal
        visible={showIncompleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowIncompleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Resume Incomplete</Text>
            <Text style={styles.modalText}>
              Your resume is {Math.round(calculateProgress(resume!) * 100)}%
              complete. Please complete the following sections before exporting:
            </Text>

            <ScrollView style={styles.incompleteList}>
              {incompleteSections.map((section, index) => (
                <Text key={index} style={styles.incompleteItem}>
                  • {section}
                </Text>
              ))}
            </ScrollView>

            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setShowIncompleteModal(false)}
                style={styles.modalButton}
              >
                Continue Editing
              </Button>
            </View>
          </View>
        </View>
      </Modal>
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
    marginBottom: 10,
    textAlign: "center",
    color: "#FFFFFF",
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
  previewContainer: {
    flex: 1,
    width: "100%",
    marginBottom: 15,
    backgroundColor: "#F5F5DC",
    borderRadius: 10,
  },
  previewContent: {
    padding: 12,
    paddingBottom: 20,
  },
  resumeContent: {
    minHeight: "100%", // Ensure content takes full height for proper scrolling
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 8,
    color: "#000000",
  },
  item: {
    marginBottom: 8,
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 8,
  },
  itemTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000000",
  },
  itemText: {
    fontSize: 16,
    color: "#000000",
    lineHeight: 22,
    flexWrap: "wrap",
  },
  loadingText: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 50,
    color: "#FFFFFF",
  },
  navigationButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
    paddingHorizontal: 20,
    width: "100%",
    gap: 10,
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
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#F5F5DC",
    borderRadius: 10,
    padding: 20,
    width: "90%",
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 15,
    textAlign: "center",
  },
  modalText: {
    fontSize: 16,
    color: "#000000",
    marginBottom: 15,
    lineHeight: 22,
  },
  incompleteList: {
    maxHeight: 200,
    marginBottom: 20,
  },
  incompleteItem: {
    fontSize: 14,
    color: "#000000",
    marginBottom: 8,
    lineHeight: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "center",
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 5,
  },
});
