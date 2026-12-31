const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Course = require('../models/Course');

const sampleCourses = [
  {
    title: 'Full-Stack MERN Bootcamp',
    category: 'Web Development',
    level: 'Beginner',
    description:
      'Build production-ready web applications using MongoDB, Express, React, and Node.js. Learn REST APIs, JWT authentication, role-based access control, and cloud deployment on Render and Vercel.',
    price: 0,
    duration: '8 Weeks',
    thumbnail:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    lessons: [
      {
        title: 'MERN Architecture Overview',
        duration: '12 min',
        order: 1,
        content:
          'Understand how React communicates with Express REST APIs over HTTP/JSON and how Mongoose maps JavaScript objects to MongoDB documents.',
      },
      {
        title: 'Building Secure REST APIs with Express',
        duration: '20 min',
        order: 2,
        content:
          'Learn how to structure routes, controllers, input validators, bcrypt password hashing, JWT middleware, and centralized error handling.',
      },
      {
        title: 'Connecting React with Axios & Deploying',
        duration: '18 min',
        order: 3,
        content:
          'Configure Axios interceptors for JWT headers, handle CORS cleanly, and deploy the backend to Render and the frontend to Vercel.',
      },
    ],
  },
  {
    title: 'Data Structures & Algorithms in JavaScript',
    category: 'DSA',
    level: 'Intermediate',
    description:
      'Master arrays, linked lists, trees, graphs, recursion, and dynamic programming with clear visual explanations and interview-focused problem solving.',
    price: 0,
    duration: '10 Weeks',
    thumbnail:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    lessons: [
      {
        title: 'Time & Space Complexity Basics',
        duration: '15 min',
        order: 1,
        content:
          'Learn Big-O notation (O(1), O(log n), O(n), O(n log n), O(n^2)) and how to analyze loops, recursion, and extra memory usage.',
      },
      {
        title: 'Arrays, Strings & Sliding Window',
        duration: '22 min',
        order: 2,
        content:
          'Solve classic subarray, two-pointer, and hash-map frequency problems cleanly using modern JavaScript.',
      },
    ],
  },
  {
    title: 'React & Tailwind CSS UI Mastery',
    category: 'UI/UX',
    level: 'Beginner',
    description:
      'Design responsive, modern, accessible interfaces with React hooks, React Router, Context API, and Tailwind CSS utility workflows.',
    price: 0,
    duration: '5 Weeks',
    thumbnail:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    lessons: [
      {
        title: 'Component Design & Props',
        duration: '14 min',
        order: 1,
        content:
          'Break screens into small reusable React components with clear props, accessible labels, and clean layout composition.',
      },
      {
        title: 'Responsive Grids & Accessibility',
        duration: '16 min',
        order: 2,
        content:
          'Build mobile-first layouts across 360px, 768px, and 1280px using Tailwind CSS along with keyboard focus styles and ARIA attributes.',
      },
    ],
  },
  {
    title: 'Node.js & Express API Architecture',
    category: 'Web Development',
    level: 'Intermediate',
    description:
      'Go beyond basics with layered architecture, input validation, centralized error handling, bcrypt hashing, and secure JWT authorization.',
    price: 0,
    duration: '6 Weeks',
    thumbnail:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    lessons: [
      {
        title: 'Middleware & Async Error Handling',
        duration: '15 min',
        order: 1,
        content:
          'Explore how Express middleware chains execute and how asyncHandler keeps controllers clean and bug-free.',
      },
      {
        title: 'JWT Auth & Role-Based Guards',
        duration: '19 min',
        order: 2,
        content:
          'Sign, verify, and authorize JWT tokens safely for student and admin endpoints.',
      },
    ],
  },
  {
    title: 'MongoDB & Mongoose Deep Dive',
    category: 'Database',
    level: 'Intermediate',
    description:
      'Understand schema design, references vs embedding, compound indexes, population, aggregation pipelines, and MongoDB Atlas performance best practices.',
    price: 0,
    duration: '4 Weeks',
    thumbnail:
      'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80',
    lessons: [
      {
        title: 'Embedding vs Referencing Documents',
        duration: '13 min',
        order: 1,
        content:
          'Decide when to embed subdocuments (like lessons inside a course) vs reference separate collections (like enrollments).',
      },
      {
        title: 'Unique Compound Indexes',
        duration: '11 min',
        order: 2,
        content:
          'Prevent race-condition duplicates atomically in MongoDB and map error code 11000 to HTTP 409 Conflict.',
      },
    ],
  },
  {
    title: 'Git, GitHub & Cloud Deployment',
    category: 'Cloud & DevOps',
    level: 'Beginner',
    description:
      'Learn branching, pull requests, environment security, and deploying full-stack JavaScript apps smoothly using Vercel, Render, and MongoDB Atlas.',
    price: 0,
    duration: '3 Weeks',
    thumbnail:
      'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=800&q=80',
    lessons: [
      {
        title: 'Environment Variables & .gitignore Safety',
        duration: '10 min',
        order: 1,
        content:
          'Keep database URIs and JWT secrets out of Git history using .env files, .gitignore, and .env.example templates.',
      },
      {
        title: 'Deploying to Render & Vercel',
        duration: '17 min',
        order: 2,
        content:
          'Configure production CORS, SPA rewrites via vercel.json, and health checks via render.yaml.',
      },
    ],
  },
];

const seedDatabase = async () => {
  const adminName = process.env.ADMIN_NAME || 'LearnSmart Admin';
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (!adminEmail || !adminPassword) {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env');
    process.exit(1);
  }

  if (adminPassword.length < 6) {
    console.error('Error: ADMIN_PASSWORD must be at least 6 characters long.');
    process.exit(1);
  }

  try {
    await connectDB();

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log(`Existing user ${adminEmail} promoted to admin.`);
      } else {
        console.log(`Admin already exists: ${adminEmail}`);
      }
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Admin account created successfully: ${adminEmail}`);
    }

    const courseCount = await Course.countDocuments();
    if (courseCount === 0) {
      await Course.insertMany(sampleCourses);
      console.log(`Seeded ${sampleCourses.length} sample courses.`);
    } else {
      console.log(`Courses already exist (${courseCount} found). Skipping sample courses.`);
    }
  } catch (error) {
    console.error('Seed script failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
};

seedDatabase();
