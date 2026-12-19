const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  profilePic: {
    type: String,
    default: '/images/default_user_pic.jpeg'
  },
  cooldown: Date,
  resetToken: String,
  resetTokenExpiration: Date,
  tasks:  [
      {
        taskId: {
          type: Schema.Types.ObjectId,
          ref: "Task",
          required: true,
        },
      },
    ],
});

module.exports = mongoose.model("User", userSchema);
