// Run with:  npm run seed
// WARNING: wipes users, courses and enrollments, then inserts demo data.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Course.deleteMany(), Enrollment.deleteMany()]);

  const password = 'Password1';
  const admin = await User.create({ name: 'Admin User', email: 'admin@learnhub.com', password, role: 'admin' });
  const instructor = await User.create({ name: 'Sara Khan', email: 'instructor@learnhub.com', password, role: 'instructor' });
  const student = await User.create({ name: 'Ali Raza', email: 'student@learnhub.com', password, role: 'student' });

  const lesson = (title, content) => ({ title, content, videoUrl: '' });
  const courses = await Course.insertMany([
    {
      title: 'React for Beginners', category: 'Web Development', price: 20, instructor: instructor._id,
      description: 'Learn components, props, state and hooks by building small projects.',
      lessons: [
        lesson('What is React?', 'React is a JavaScript library for building user interfaces out of components.'),
        lesson('Props and State', 'Props flow down from parent to child. State is data a component owns and can change.'),
        lesson('Hooks: useEffect', 'useEffect lets a component run code after it renders, e.g. fetching data.'),
        lesson('Routing with React Router', 'React Router maps URLs to components without reloading the page.'),
      ],
    },
    {
      title: 'Node.js & Express Basics', category: 'Web Development', price: 25, instructor: instructor._id,
      description: 'Build REST APIs with Express and connect them to a database.',
      lessons: [
        lesson('Your first server', 'Create an Express app, add a route and listen on a port.'),
        lesson('Middleware', 'Middleware are functions that run between the request and the final handler.'),
        lesson('Connecting MongoDB', 'Use Mongoose to define schemas and talk to MongoDB.'),
      ],
    },
    {
      title: 'MongoDB Essentials', category: 'Databases', price: 15, instructor: instructor._id,
      description: 'Collections, documents, queries and Mongoose schemas explained simply.',
      lessons: [lesson('Documents and collections', 'MongoDB stores JSON-like documents grouped in collections.')],
    },
    {
      title: 'Intro to Python', category: 'Programming', price: 0, instructor: instructor._id,
      description: 'Start programming with Python: variables, loops, functions and files.',
      lessons: [],
    },
    {
      title: 'UI Design Fundamentals', category: 'Design', price: 10, instructor: instructor._id,
      description: 'Colour, typography and layout basics for clean interfaces.',
      lessons: [],
    },
  ]);

  // demo student is already enrolled in two courses with some progress
  const [react, node] = courses;
  await Enrollment.create({
    student: student._id, course: react._id,
    completedLessons: [react.lessons[0]._id, react.lessons[1]._id], progress: 50,
  });
  await Enrollment.create({ student: student._id, course: node._id, completedLessons: [], progress: 0 });

  console.log('Seeded! Demo logins (password: Password1)');
  console.log(`  admin       ${admin.email}`);
  console.log(`  instructor  ${instructor.email}`);
  console.log(`  student     ${student.email}`);
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
