const crypto = require("crypto");
const Task = require("../models/task");
const formatMongoDate = require("../util/formatDate");
const calculateDateRage = require("../util/calculateDateRange");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const { Resend } = require("resend");
const { validationResult, body } = require("express-validator");
const user = require("../models/user");
const task = require("../models/task");
const path = require("path");
const cloudinary = require("../util/cloudinary");
const {getPasswordResetConfirmationEmail} = require("../emails/passwordResetConfirmationEmail");
const { welcomeEmail } = require("../emails/welcomeEmail");
const { passwordResetLink } = require("../emails/passwordResetLink");

const resend = new Resend(process.env.RESEND_KEY);

const TASKS_PER_PAGE = 2;

exports.postAddTask = async (req, res, next) => {
  const name = req.body.name;
  const dueDate = req.body.dueDate;
  const tags = req.body.tags;
  const priority = req.body.priority;
  const description = req.body.description;
  const category = req.body.category;

  const task = new Task({
    name: name,
    description: description,
    category: category,
    createdAt: Date.now(),
    completed: false,
    dueDate: dueDate,
    tags: tags,
    priority: priority,
    userId: req.user._id,
  });
  
  try {
    const result = await task.save();
    // TO DO: update tasks.items array for each user
    const user = await User.findById(req.user._id);
    if (!user) {
      throw new Error('No user found!');
    }
    user.tasks.push({taskId: result._id});

    await user.save();
    
    res.json(result);
  } catch (err) {
    if (!err.status) {
      err.message = "Creating task failed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.getTasks = async (req, res, next) => {
  const query =  req.query.searchWord;
  const category = req.query.category;
  // if there is no query, return all the tasks
  if (!query) {

    let filter = { userId: req.user._id, category: category };

    if (!category || category === "all") {
      filter = { userId: req.user._id };
    }

    try {
      const tasks = await Task.find(filter);
      res.json({ tasks });
    } catch (err) {
      if (!err.status) {
        err.message = "Fetching tasks failed!";
        err.status = 500;
      }
      next(err);
    }
  } else{
    // if there is a query, return just the tasks that fit that query
    const exactQueryRegex = new RegExp(`\\b${query}`, "i");
    const foundTasks = await Task.find({$or: [
      { name: exactQueryRegex, userId: req.user._id },
      { description: exactQueryRegex, userId: req.user._id }
    ]});

  return res.status(200).json({ tasks: foundTasks });
  }
};

exports.getEditTask = async (req, res, next) => {
  const taskId = req.params.taskId;

  try {
    const task = await Task.find({ _id: taskId });
    return res.json(task[0]);
  } catch (err) {
    if (!err.status) {
      err.message = "Fetching edit task failed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.postEditTask = async (req, res, next) => {
  const taskId = req.body.taskId;
  const updatedName = req.body.name;
  const updatedDescription = req.body.description;
  const updatedCategory = req.body.category;
  const updatedDueDate = req.body.dueDate;
  const updatedTags = req.body.tags;
  const updatedPriority = req.body.priority;


  try {
    const task = await Task.findById(taskId);
    if (task.userId.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You are not allowed to perform this action." });
    }
    task.name = updatedName;
    task.description = updatedDescription;
    task.category = updatedCategory;
    task.dueDate = updatedDueDate;
    task.tags = updatedTags;
    task.priority = updatedPriority;

    return task.save().then((result) => {
      console.log("UPDATED TASK!");
      res.status(201).json({ message: "Task updated successfully!" });
    });
  } catch (err) {
    if (!err.status) {
      err.message = "Update task failed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.postDeleteTask = async (req, res, next) => {
  const taskId = req.body.taskId;

  try {
    const result = await Task.findByIdAndDelete({ _id: taskId });

    if (!result) {
      return res
        .status(403)
        .json({ message: "You are not allowed to perform this action." });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      throw new Error('No user found!');
    }

    user.tasks = user.tasks.filter((task) => task.taskId.toString() !== result._id.toString());

    await user.save();

    return res.json(result);
  } catch (err) {
    if (!err.status) {
      err.message = "Failed to delete task!";
      err.status = 500;
    }
    next(err);
  }
};

exports.postMarkCompleted = async (req, res, next) => {
  const taskId = req.body.taskId;
  try {
    const task = await Task.findById(taskId);
    task.completed = !task.completed;

    task.completedAt = Date.now();

    await task.save();

    const tasks = await Task.find();

    return res.json(tasks);
  } catch (err) {
    if (!err.status) {
      err.message = "Failed to mark task completed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.getUrgentTasks = async (req, res, next) => {
  const range = calculateDateRage();
  
    try {
      const tasks = await Task.getTasksCurrentWeek(range.start, range.end);
      
      return res.status(200).json({tasks: tasks});

    } catch (err) {
      if (!err.status) {
        err.message = "Failed to get tasks labeled as urgent!";
        err.status = 500;
      }
      next(err);
    }
};

exports.getAuthStatus = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user?._id) || null;

    const preparedUser = {...currentUser.toObject(), cooldownRemainingSeconds: Math.ceil((new Date(user.cooldown) - Date.now()) / 1000)};

    if (req.session && req.session.isLoggedIn) {
      return res.json({ isAuthenticated: true, user: preparedUser });
    } else {
        return res.json({
        isAuthenticated: false,
        user: null,
      });
    }

  } catch (err) {
    if (!err.status) {
        err.message = "Creating task failed!";
        err.status = 500;
      }
      next(err);
  }
};

exports.postLogin = async (req, res, next) => {
  const email = req.body.email;
  const password = req.body.password;

  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({ errorsV: errors.mapped() });
  }

  try {
    const user = await User.findOne({ email: email });

    if (!user) {
      return res.status(400).json({ errors: "Incorrect email or password!" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ errors: "Incorrect email or password!" });
    }

    req.session.isLoggedIn = true;
    req.session.user = JSON.parse(JSON.stringify(user));

    return res.json({ isAuthenticated: true, user: req.session.user });
  } catch (err) {
    if (!err.status) {
      err.message = "Login failed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.postLogout = async (req, res, next) => {
  try {
    await req.session.destroy();
    res.clearCookie("connect.sid");
    return res.status(200).json({ message: "Logged out successfully!" });
  } catch (err) {
    if (!err.status) {
      err.message = "Log out failed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.postSignup = async (req, res, next) => {
  const email = req.body.email;
  const password = req.body.password;
  const name = req.body.name;

  const passwordConfirm = req.body.confirmPassword;
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.mapped() });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      email: email,
      name: name,
      password: hashedPassword,
      tasks: [],
    });

    await newUser.save();
    res.status(201).json({ message: "User created successfully!" });

    return resend.emails.send({
      to: email,
      from: "TOD Productivity App <contact@webvertize.ro>",
      subject: "Welcome to TOD Productivity App",
      html: welcomeEmail(newUser),
    });
  } catch (err) {
    if (!err.status) {
      err.message = "Signup failed!!";
      err.status = 500;
    }
    next(err);
  }
};

const emailValidation = body('email').isEmail().withMessage("Please enter a valid email!").custom((value) => {
  return User.findOne({email: value}).then((user) => {
    if (!user) {
      return Promise.reject("No account with this email found!");
    }
  })
})

exports.postReset = async (req, res, next) => {
  /**
   * we will only handle the case where the user is logged in first
   * then we will handle the case where the user is logged out
   * 
   */
  // generate password reset token
  const email = req.body?.email;
  let user;

  crypto.randomBytes(32, async (err, buffer) => {
    if (err) {
      console.log(err);
      return res.json({ error: "Unable to generate password reset token!" });
    }
    const token = buffer.toString("hex");
    try {
        if (email) {
          user = await User.findOne({ email: email });
        } else {
          user = await User.findOne({ email: req.user.email });
        }

      
      // set a cooldown
      if (!user.cooldown || user.cooldown <= Date.now()) {

        user.cooldown = Date.now() + 1 * 60 * 1000;

        user.resetToken = token;
        user.resetTokenExpiration = Date.now() + 3600000;

      await user.save();

      const now = new Date();
      const currentDate = now.toLocaleString("ro-RO", {
      dateStyle: "medium",
      timeStyle: "short"
    });

      const pwResetLink = process.env.NODE_ENV === 'development' ? `http://localhost:5173/reset/${token}` : `https://to-do-list-frontend-nu-two.vercel.app/reset/${token}`;

      await resend.emails.send({
        to: user.email,
        from: "TO DO LIST App <contact@webvertize.ro>",
        subject: "Password Reset Link | TOD Productivity Tool",
        html: passwordResetLink(user, pwResetLink, currentDate)
      });

      const remainingTime = Math.ceil((new Date(user.cooldown) - Date.now()) / 1000);

      return res.json({ message: "Reset password link sent!", remainingTime: remainingTime > 0 ? remainingTime : 0, cooldownUntil: user.cooldown });
      } else {
        return res.status(400).json({ message: "Please wait before resetting the password again!" });
      }
      

      } catch (err) {
      if (!err.status) {
        err.message = "Sending reset password link failed!";
        err.status = 500;
      }
      next(err);
    }
  });
};

exports.postNewPassword = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.mapped() });
  }

  // get the user id based on the token in the URL and send it in the FE
  const { token, password } = req.body;
  let resetUser;

  try {
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiration: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ error: "Invalid or expired token!" });
    }
    resetUser = user;

    const hashedPassword = await bcrypt.hash(password, 12);

    resetUser.password = hashedPassword;
    resetUser.resetToken = undefined;
    resetUser.resetTokenExpiration = undefined;

    
    await resetUser.save();
    // send a confirmation email

    const now = new Date();
    const passwordResetDate = now.toLocaleString("ro-RO", {
      dateStyle: "medium",
      timeStyle: "short"
    });

    await resend.emails.send({
      to: user.email,
      from: "TOD | Productivity App <contact@webvertize.ro>",
      subject: "You just reset your password! | TOD Productivity App",
      html: getPasswordResetConfirmationEmail(user, passwordResetDate),
    });
    
    res.status(200).json({ message: "Password updated successfully!" });

  } catch (err) {
    if (!err.status) {
      err.message = "Resetting password failed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.getResetValidate = async (req, res, next) => {
  const token = req.params.token;

  try {
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiration: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: "Link expired or invalid!" });
    }

    return res.json({ valid: true });
  } catch (err) {
    if (!err.status) {
      err.message = "Failed to validate token!";
      err.status = 500;
    }
    next(err);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    const preparedUser = {
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
      tasks: user.tasks,
      cooldownRemainingSeconds: Math.ceil((new Date(user.cooldown) - Date.now()) / 1000)
    };

    return res.json({ user: preparedUser });
    
  } catch (err) {
    if (!err.status) {
      err.message = "Fetching user failed!";
      err.status = 500;
    }
    next(err);
  }
};

