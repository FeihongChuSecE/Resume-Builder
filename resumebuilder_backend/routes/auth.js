const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const passport = require('passport');

const User = require('../models/User');
const Resume = require('../models/Resume');

// Signup Handle
router.post('/signup', (req, res) => {
  console.log('Signup attempt:', req.body);
  const { username, password } = req.body;

  User.findOne({ username: username }).then(user => {
    if (user) {
      console.log('Signup failed: Username already registered', username);
      res.status(400).send('Username already registered');
    } else {
      const newUser = new User({
        username,
        password
      });

      bcrypt.genSalt(10, (err, salt) => {
        bcrypt.hash(newUser.password, salt, (err, hash) => {
          if (err) throw err;
          newUser.password = hash;
          newUser
            .save()
            .then(user => {
              const newResume = new Resume({
                user: user._id
              });
              newResume.save().then(() => {
                res.status(201).send('User registered and resume created');
              });
            })
            .catch(err => console.log(err));
        });
      });
    }
  });
});

// Login Handle
router.post('/login', (req, res, next) => {
  console.log('Login attempt:', req.body);
  passport.authenticate('local', (err, user, info) => {
    if (err) {
      console.error('Passport authentication error:', err);
      return next(err);
    }
    if (!user) {
      console.log('Login failed:', info.message);
      return res.status(400).send(info.message);
    }
    req.logIn(user, function(err) {
      if (err) {
        console.error('Login error (req.logIn):', err);
        return next(err);
      }
      console.log('User logged in:', user.username);
      return res.status(200).send('Logged in successfully');
    });
  })(req, res, next);
});

// Logout Handle
router.get('/logout', (req, res, next) => {
  req.logout(function(err) {
    if (err) { return next(err); }
    res.status(200).send('Logged out');
  });
});

module.exports = router;
