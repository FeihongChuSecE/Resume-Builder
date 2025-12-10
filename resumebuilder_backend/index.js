"use strict";

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const passport = require("passport");
const session = require("express-session");

require("./config/passport")(passport);

const port = process.env.PORT || 5000;

const dbURI =
  "mongodb+srv://feihong:feihong@ite5315-feihong.eenuecg.mongodb.net/?appName=ITE5315-Feihong";
mongoose
  .connect(dbURI)
  .then(() => console.log("MongoDB Atlas connected"))
  .catch((err) => console.error("MongoDB Atlas connection error:", err));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Express Session
app.use(
  session({
    secret: "secret",
    resave: true,
    saveUninitialized: true,
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use("/auth", require("./routes/auth"));
app.use("/resume", require("./routes/resume"));

// Root Route
app.get("/", (req, res) => {
  res.send("Resume Builder Backend Running!");
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
