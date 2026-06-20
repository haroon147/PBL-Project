import bcrypt from 'bcryptjs';
import User from '../models/userModel.js';
import Subject from '../models/subjectModel.js';
import Student from '../models/studentModel.js';
import EvaluationMeasure from '../models/evaluationMeasureModel.js';
import Evaluation from '../models/evaluationModel.js';
import EvaluationResult from '../models/evaluationResultModel.js';

export const generateMockData = async () => {
  try {
    // Check if users already exist
    const userCount = await User.countDocuments();
    
    if (userCount > 0) {
      console.log('Mock data already exists. Skipping generation.');
      return;
    }

    console.log('Generating mock data...');

    // Create admin users with different ranks
    const admins = await Promise.all([
      User.create({
        name: 'Super Admin',
        email: 'superadmin@pbl.com',
        password: 'admin123',
        role: 'admin',
        adminRank: 1
      }),
      User.create({
        name: 'Admin User',
        email: 'admin@pbl.com',
        password: 'admin123',
        role: 'admin',
        adminRank: 2
      }),
      User.create({
        name: 'Manager',
        email: 'manager@pbl.com',
        password: 'manager123',
        role: 'admin',
        adminRank: 3
      })
    ]);

    // Create teacher users
    const teachers = await Promise.all([
      User.create({
        name: 'Dr. Smith',
        email: 'teacher1@pbl.com',
        password: 'teacher123',
        role: 'teacher',
        department: 'Computer Science'
      }),
      User.create({
        name: 'Prof. Johnson',
        email: 'teacher2@pbl.com',
        password: 'teacher123',
        role: 'teacher',
        department: 'Information Technology'
      }),
      User.create({
        name: 'Dr. Williams',
        email: 'john.doe@pbl.com',
        password: 'teacher123',
        role: 'teacher',
        department: 'Software Engineering'
      })
    ]);

    // Create student users
    const students = await Promise.all([
      User.create({
        name: 'Student One',
        email: 'student1@pbl.com',
        password: 'student123',
        role: 'student',
        sapId: 'SA001',
        department: 'Computer Science'
      }),
      User.create({
        name: 'Student Two',
        email: 'student2@pbl.com',
        password: 'student123',
        role: 'student',
        sapId: 'SA002',
        department: 'Information Technology'
      }),
      User.create({
        name: 'Jane Smith',
        email: 'jane.smith@pbl.com',
        password: 'student123',
        role: 'student',
        sapId: 'SA003',
        department: 'Software Engineering'
      })
    ]);

    // Create subjects with new structure
    const subjects = await Promise.all([
      Subject.create({
        name: 'Web Development',
        description: 'Full-stack web development using modern technologies',
        createdBy: teachers[0]._id,
        status: 'draft'
      }),
      Subject.create({
        name: 'Database Systems',
        description: 'Database design and management systems',
        createdBy: teachers[1]._id,
        status: 'draft'
      }),
      Subject.create({
        name: 'Mobile App Development',
        description: 'Cross-platform mobile application development',
        createdBy: teachers[2]._id,
        status: 'draft'
      })
    ]);

    // Create student records (not user accounts, just student data)
    const studentsData = [];
    const projectTitles = [
      'E-Commerce Website', 'Blog Platform', 'Social Media App',
      'Task Management System', 'Inventory Management', 'Learning Management System',
      'Student Portal', 'Food Delivery App', 'Healthcare Management System',
      'Employee Management System', 'Online Bookstore', 'Fitness Tracking App'
    ];

    for (let i = 0; i < 15; i++) {
      const subject = subjects[i % subjects.length];
      studentsData.push({
        sapId: `SA${String(i + 1001).padStart(3, '0')}`,
        name: `Student ${i + 1}`,
        email: `student${i + 1}@pbl.com`,
        projectTitle: projectTitles[i % projectTitles.length],
        subject: subject._id,
        addedBy: teachers[i % teachers.length]._id
      });
    }

    const studentRecords = await Student.insertMany(studentsData);

    // Create evaluation measures for each subject
    for (const subject of subjects) {
      await EvaluationMeasure.insertMany([
        {
          name: 'Code Quality',
          description: 'Quality and organization of code',
          percentage: 25,
          subject: subject._id
        },
        {
          name: 'Functionality',
          description: 'Working features and functionality',
          percentage: 30,
          subject: subject._id
        },
        {
          name: 'Design',
          description: 'UI/UX and visual design',
          percentage: 15,
          subject: subject._id
        },
        {
          name: 'Documentation',
          description: 'Code comments and project documentation',
          percentage: 10,
          subject: subject._id
        },
        {
          name: 'Presentation',
          description: 'Project demonstration and presentation',
          percentage: 20,
          subject: subject._id
        }
      ]);
    }

    // Assign teachers to subjects (admin functionality)
    const now = new Date();
    
    for (let i = 0; i < subjects.length; i++) {
      const subject = subjects[i];
      
      // Assign 2-3 teachers to each subject
      const assignedTeachers = [];
      
      // Assign creator as first teacher
      assignedTeachers.push({
        teacher: subject.createdBy,
        assignedBy: admins[0]._id,
        evaluationStartDate: new Date(now.getTime() + (i * 7 * 24 * 60 * 60 * 1000)),
        evaluationEndDate: new Date(now.getTime() + ((i + 1) * 7 * 24 * 60 * 60 * 1000))
      });
      
      // Assign 1-2 additional teachers
      const additionalTeachers = teachers.filter(t => t._id.toString() !== subject.createdBy.toString());
      const numAdditional = Math.min(2, additionalTeachers.length);
      
      for (let j = 0; j < numAdditional; j++) {
        assignedTeachers.push({
          teacher: additionalTeachers[j]._id,
          assignedBy: admins[0]._id,
          evaluationStartDate: new Date(now.getTime() + (i * 7 * 24 * 60 * 60 * 1000)),
          evaluationEndDate: new Date(now.getTime() + ((i + 1) * 7 * 24 * 60 * 60 * 1000))
        });
      }
      
      subject.assignedTeachers = assignedTeachers;
      subject.status = 'active';
      await subject.save();
    }
    
    // Create mock evaluations for some students
    for (const subject of subjects) {
      // Get students for this subject
      const subjectStudents = studentRecords.filter(s => s.subject.toString() === subject._id.toString());
      
      // Get measures for this subject
      const measures = await EvaluationMeasure.find({ subject: subject._id });
      
      // Get assigned teachers for this subject
      const assignedTeachers = subject.assignedTeachers.map(at => at.teacher);
      
      // Create evaluations for some students by each assigned teacher
      const evaluationsData = [];
      
      for (let i = 0; i < Math.min(3, subjectStudents.length); i++) {
        const student = subjectStudents[i];
        
        // Each assigned teacher evaluates this student
        for (const teacherId of assignedTeachers) {
          const measureScores = measures.map(measure => {
            const maxScore = measure.percentage;
            // Random score between 60% and 100% of max score
            const score = Math.round((0.6 + Math.random() * 0.4) * maxScore);
            return {
              measure: measure._id,
              score,
              maxScore,
              comments: `Good work on ${measure.name.toLowerCase()}`
            };
          });
          
          const totalScore = measureScores.reduce((sum, m) => sum + m.score, 0);
          
          // Calculate grade
          const calculateGrade = (score) => {
            if (score >= 97) return 'A+';
            if (score >= 93) return 'A';
            if (score >= 90) return 'A-';
            if (score >= 87) return 'B+';
            if (score >= 83) return 'B';
            if (score >= 80) return 'B-';
            if (score >= 77) return 'C+';
            if (score >= 73) return 'C';
            if (score >= 70) return 'C-';
            if (score >= 60) return 'D';
            return 'F';
          };
          
          const grade = calculateGrade(totalScore);
          
          evaluationsData.push({
            student: student._id,
            subject: subject._id,
            evaluator: teacherId,
            measures: measureScores,
            totalScore,
            grade,
            overallComments: `Overall good performance. Keep up the good work!`,
            status: 'submitted',
            submittedAt: new Date()
          });
        }
      }
      
      if (evaluationsData.length > 0) {
        const insertedEvaluations = await Evaluation.insertMany(evaluationsData);

        // Create evaluation results for students with multiple evaluations
        for (const student of subjectStudents.slice(0, 3)) {
          const studentEvaluations = insertedEvaluations.filter(e => e.student.toString() === student._id.toString());
          
          if (studentEvaluations.length > 1) {
            const averageScore = studentEvaluations.reduce((sum, evaluation) => sum + evaluation.totalScore, 0) / studentEvaluations.length;
            const finalGrade = calculateGrade(averageScore);
            
            const evaluationData = studentEvaluations.map(evaluation => ({
              evaluator: evaluation.evaluator,
              evaluation: evaluation._id,
              totalScore: evaluation.totalScore,
              grade: evaluation.grade
            }));
            
            await EvaluationResult.create({
              student: student._id,
              subject: subject._id,
              evaluations: evaluationData,
              averageScore,
              finalGrade,
              status: 'completed',
              completedAt: new Date()
            });
          }
        }
      }
    }
    
    // Helper function for grade calculation
    function calculateGrade(score) {
      if (score >= 97) return 'A+';
      if (score >= 93) return 'A';
      if (score >= 90) return 'A-';
      if (score >= 87) return 'B+';
      if (score >= 83) return 'B';
      if (score >= 80) return 'B-';
      if (score >= 77) return 'C+';
      if (score >= 73) return 'C';
      if (score >= 70) return 'C-';
      if (score >= 60) return 'D';
      return 'F';
    }

    console.log('Mock data generation completed.');
  } catch (error) {
    console.error('Error generating mock data:', error);
  }
};