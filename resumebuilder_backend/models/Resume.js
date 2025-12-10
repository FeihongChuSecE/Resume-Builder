const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ResumeSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  summary: {
    type: String
  },
  education: [
    {
      institution: String,
      degree: String,
      fieldOfStudy: String,
      startDate: String,
      endDate: String,
      description: String,
    }
  ],
  experience: [
    {
      title: String,
      company: String,
      location: String,
      startDate: String,
      endDate: String,
      description: String,
    }
  ],
  skills: [
    {
      name: String,
      level: String,
    }
  ],
  certifications: [
    {
      name: String,
      issuingBody: String,
      issueDate: String,
    }
  ],
  projects: [
    {
      name: String,
      description: String,
      url: String,
    }
  ],
  links: [
    {
      name: String,
      url: String,
    }
  ],
});

module.exports = mongoose.model('Resume', ResumeSchema);
