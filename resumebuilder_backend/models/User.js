const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  resume: {
    type: Schema.Types.ObjectId,
    ref: 'Resume'
  }
});

module.exports = mongoose.model('User', UserSchema);
