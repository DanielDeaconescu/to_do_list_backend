const crypto = require("crypto");

const Task = require("../models/task");
const formatMongoDate = require("../util/formatDate");
const calculateDateRage = require("../util/calculateDateRange");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const { Resend } = require("resend");
const { validationResult } = require("express-validator");
const user = require("../models/user");
const task = require("../models/task");

const cloudinary = require("../util/cloudinary");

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
      { name: exactQueryRegex },
      { description: exactQueryRegex }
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
  console.log(range);
    try {
      const tasks = await Task.getTasksCurrentWeek(range.start, range.end);
      console.log("tasks in getUrgentTasks: ", tasks);  
      return res.status(200).json({tasks: tasks});

    } catch (error) {
      console.log(error);
    }
};

// get all high priority incomplete tasks

// exports.getHighIncomplete = (req, res, next) => {
//   Task.getHighIncomplete()
//     .then((tasks) => {
//       res.render("tasks", {
//         tasks: tasks,
//         formatMongoDate,
//       });
//     })
//     .catch((err) => console.log(err));
// };

// get all the tasks which contain a certain tag

// exports.searchByTag = (req, res, next) => {
//   const tag = req.body.tagSearch;
//   Task.searchByTag(tag)
//     .then((tasks) => {
//       res.render("tasks", {
//         tasks: tasks,
//         formatMongoDate,
//       });
//     })
//     .catch((err) => console.log(err));
// };

exports.getAuthStatus = async (req, res, next) => {
  try {
    const currentUser = await User.findOne(req.user?._id) || null;

    if (req.session && req.session.isLoggedIn) {
      return res.json({ isAuthenticated: true, user: currentUser });
    } else {
        return res.json({
        isAuthenticated: false,
        user: null,
      });
    }

  } catch (error) {
    console.log(error);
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
  const profilePic = req.body.profilePic;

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
      profilePic: profilePic,
      password: hashedPassword,
      tasks: [],
    });

    await newUser.save();
    res.status(201).json({ message: "User created successfully!" });

    return resend.emails.send({
      to: email,
      from: "TO DO LIST App <contact@webvertize.ro>",
      subject: "Welcome to our TO DO LIST App",
      html: "<h1>Welcome to the TO DO LIST App!</h1>",
    });
  } catch (err) {
    if (!err.status) {
      err.message = "Signup failed!!";
      err.status = 500;
    }
    next(err);
  }
};

exports.postReset = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.mapped() });
  }

  crypto.randomBytes(32, async (err, buffer) => {
    if (err) {
      console.log(err);
      return res.json({ error: "Unable to generate password reset token!" });
    }
    const token = buffer.toString("hex");

    try {
      const user = await User.findOne({ email: req.body.email });

      if (!user) {
        return res
          .status(400)
          .json({ error: "No account with this email found." });
      }

      user.resetToken = token;
      user.resetTokenExpiration = Date.now() + 3600000;

      await user.save();

      await resend.emails.send({
        to: req.body.email,
        from: "TO DO LIST App <contact@webvertize.ro>",
        subject: "Password Reset Link",
        html: `
            <p>You requested a password reset</p>
            <p>Click this <a href=${process.env.NODE_ENV == "development" ? `http://localhost:5173/reset/${token}` : `https://to-do-list-frontend-nu-two.vercel.app/reset/${token}`}>link</a> to set a new password</p>
          `,
      });

      return res.json({ message: "Reset password link sent!" });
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

    res.json({ message: "Password updated successfully!" });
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
    return res.json({
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
      tasks: user.tasks
    });
    
  } catch (err) {
    if (!err.status) {
      err.message = "Fetching user failed!";
      err.status = 500;
    }
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  let updatedProfilePic;

  const updatedName = req.body.name;
  const updatedEmail = req.body.email;

  console.log("req.file.path: ", req.file.path);

  try {
    const user = await User.findById(req.user._id);
    
    user.name = updatedName;
    user.email = updatedEmail;

    const options = {
      use_filename: true,
      unique_filename: false,
      overwrite: true
    };

    const uploadedCloudinary = await cloudinary.uploader.upload(req.file.path, options);
    
    user.profilePic = uploadedCloudinary.url;

    const result = await user.save();

    const updatedUser = {
      name: result.name,
      email: result.email,
      profilePic: uploadedCloudinary.url
    };

    return res.status(200).json({message: "User updated!", user: updatedUser});

  } catch (err) {
    console.log(err);
  }

  console.log(updatedProfilePic, updatedName, updatedEmail);
}

exports.getPeriod = async (req, res, next) => {
  // get the oldest task date
  const userId = req.user._id;
  try {
    const tasks = await task.find({ userId }).sort({createdAt: 1});

    const oldestDate = tasks[0].createdAt;

    return res.status(200).json({ oldestDate: oldestDate });
    
  } catch (err) {
      console.log(err);
  }
}

exports.getCompleted = async (req, res, next) => {
  const userId = req.user._id;
  try {
    const tasks = await task.find({ userId }).sort({ createdAt: 1 });

    const oldestDate = tasks[0].createdAt;

    const completedTasks = await task.find({ userId, completed: true, completedAt: { $gt: oldestDate } });

    return res.status(200).json({ tasks: completedTasks });

  } catch (err) {
    console.log(err);
  }
}


exports.postGetTasks = async (req, res, next) => {
  const query = req.body.search;
  if (!query) {
    return res.status(400).json({ error: 'No results!', tasks: [] });
  }
  const exactQueryRegex = new RegExp(`\\b${query}`, "i");
  // search in the name and in the description
  // { title: { $regex: /\burgen\b/i } }
  const foundTasks = await Task.find({$or: [
    { name: exactQueryRegex },
    { description: exactQueryRegex }
  ]});

  return res.status(200).json({ tasks: foundTasks });
}