function buildAssetPublicId(originalname) {
  const ext = path.extname(originalname);
  const baseName = path.basename(originalname, ext).toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "") || "image";

  const dateStamp = new Date().toISOString().slice(0, 10);
  return `${dateStamp}-${baseName}`;
}

function uploadBufferToCloudinary(buffer, originalname, folder = "uploads-TOD") {
  const publicId = buildAssetPublicId(originalname);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder, 
        public_id: publicId, 
        resource_type: "image", 
        unique_filename: false, 
        overwrite: false
      }, 
      (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  })
}

exports.updateUser = async (req, res, next) => {
  const updatedName = req.body.name;
  const updatedEmail = req.body.email;

  try {
    const user = await User.findById(req.user._id);
    console.log("found user: ", user);
    
    user.name = updatedName !== user.name ? updatedName : user.name;
    user.email = updatedEmail !== user.email ? updatedEmail : user.email;

    if (req.file) {
      const uploadResult = await uploadBufferToCloudinary(req.file.buffer, req.file.originalname, "uploads-TOD");
      user.profilePic = uploadResult ? uploadResult.secure_url : user.profilePic;
    }

    const result = await user.save();

    const updatedUser = {
      name: result.name,
      email: result.email,
      profilePic: result.profilePic
    };

    return res.status(200).json({ message: "User updated!", user: updatedUser });

  } catch (err) {
    if (!err.status) {
        err.message = "Updating user failed!";
        err.status = 500;
      }
      next(err);
  }
}

