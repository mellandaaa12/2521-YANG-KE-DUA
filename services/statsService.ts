// Stats Service - Auto-calculate dashboard statistics
// Poin 19 & 22: Total kelas, materi, siswa auto-update

import { Class, Material, Quiz, QuizSubmission } from './localStorage';
import {
  syncGetClassesByTeacher,
  syncGetClassesByStudent,
  syncGetMaterialsByClass,
  syncGetQuizzesByClass,
  syncGetSubmissionsByStudent,
  syncGetClassById
} from './dataSync';

// ============================================
// TEACHER DASHBOARD STATS
// ============================================

export interface TeacherStats {
  totalActiveClasses: number;
  totalMaterialsPublished: number;
  totalStudents: number;
  totalQuizzes: number;
  totalSubmissions: number;
}

export const calculateTeacherStats = async (teacherId: string): Promise<TeacherStats> => {
  try {
    // Get all classes by teacher
    const classes = await syncGetClassesByTeacher(teacherId);
    const totalActiveClasses = classes.length;

    // Count unique students across all classes
    const uniqueStudents = new Set<string>();
    classes.forEach(cls => {
      cls.studentIds.forEach(studentId => uniqueStudents.add(studentId));
    });
    const totalStudents = uniqueStudents.size;

    // Count materials across all classes
    let totalMaterialsPublished = 0;
    for (const cls of classes) {
      const materials = await syncGetMaterialsByClass(cls.id);
      totalMaterialsPublished += materials.length;
    }

    // Count quizzes across all classes
    let totalQuizzes = 0;
    let totalSubmissions = 0;
    for (const cls of classes) {
      const quizzes = await syncGetQuizzesByClass(cls.id);
      totalQuizzes += quizzes.length;
      
      // Count submissions for each quiz
      for (const quiz of quizzes) {
        const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
        const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
        const quizSubmissions = submissions.filter(s => s.quizId === quiz.id);
        totalSubmissions += quizSubmissions.length;
      }
    }

    return {
      totalActiveClasses,
      totalMaterialsPublished,
      totalStudents,
      totalQuizzes,
      totalSubmissions
    };
  } catch (error) {
    console.error('Error calculating teacher stats:', error);
    return {
      totalActiveClasses: 0,
      totalMaterialsPublished: 0,
      totalStudents: 0,
      totalQuizzes: 0,
      totalSubmissions: 0
    };
  }
};

// ============================================
// STUDENT DASHBOARD STATS
// ============================================

export interface StudentStats {
  activeClasses: number;
  totalQuizzes: number;
  completedQuizzes: number;
  totalPoints: number;
  achievements: number;
}

export const calculateStudentStats = async (studentId: string): Promise<StudentStats> => {
  try {
    // Get all classes student is enrolled in
    const classes = await syncGetClassesByStudent(studentId);
    const activeClasses = classes.length;

    // Count total quizzes available
    let totalQuizzes = 0;
    for (const cls of classes) {
      const quizzes = await syncGetQuizzesByClass(cls.id);
      // Only count active quizzes
      const activeQuizzes = quizzes.filter(q => q.isActive);
      totalQuizzes += activeQuizzes.length;
    }

    // Get student submissions
    const submissions = await syncGetSubmissionsByStudent(studentId);
    const completedQuizzes = submissions.length;

    // Calculate total points (sum of all scores)
    const totalPoints = submissions.reduce((sum, sub) => sum + sub.score, 0);

    // Calculate achievements based on performance
    let achievements = 0;
    
    // Achievement 1: Complete at least 1 quiz
    if (completedQuizzes >= 1) achievements++;
    
    // Achievement 2: Complete at least 5 quizzes
    if (completedQuizzes >= 5) achievements++;
    
    // Achievement 3: Get perfect score (100) at least once
    const hasPerfectScore = submissions.some(sub => sub.score === 100);
    if (hasPerfectScore) achievements++;
    
    // Achievement 4: Average score above 80
    if (completedQuizzes > 0) {
      const averageScore = totalPoints / completedQuizzes;
      if (averageScore >= 80) achievements++;
    }
    
    // Achievement 5: Complete all available quizzes
    if (totalQuizzes > 0 && completedQuizzes >= totalQuizzes) achievements++;

    return {
      activeClasses,
      totalQuizzes,
      completedQuizzes,
      totalPoints,
      achievements
    };
  } catch (error) {
    console.error('Error calculating student stats:', error);
    return {
      activeClasses: 0,
      totalQuizzes: 0,
      completedQuizzes: 0,
      totalPoints: 0,
      achievements: 0
    };
  }
};

// ============================================
// LEADERBOARD CALCULATIONS
// ============================================

export interface LeaderboardStudent {
  studentId: string;
  studentName: string;
  totalScore: number;
  completedQuizzes: number;
  averageScore: number;
  rank: number;
}

