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
    default: 'https://res.cloudinary.com/h8cj5ptm/image/upload/v1797868418/default_user_profile_image_no_bg.png'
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