exports.getPeriod = async (req, res, next) => {
  // get the oldest task date
  // we want to get the entire time period the app was used (whether that period has completed tasks or not)
  const userId = req.user._id;
  console.log("userId: ", userId);
  try {
    const tasks = await task.find({ userId }).sort({createdAt: 1});
    console.log("tasks: ", tasks);

    const oldestDate = tasks[0].createdAt;
    console.log("tasks[0]: ", tasks[0]);
    console.log("oldestDate: ", oldestDate);

    return res.status(200).json({ oldestDate: oldestDate });
    
  } catch (err) {
      if (!err.status) {
        err.message = "Getting time period failed!";
        err.status = 500;
      }
      next(err);
  }
}

exports.getCompletedTasksPerMonth = async (req, res, next) => {
  // we want to return the completed tasks in that month
  // and we want to return an object with the date (because it's useful in the FE) which looks like this:
  // date: { year: 2026, month: 10 }
  const userId = req.user._id;
  const year = Number(req.body.year);
  const month = Number(req.body.month);
  const start = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month + 1, 1, 0, 0, 0, 0));
  console.log("month in getCompletedTasksPerMonth: ", month, typeof month);

  try {
    
  const tasks = await Task.find({ 
    userId: userId, 
    completed: true, 
    completedAt: {
      $gte: start,
      $lt: end
  }});

    return res.status(200).json({ completedTasks: tasks, date: { year: year, month: month } });

  } catch (err) {
    if (!err.status) {
        err.message = "Fetching completed tasks in period failed!";
        err.status = 500;
      }
      next(err);
  }
}

exports.checkRemainingTime = async (req, res, next) => {
  const user = req.user;

  if (user.cooldown) {
    let remainingTime = Math.ceil((new Date(user.cooldown) - Date.now()) / 1000);
    if (remainingTime < 0) {
      remainingTime = 0;
    }

    if (remainingTime <= 0) {
      user.cooldown = undefined;
      await user.save();

      return res.status(200).json({message: 'Cooldown removed successfully!'});
    }

    return res.status(200).json({message: 'Cooldown counting!', remainingTime: remainingTime });
  }

}

exports.testController = (req, res, next) => {
  console.log("test github");
}