export const calculateClassLeaderboard = async (classId: string): Promise<LeaderboardStudent[]> => {
  try {
    const classData = await syncGetClassById(classId);
    if (!classData) return [];

    const quizzes = await syncGetQuizzesByClass(classId);
    const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
    const allSubmissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    const storedUsers = localStorage.getItem('queez_users');
    const users = storedUsers ? JSON.parse(storedUsers) : [];

    // Calculate stats for each student
    const studentStats: Map<string, { totalScore: number; completedQuizzes: number }> = new Map();

    for (const studentId of classData.studentIds) {
      const studentSubmissions = allSubmissions.filter(sub => 
        sub.studentId === studentId && 
        quizzes.some(q => q.id === sub.quizId)
      );

      const totalScore = studentSubmissions.reduce((sum, sub) => sum + sub.score, 0);
      const completedQuizzes = studentSubmissions.length;

      studentStats.set(studentId, { totalScore, completedQuizzes });
    }

    // Build leaderboard array
    const leaderboard: LeaderboardStudent[] = [];
    
    for (const [studentId, stats] of studentStats.entries()) {
      const student = users.find((u: any) => u.id === studentId);
      if (student) {
        leaderboard.push({
          studentId,
          studentName: student.name,
          totalScore: stats.totalScore,
          completedQuizzes: stats.completedQuizzes,
          averageScore: stats.completedQuizzes > 0 ? stats.totalScore / stats.completedQuizzes : 0,
          rank: 0 // Will be assigned after sorting
        });
      }
    }

    // Sort by total score (descending), then by completed quizzes (descending)
    leaderboard.sort((a, b) => {
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }
      return b.completedQuizzes - a.completedQuizzes;
    });

    // Assign ranks
    leaderboard.forEach((student, index) => {
      student.rank = index + 1;
    });

    return leaderboard;
  } catch (error) {
    console.error('Error calculating class leaderboard:', error);
    return [];
  }
};

export const calculateTeacherLeaderboard = async (teacherId: string): Promise<{ topStudents: LeaderboardStudent[]; needsAttention: LeaderboardStudent[] }> => {
  try {
    const classes = await syncGetClassesByTeacher(teacherId);
    const allStudents: LeaderboardStudent[] = [];

    // Collect stats from all classes
    for (const cls of classes) {
      const classLeaderboard = await calculateClassLeaderboard(cls.id);
      allStudents.push(...classLeaderboard);
    }

    // Merge students from different classes (same student might be in multiple classes)
    const mergedStats: Map<string, { totalScore: number; completedQuizzes: number; name: string }> = new Map();

    for (const student of allStudents) {
      const existing = mergedStats.get(student.studentId);
      if (existing) {
        existing.totalScore += student.totalScore;
        existing.completedQuizzes += student.completedQuizzes;
      } else {
        mergedStats.set(student.studentId, {
          totalScore: student.totalScore,
          completedQuizzes: student.completedQuizzes,
          name: student.studentName
        });
      }
    }

    // Build final leaderboard
    const finalLeaderboard: LeaderboardStudent[] = [];
    for (const [studentId, stats] of mergedStats.entries()) {
      finalLeaderboard.push({
        studentId,
        studentName: stats.name,
        totalScore: stats.totalScore,
        completedQuizzes: stats.completedQuizzes,
        averageScore: stats.completedQuizzes > 0 ? stats.totalScore / stats.completedQuizzes : 0,
        rank: 0
      });
    }

    // Sort by average score
    finalLeaderboard.sort((a, b) => b.averageScore - a.averageScore);

    // Assign ranks
    finalLeaderboard.forEach((student, index) => {
      student.rank = index + 1;
    });

    // Poin 18: Top students (average >= 70) vs Needs Attention (average < 70)
    const topStudents = finalLeaderboard.filter(s => s.averageScore >= 70);
    const needsAttention = finalLeaderboard.filter(s => s.averageScore < 70 && s.completedQuizzes > 0);

    return {
      topStudents,
      needsAttention
    };
  } catch (error) {
    console.error('Error calculating teacher leaderboard:', error);
    return {
      topStudents: [],
      needsAttention: []
    };
  }
};

// Helper to get top 3 students for dashboard
export const getTop3Students = async (teacherId: string): Promise<LeaderboardStudent[]> => {
  const { topStudents } = await calculateTeacherLeaderboard(teacherId);
  return topStudents.slice(0, 3);
};

// Import for student classes
export const syncGetClassesByStudent = async (studentId: string): Promise<Class[]> => {
  try {
    const storedClasses = localStorage.getItem('queez_classes');
    const classes: Class[] = storedClasses ? JSON.parse(storedClasses) : [];
    
    // Filter classes where student is enrolled
    return classes.filter(cls => cls.studentIds.includes(studentId));
  } catch (error) {
    console.error('Error getting classes by student:', error);
    return [];
  }
};
