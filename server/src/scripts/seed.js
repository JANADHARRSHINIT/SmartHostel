const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');
const Room = require('../models/Room');
const Complaint = require('../models/Complaint');
const MessFeedback = require('../models/MessFeedback');
const Visitor = require('../models/Visitor');

dotenv.config({ path: 'd:/ProjectD/Smarthostel/server/.env' });

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smarthostel');
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Room.deleteMany({});
    await Complaint.deleteMany({});
    await MessFeedback.deleteMany({});
    await Visitor.deleteMany({});
    console.log('Database cleared.');

    // 1. Create Users
    const salt = await bcrypt.genSalt(10);
    const hashedAdminPassword = await bcrypt.hash('AdminPass123!', salt);
    const hashedStudentPassword = await bcrypt.hash('StudentPass123!', salt);

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@smarthostel.com',
      phone: '9876543210',
      password: hashedAdminPassword,
      role: 'admin'
    });

    const student1 = await User.create({
      name: 'Janardhan Kumar',
      email: 'student1@smarthostel.com',
      phone: '8765432109',
      password: hashedStudentPassword,
      role: 'student',
      studentId: 'STU001',
      gender: 'Male',
      department: 'Computer Science',
      year: '3rd Year',
      hostelName: 'Boys Hostel Block A'
    });

    const student2 = await User.create({
      name: 'Priyah Sharma',
      email: 'student2@smarthostel.com',
      phone: '7654321098',
      password: hashedStudentPassword,
      role: 'student',
      studentId: 'STU002',
      gender: 'Female',
      department: 'Information Technology',
      year: '2nd Year',
      hostelName: 'Girls Hostel Block B'
    });

    console.log('Users seeded.');

    // 2. Create Rooms
    const rooms = await Room.create([
      {
        roomNumber: 'A-101',
        block: 'A',
        floor: 1,
        roomType: 'Triple',
        capacity: 3,
        occupied: 2,
        status: 'Partially Occupied'
      },
      {
        roomNumber: 'A-102',
        block: 'A',
        floor: 1,
        roomType: 'Double',
        capacity: 2,
        occupied: 2,
        status: 'Full'
      },
      {
        roomNumber: 'B-201',
        block: 'B',
        floor: 2,
        roomType: 'Single',
        capacity: 1,
        occupied: 0,
        status: 'Available'
      },
      {
        roomNumber: 'B-202',
        block: 'B',
        floor: 2,
        roomType: 'Double',
        capacity: 2,
        occupied: 1,
        status: 'Partially Occupied'
      },
      {
        roomNumber: 'C-301',
        block: 'C',
        floor: 3,
        roomType: 'Single',
        capacity: 1,
        occupied: 0,
        status: 'Under Maintenance'
      },
      {
        roomNumber: 'C-302',
        block: 'C',
        floor: 3,
        roomType: 'Double',
        capacity: 2,
        occupied: 0,
        status: 'Available'
      }
    ]);

    console.log('Rooms seeded.');

    // 3. Create Complaints
    await Complaint.create([
      {
        title: 'Wi-Fi connection drop in Room A-101',
        category: 'Wi-Fi',
        description: 'The router is reachable but there is no internet connection since yesterday evening.',
        location: 'Room A-101',
        priority: 'High',
        status: 'Submitted',
        student: student1._id,
        history: [
          {
            status: 'Submitted',
            updatedBy: student1._id,
            comment: 'Complaint raised by student.'
          }
        ]
      },
      {
        title: 'Leaky faucet in toilet',
        category: 'Plumbing',
        description: 'The main faucet in bathroom leaks continuously, creating water waste and noise.',
        location: 'Room A-102',
        priority: 'Medium',
        status: 'In Progress',
        student: student2._id,
        history: [
          {
            status: 'Submitted',
            updatedBy: student2._id,
            comment: 'Complaint raised by student.'
          },
          {
            status: 'In Progress',
            updatedBy: admin._id,
            comment: 'Plumber scheduled for afternoon inspection.'
          }
        ]
      },
      {
        title: 'Reading table drawer broken',
        category: 'Furniture',
        description: 'The bottom drawer of the study table has come off its hinges.',
        location: 'Room A-101',
        priority: 'Low',
        status: 'Resolved',
        student: student1._id,
        history: [
          {
            status: 'Submitted',
            updatedBy: student1._id,
            comment: 'Complaint raised by student.'
          },
          {
            status: 'In Progress',
            updatedBy: admin._id,
            comment: 'Carpenter notified.'
          },
          {
            status: 'Resolved',
            updatedBy: admin._id,
            comment: 'Drawer drawer runners repaired and re-attached.'
          }
        ]
      }
    ]);

    console.log('Complaints seeded.');

    // 4. Create Mess Feedback
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    await MessFeedback.create([
      {
        mealType: 'Breakfast',
        menuItem: 'Idli & Sambar',
        rating: 4,
        comment: 'Sambar was hot and tasty, idlis were soft.',
        student: student1._id,
        date: twoDaysAgo
      },
      {
        mealType: 'Lunch',
        menuItem: 'Rice, Dal & Sabzi',
        rating: 2,
        comment: 'Dal was extremely watered down, and the rice was undercooked.',
        student: student2._id,
        date: yesterday
      },
      {
        mealType: 'Dinner',
        menuItem: 'Paneer Butter Masala & Roti',
        rating: 5,
        comment: 'Amazing dinner! Paneer was super soft.',
        student: student1._id,
        date: yesterday
      },
      {
        mealType: 'Breakfast',
        menuItem: 'Bread Omelette',
        rating: 3,
        comment: 'Bread was dry but omelette was okay.',
        student: student2._id,
        date: new Date()
      }
    ]);

    console.log('Mess Feedback seeded.');

    // 5. Create Visitors
    const threeHoursAgo = new Date();
    threeHoursAgo.setHours(threeHoursAgo.getHours() - 3);

    const fiveHoursAgo = new Date();
    fiveHoursAgo.setHours(fiveHoursAgo.getHours() - 5);

    await Visitor.create([
      {
        name: 'Ramesh Kumar',
        phone: '9888877777',
        gender: 'Male',
        visitingStudentName: 'Janardhan Kumar',
        studentIdOrRoom: 'STU001',
        relationship: 'Parent',
        purpose: 'Bringing home snacks and monthly allowance.',
        entryTime: fiveHoursAgo,
        status: 'Inside'
      },
      {
        name: 'Suhail Khan',
        phone: '9777766666',
        gender: 'Male',
        visitingStudentName: 'Janardhan Kumar',
        studentIdOrRoom: 'STU001',
        relationship: 'Friend',
        purpose: 'Group project study session.',
        entryTime: fiveHoursAgo,
        exitTime: threeHoursAgo,
        status: 'Exited'
      },
      {
        name: 'Sunita Sharma',
        phone: '9666655555',
        gender: 'Female',
        visitingStudentName: 'Priyah Sharma',
        studentIdOrRoom: 'STU002',
        relationship: 'Sibling',
        purpose: 'Dropping off winter clothes.',
        entryTime: yesterday,
        exitTime: new Date(yesterday.getTime() + 7200000), // + 2 hrs
        status: 'Exited'
      }
    ]);

    console.log('Visitors seeded.');
    console.log('Database seeding completed successfully.');
    mongoose.connection.close();
  } catch (error) {
    console.error('Seeding failed:', error);
    mongoose.connection.close();
  }
};

seedDB();
