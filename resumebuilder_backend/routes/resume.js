const express = require('express');
const router = express.Router();
const Resume = require('../models/Resume');

// Middleware to ensure user is authenticated
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).send('Please log in to view this resource');
}

// Save Resume Data
router.post('/', ensureAuthenticated, (req, res) => {
  const { summary, education, experience, skills, certifications, projects, links } = req.body;

  console.log(experience);

  Resume.findOneAndUpdate(
    { user: req.user.id },
    { summary, education, experience, skills, certifications, projects, links },
    { new: true, upsert: true }
  )
    .then(resume => res.status(200).json(resume))
    .catch(err => res.status(500).send(err.message));
});

// Fetch Resume Data
router.get('/', ensureAuthenticated, (req, res) => {
  Resume.findOne({ user: req.user.id })
    .then(resume => {
      if (!resume) {
        return res.status(404).send('Resume not found');
      }
      res.status(200).json(resume);
    })
    .catch(err => res.status(500).send(err.message));
});

module.exports = router;
