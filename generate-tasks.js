const mongoose = require('mongoose');
const Task = require('./models/task');


const MONGODB_URI = "mongodb+srv://daniel:HelloWorldMongo!23@formsubmissions.yootw2z.mongodb.net/tasks";

mongoose.connect(MONGODB_URI)

// we want to insert tasks for the currently logged in user
// we want to get a csrf token
// then we want to use that csrf token to make a request to /status in order to get the user
// if we do it like above, we need to log in with a user from this script. We can do that, but it's not necessary. So instead, we will create a test user and we will insert tasks in the db associated with this test user. That user will be: user@test.com + test1234 and the userId for it will be: 6b19845ef8f3585200e4b015.

// we want to  insert tasks in bulk (check to see how to  insert many records at once with mongoose)

const newDate = new Date();

const tasks = [
  {
    name: "Finalize Website Homepage *",
    description: "Complete work category homepage improvements.",
    category: "work",
    dueDate: {dueDay: [newDate.getMonth(), newDate.getDate(), newDate.getFullYear()].join("-"),
    dueHour: newDate.getHours()},
    tags: ["development", "website", "client"],
    priority: "high",
    userId: new mongoose.Types.ObjectId('6b19845ef8f3585200e4b015')
  },
  {
    name: "Organize Digital Photos *",
    description: "Organize personal category photos and albums.",
    category: "personal",
    dueDate: {dueDay: [newDate.getMonth(), newDate.getDate(), newDate.getFullYear()].join("-"),
    dueHour: newDate.getHours()},
    tags: ["organization", "photos", "digital"],
    priority: "low",
    userId: new mongoose.Types.ObjectId('6b19845ef8f3585200e4b015')
  },
  {
    name: "Buy New Office Chair *",
    description: "Research shopping category office chair options.",
    category: "shopping",
    dueDate: {dueDay: [newDate.getMonth(), newDate.getDate(), newDate.getFullYear()].join("-"),
    dueHour: newDate.getHours()},
    tags: ["office", "furniture", "research"],
    priority: "medium",
    userId: new mongoose.Types.ObjectId('6b19845ef8f3585200e4b015')
  },
  {
    name: "Schedule Annual Checkup *",
    description: "Arrange health category annual medical checkup.",
    category: "health",
    dueDate: {dueDay: [newDate.getMonth(), newDate.getDate(), newDate.getFullYear()].join("-"),
    dueHour: newDate.getHours()},
    tags: ["appointment", "wellness", "checkup"],
    priority: "high",
    userId: new mongoose.Types.ObjectId('6b19845ef8f3585200e4b015')
  },
  {
    name: "Review Monthly Expenses *",
    description: "Analyze finance category monthly spending.",
    category: "finance",
    dueDate: {dueDay: [newDate.getMonth(), newDate.getDate(), newDate.getFullYear()].join("-"),
    dueHour: newDate.getHours()},
    tags: ["budget", "expenses", "planning"],
    priority: "medium",
    userId: new mongoose.Types.ObjectId('6b19845ef8f3585200e4b015')
  }
];

const insertTasks = async () => {
    try {
        await Task.insertMany(tasks);
        console.log("Tasks inserted successfully for user@test.com!");
        process.exit(0);
    } catch (err) {
        console.log(err);
        process.exit(1);
    }
};

insertTasks();

