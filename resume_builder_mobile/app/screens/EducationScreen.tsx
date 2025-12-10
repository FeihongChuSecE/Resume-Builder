import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView, Alert, Platform } from "react-native";
import { Text, Button } from "react-native-paper";
import { Stack, useRouter } from "expo-router";
import CustomFormInput from "../../components/CustomForm";
import ProgressIndicator from "../../components/ProgressIndicator";
import DateTimePicker from "@react-native-community/datetimepicker";

//shape of a single education entry
interface Education {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  description: string;
}
//Keep all resume sections together
//Display progress using ProgressIndicator
//Ensure don’t overwrite other sections when updating only education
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

export default function EducationScreen() {
  const [education, setEducation] = useState<Education[]>([
    {
      institution: "",
      degree: "",
      fieldOfStudy: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  ]);
  //control visibility of date pickers
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const [currentDatePickerIndex, setCurrentDatePickerIndex] = useState(0);
  const [currentDatePickerField, setCurrentDatePickerField] = useState<
    "startDate" | "endDate"
  >("startDate");

  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const router = useRouter();

  const formatDate = (dateString: string) => {
    if (!dateString || dateString === "") return "";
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

  //Fetche existing resume data from the backend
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
          // Ensure all properties have default values, ensure all sections exist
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
          if (data.education && data.education.length > 0) {
            setEducation(data.education);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  //Add: append a new empty education object
  const handleAddEducation = () => {
    setEducation([
      ...education,
      {
        institution: "",
        degree: "",
        fieldOfStudy: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ]);
  };

  //Delete: remove an entry but ensures at least one entry remains
  const handleDeleteEducation = (index: number) => {
    if (education.length > 1) {
      const newEducation = education.filter((_, i) => i !== index);
      setEducation(newEducation);
    }
  };

  //Change: update a specific field in a specific education entry
  const handleEducationChange = (
    index: number,
    field: keyof Education,
    value: string
  ) => {
    const newEducation = [...education];
    newEducation[index][field] = value;
    setEducation(newEducation);
  };

  //open the start or end date picker for a specific entry
  const showDatePicker = (index: number, field: "startDate" | "endDate") => {
    setCurrentDatePickerIndex(index);
    setCurrentDatePickerField(field);
    if (field === "startDate") {
      setShowStartDatePicker(true);
    } else {
      setShowEndDatePicker(true);
    }
  };

  //update the correct field when a date is selected
  const onDateChange = (event: any, selectedDate: Date | undefined) => {
    if (Platform.OS === "android") {
      if (currentDatePickerField === "startDate") {
        setShowStartDatePicker(false);
      } else {
        setShowEndDatePicker(false);
      }
    }
    if (selectedDate) {
      handleEducationChange(
        currentDatePickerIndex,
        currentDatePickerField,
        selectedDate.toISOString().split("T")[0]
      );
    }
  };

  //send education array to the backend via POST method
  const handleNext = async () => {
    try {
      const response = await fetch("http://10.0.2.2:5000/resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ education }),
      });

      const data = await response.text();
      if (response.ok) {
        Alert.alert("Success", "Education saved!");
        router.push("/screens/ExperienceScreen");
      } else {
        Alert.alert("Error", data);
      }
    } catch (error) {
      console.error("Error saving education:", error);
      Alert.alert("Error", "Something went wrong while saving education.");
    }
  };

  //back Button to the previous screen
  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Your Education" }} />
      <ProgressIndicator resumeData={resumeData} />
      <Text style={styles.title}>Your Education</Text>
      {/**map over education array and render inputs for each entry */}
      <ScrollView style={styles.formContainer}>
        {education.map((edu, index) => (
          <View key={index} style={styles.educationItem}>
            {education.length > 1 && (
              <View style={styles.itemHeader}>
                <Button
                  mode="text"
                  onPress={() => handleDeleteEducation(index)}
                  style={styles.deleteButton}
                  labelStyle={styles.deleteButtonText}
                >
                  Delete
                </Button>
              </View>
            )}
            <CustomFormInput
              label="Institution"
              value={edu.institution}
              onChangeText={(text) =>
                handleEducationChange(index, "institution", text)
              }
              placeholder="University of Example"
            />
            <CustomFormInput
              label="Degree"
              value={edu.degree}
              onChangeText={(text) =>
                handleEducationChange(index, "degree", text)
              }
              placeholder="Bachelor of Science"
            />
            <CustomFormInput
              label="Field of Study"
              value={edu.fieldOfStudy}
              onChangeText={(text) =>
                handleEducationChange(index, "fieldOfStudy", text)
              }
              placeholder="Computer Science"
            />
            {/* DatePickers are now rendered conditionally based on `showStartDatePicker` and `showEndDatePicker` and `currentDatePickerIndex` */}
            <Button
              mode="outlined"
              onPress={() => showDatePicker(index, "startDate")}
              style={styles.dateButton}
            >
              {edu.startDate ? formatDate(edu.startDate) : "Select Start Date"}
            </Button>
            {showStartDatePicker &&
              currentDatePickerIndex === index &&
              currentDatePickerField === "startDate" && (
                <DateTimePicker
                  value={edu.startDate ? new Date(edu.startDate) : new Date()}
                  mode="date"
                  display="default"
                  onChange={onDateChange}
                />
              )}
            <Button
              mode="outlined"
              onPress={() => showDatePicker(index, "endDate")}
              style={styles.dateButton}
            >
              {edu.endDate ? formatDate(edu.endDate) : "Select End Date"}
            </Button>
            {showEndDatePicker &&
              currentDatePickerIndex === index &&
              currentDatePickerField === "endDate" && (
                <DateTimePicker
                  value={edu.endDate ? new Date(edu.endDate) : new Date()}
                  mode="date"
                  display="default"
                  onChange={onDateChange}
                />
              )}
            <CustomFormInput
              label="Description"
              value={edu.description}
              onChangeText={(text) =>
                handleEducationChange(index, "description", text)
              }
              placeholder="Relevant coursework, achievements..."
              multiline
              numberOfLines={3}
            />
          </View>
        ))}
        <Button
          mode="outlined"
          onPress={handleAddEducation}
          style={styles.addButton}
        >
          Add More Education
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
  educationItem: {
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
  dateButton: {
    marginBottom: 10,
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
