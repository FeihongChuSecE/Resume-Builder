import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ProgressBar } from 'react-native-paper';

interface ResumeData {
  summary: string;
  education: Array<{ institution: string; degree: string; fieldOfStudy: string; startDate: string; endDate: string; description: string; }>;
  experience: Array<{ title: string; company: string; location: string; startDate: string; endDate: string; description: string; }>;
  skills: Array<{ name: string; level: string; description?: string; }>;
  certifications: Array<{ name: string; issuingBody: string; issueDate: string; }>;
  projects: Array<{ name: string; description: string; url: string; }>;
  links: Array<{ name: string; url: string; }>;
}

interface ProgressIndicatorProps {
  resumeData: ResumeData | null;
}

export default function ProgressIndicator({ resumeData }: ProgressIndicatorProps) {
  const calculateProgress = (resumeData: ResumeData) => {
    let completedSections = 0;
    let totalSections = 7; // summary, education, experience, skills, certifications, projects, links

    // Summary: must have meaningful content
    if (resumeData.summary && resumeData.summary.trim().length > 10) completedSections++;

    // Education: must have at least one entry with degree and institution
    if (resumeData.education && resumeData.education.length > 0 &&
        resumeData.education.some(edu => edu.institution?.trim() && edu.degree?.trim())) completedSections++;

    // Experience: must have at least one entry with title and company
    if (resumeData.experience && resumeData.experience.length > 0 &&
        resumeData.experience.some(exp => exp.title?.trim() && exp.company?.trim())) completedSections++;

    // Skills: must have at least one skill with name
    if (resumeData.skills && resumeData.skills.length > 0 &&
        resumeData.skills.some(skill => skill.name?.trim())) completedSections++;

    // Certifications: optional - complete if has entries OR if user explicitly chose not to have any
    if (resumeData.certifications && resumeData.certifications.length > 0 &&
        resumeData.certifications.some(cert => cert.name?.trim())) {
      completedSections++;
    } else if (!resumeData.certifications || resumeData.certifications.length === 0) {
      // Allow empty certifications to count as complete
      completedSections++;
    }

    // Projects: must have at least one project with name
    if (resumeData.projects && resumeData.projects.length > 0 &&
        resumeData.projects.some(project => project.name?.trim())) completedSections++;

    // Links: optional - complete if has entries OR if user chose not to have any
    if (resumeData.links && resumeData.links.length > 0 &&
        resumeData.links.some(link => link.name?.trim() && link.url?.trim())) {
      completedSections++;
    } else if (!resumeData.links || resumeData.links.length === 0) {
      // Allow empty links to count as complete
      completedSections++;
    }

    return completedSections / totalSections;
  };

  const progress = resumeData ? calculateProgress(resumeData) : 0;
  const progressPercentage = Math.round(progress * 100);

  return (
    <View style={styles.container}>
      <Text style={styles.progressText}>
        Resume Progress: {progressPercentage}%
      </Text>
      <ProgressBar progress={progress} color="#e5c185" style={styles.progressBar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  progressText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#e5c185',
    marginBottom: 5,
    textAlign: 'center',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
});
