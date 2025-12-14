// Data Sync Service - Sinkronisasi antara localStorage dan Supabase
// Perbaikan untuk 31 poin improvement

import {
  createClass as createClassSupabase,
  getClassesByTeacher as getClassesByTeacherSupabase,
  getClassesByStudent as getClassesByStudentSupabase,
  getClassById as getClassByIdSupabase,
  addStudentToClass as addStudentToClassSupabase,
  createMaterial as createMaterialSupabase,
  getMaterialsByClass as getMaterialsByClassSupabase,
  getMaterialById as getMaterialByIdSupabase,
  createQuiz as createQuizSupabase,
  getQuizzesByClass as getQuizzesByClassSupabase,
  getQuizById as getQuizByIdSupabase,
  updateQuiz as updateQuizSupabase,
  toggleQuizActive as toggleQuizActiveSupabase,
  createSubmission as createSubmissionSupabase,
  getSubmissionsByQuiz as getSubmissionsByQuizSupabase,
  getSubmissionByQuizAndStudent as getSubmissionByQuizAndStudentSupabase,
  getSubmissionsByStudent as getSubmissionsByStudentSupabase,
  getUserById as getUserByIdSupabase,
  updateUser as updateUserSupabase,
  createNotification as createNotificationSupabase,
  getNotificationsByUser as getNotificationsByUserSupabase
} from './supabase';
import { isSupabaseConfigured } from '../utils/supabase/client';

import {
  Class,
  Material,
  Quiz,
  QuizSubmission,
  User,
  Notification,
  getClassById as getClassByIdLocal,
  getClassesByTeacher as getClassesByTeacherLocal,
  getMaterialsByClass as getMaterialsByClassLocal,
  getQuizzesByClass as getQuizzesByClassLocal,
  getUserById as getUserByIdLocal
} from './localStorage';

// ============================================
// CLASS OPERATIONS WITH SYNC
// ============================================

export const syncCreateClass = async (classData: Class): Promise<Class | null> => {
  try {
    // Save to Supabase first if configured
    if (isSupabaseConfigured()) {
      const supabaseClass = await createClassSupabase(classData);
      if (supabaseClass) {
        // Also save to localStorage for offline access
        saveClassToLocal(supabaseClass);
        return supabaseClass;
      }
    }

    // Fallback to localStorage only
    saveClassToLocal(classData);
    return classData;
  } catch (error) {
    console.error('Error syncing class creation:', error);
    // Still save locally even if Supabase fails
    saveClassToLocal(classData);
    return classData;
  }
};

export const syncGetClassesByTeacher = async (teacherId: string): Promise<Class[]> => {
  try {
    if (isSupabaseConfigured()) {
      const classes = await getClassesByTeacherSupabase(teacherId);
      // Update localStorage cache
      classes.forEach(cls => saveClassToLocal(cls));
      return classes;
    }

    // Fallback to localStorage
    return getClassesByTeacherLocal(teacherId);
  } catch (error) {
    console.error('Error syncing get classes by teacher:', error);
    return getClassesByTeacherLocal(teacherId);
  }
};

export const syncGetClassById = async (classId: string): Promise<Class | null> => {
  try {
    if (isSupabaseConfigured()) {
      const classData = await getClassByIdSupabase(classId);
      if (classData) {
        saveClassToLocal(classData);
        return classData;
      }
    }

    return getClassByIdLocal(classId);
  } catch (error) {
    console.error('Error syncing get class by id:', error);
    return getClassByIdLocal(classId);
  }
};

export const syncGetClassesByStudent = async (studentId: string): Promise<Class[]> => {
  try {
    if (isSupabaseConfigured()) {
      const classes = await getClassesByStudentSupabase(studentId);
      // Save each class to localStorage
      classes.forEach(cls => saveClassToLocal(cls));
      return classes;
    }

    // Fallback to localStorage
    const storedClasses = localStorage.getItem('queez_classes');
    const allClasses: Class[] = storedClasses ? JSON.parse(storedClasses) : [];
    return allClasses.filter(cls => cls.studentIds?.includes(studentId));
  } catch (error) {
    console.error('Error syncing get classes by student:', error);
    const storedClasses = localStorage.getItem('queez_classes');
    const allClasses: Class[] = storedClasses ? JSON.parse(storedClasses) : [];
    return allClasses.filter(cls => cls.studentIds?.includes(studentId));
  }
};

export const syncAddStudentToClass = async (classCode: string, studentId: string): Promise<boolean> => {
  try {
    // Find class by code
    const storedClasses = localStorage.getItem('queez_classes');
    const classes: Class[] = storedClasses ? JSON.parse(storedClasses) : [];
    const classData = classes.find(c => c.code === classCode);

    if (!classData) {
      return false;
    }

    // Add to Supabase first
    if (isSupabaseConfigured()) {
      const success = await addStudentToClassSupabase(classData.id, studentId);
      if (success) {
        // Update localStorage
        classData.studentIds.push(studentId);
        const updatedClasses = classes.map(c => c.id === classData.id ? classData : c);
        localStorage.setItem('queez_classes', JSON.stringify(updatedClasses));

        // Create notification for teacher
        await syncCreateNotification({
          id: `notif-${Date.now()}`,
          userId: classData.teacherId,
          title: 'Siswa Baru Bergabung',
          message: `Siswa baru telah bergabung ke kelas ${classData.name}`,
          type: 'info',
          isRead: false,
          createdAt: new Date().toISOString()
        });

        return true;
      }
    }

    // Fallback to localStorage only
    if (!classData.studentIds.includes(studentId)) {
      classData.studentIds.push(studentId);
      const updatedClasses = classes.map(c => c.id === classData.id ? classData : c);
      localStorage.setItem('queez_classes', JSON.stringify(updatedClasses));
    }

    return true;
  } catch (error) {
    console.error('Error syncing add student to class:', error);
    return false;
  }
};

// ============================================
// MATERIAL OPERATIONS WITH SYNC
// ============================================

export const syncCreateMaterial = async (material: Material): Promise<Material | null> => {
  try {
    if (isSupabaseConfigured()) {
      const supabaseMaterial = await createMaterialSupabase(material);
      if (supabaseMaterial) {
        saveMaterialToLocal(supabaseMaterial);

        // Create notification for students
        const classData = await syncGetClassById(material.classId);
        if (classData) {
          for (const studentId of classData.studentIds) {
            await syncCreateNotification({
              id: `notif-${Date.now()}-${studentId}`,
              userId: studentId,
              title: 'Materi Baru Tersedia',
              message: `Materi "${material.title}" telah ditambahkan`,
              type: 'info',
              isRead: false,
              createdAt: new Date().toISOString()
            });
          }
        }

        return supabaseMaterial;
      }
    }

    saveMaterialToLocal(material);
    return material;
  } catch (error) {
    console.error('Error syncing material creation:', error);
    saveMaterialToLocal(material);
    return material;
  }
};

export const syncGetMaterialsByClass = async (classId: string): Promise<Material[]> => {
  try {
    if (isSupabaseConfigured()) {
      const materials = await getMaterialsByClassSupabase(classId);
      materials.forEach(mat => saveMaterialToLocal(mat));
      return materials;
    }

    return getMaterialsByClassLocal(classId);
  } catch (error) {
    console.error('Error syncing get materials:', error);
    return getMaterialsByClassLocal(classId);
  }
};

export const syncGetMaterialById = async (materialId: string): Promise<Material | null> => {
  try {
    if (isSupabaseConfigured()) {
      const material = await getMaterialByIdSupabase(materialId);
      if (material) {
        saveMaterialToLocal(material);
        return material;
      }
    }

    const storedMaterials = localStorage.getItem('queez_materials');
    const materials: Material[] = storedMaterials ? JSON.parse(storedMaterials) : [];
    return materials.find(m => m.id === materialId) || null;
  } catch (error) {
    console.error('Error syncing get material by id:', error);
    const storedMaterials = localStorage.getItem('queez_materials');
    const materials: Material[] = storedMaterials ? JSON.parse(storedMaterials) : [];
    return materials.find(m => m.id === materialId) || null;
  }
};

export const syncUpdateMaterial = async (materialId: string, updates: Partial<Material>): Promise<Material | null> => {
  try {
    if (isSupabaseConfigured()) {
      const { updateMaterial: updateMaterialSupabase } = await import('./supabase');
      const updatedMaterial = await updateMaterialSupabase(materialId, updates);
      if (updatedMaterial) {
        saveMaterialToLocal(updatedMaterial);
        return updatedMaterial;
      }
    }

    // Update in localStorage
    const storedMaterials = localStorage.getItem('queez_materials');
    const materials: Material[] = storedMaterials ? JSON.parse(storedMaterials) : [];
    const materialIndex = materials.findIndex(m => m.id === materialId);
    
    if (materialIndex !== -1) {
      materials[materialIndex] = { ...materials[materialIndex], ...updates };
      localStorage.setItem('queez_materials', JSON.stringify(materials));
      return materials[materialIndex];
    }

    return null;
  } catch (error) {
    console.error('Error syncing material update:', error);
    return null;
  }
};

export const syncDeleteMaterial = async (materialId: string): Promise<boolean> => {
  try {
    if (isSupabaseConfigured()) {
      const { deleteMaterial: deleteMaterialSupabase } = await import('./supabase');
      const deleted = await deleteMaterialSupabase(materialId);
      if (deleted) {
        // Remove from localStorage
        const storedMaterials = localStorage.getItem('queez_materials');
        const materials: Material[] = storedMaterials ? JSON.parse(storedMaterials) : [];
        const filtered = materials.filter(m => m.id !== materialId);
        localStorage.setItem('queez_materials', JSON.stringify(filtered));
        return true;
      }
    }

    // Delete from localStorage
    const storedMaterials = localStorage.getItem('queez_materials');
    const materials: Material[] = storedMaterials ? JSON.parse(storedMaterials) : [];
    const filtered = materials.filter(m => m.id !== materialId);
    localStorage.setItem('queez_materials', JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error syncing material deletion:', error);
    return false;
  }
};

export const syncGetClassByCode = async (code: string): Promise<Class | null> => {
  try {
    if (isSupabaseConfigured()) {
      const { getClassByCode: getClassByCodeSupabase } = await import('./supabase');
      const classData = await getClassByCodeSupabase(code);
      if (classData) {
        saveClassToLocal(classData);
        return classData;
      }
    }

    // Search in localStorage
    const storedClasses = localStorage.getItem('queez_classes');
    const classes: Class[] = storedClasses ? JSON.parse(storedClasses) : [];
    return classes.find(c => c.code === code) || null;
  } catch (error) {
    console.error('Error syncing get class by code:', error);
    const storedClasses = localStorage.getItem('queez_classes');
    const classes: Class[] = storedClasses ? JSON.parse(storedClasses) : [];
    return classes.find(c => c.code === code) || null;
  }
};

// ============================================
// QUIZ OPERATIONS WITH SYNC
// ============================================

export const syncCreateQuiz = async (quiz: Quiz): Promise<Quiz | null> => {
  try {
    if (isSupabaseConfigured()) {
      const supabaseQuiz = await createQuizSupabase(quiz);
      if (supabaseQuiz) {
        saveQuizToLocal(supabaseQuiz);

        // Create notification for students only if active
        if (quiz.isActive) {
          const classData = await syncGetClassById(quiz.classId);
          if (classData) {
            for (const studentId of classData.studentIds) {
              await syncCreateNotification({
                id: `notif-${Date.now()}-${studentId}`,
                userId: studentId,
                title: 'Tugas Baru Tersedia',
                message: `Tugas "${quiz.title}" telah ditambahkan dan aktif`,
                type: 'info',
                isRead: false,
                createdAt: new Date().toISOString()
              });
            }
          }
        }

        return supabaseQuiz;
      }
    }

    saveQuizToLocal(quiz);
    return quiz;
  } catch (error) {
    console.error('Error syncing quiz creation:', error);
    saveQuizToLocal(quiz);
    return quiz;
  }
};

export const syncUpdateQuiz = async (quizId: string, updates: Partial<Quiz>): Promise<Quiz | null> => {
  try {
    if (isSupabaseConfigured()) {
      const updatedQuiz = await updateQuizSupabase(quizId, updates);
      if (updatedQuiz) {
        saveQuizToLocal(updatedQuiz);
        return updatedQuiz;
      }
    }

    // Update in localStorage
    const storedQuizzes = localStorage.getItem('queez_quizzes');
    const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
    const quizIndex = quizzes.findIndex(q => q.id === quizId);
    
    if (quizIndex !== -1) {
      quizzes[quizIndex] = { ...quizzes[quizIndex], ...updates };
      localStorage.setItem('queez_quizzes', JSON.stringify(quizzes));
      return quizzes[quizIndex];
    }

    return null;
  } catch (error) {
    console.error('Error syncing quiz update:', error);
    return null;
  }
};

export const syncToggleQuizActive = async (quizId: string, newStatus: boolean): Promise<boolean> => {
  try {
    // Get quiz first
    const quiz = await syncGetQuizById(quizId);
    if (!quiz) return false;

    if (isSupabaseConfigured()) {
      const { updateQuiz: updateQuizSupabase } = await import('./supabase');
      const success = await updateQuizSupabase(quizId, { isActive: newStatus });
      if (success) {
        // Update local
        const storedQuizzes = localStorage.getItem('queez_quizzes');
        const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
        const updated = quizzes.map(q => q.id === quizId ? { ...q, isActive: newStatus } : q);
        localStorage.setItem('queez_quizzes', JSON.stringify(updated));

        // Create notification if becoming active
        if (newStatus) {
          const classData = await syncGetClassById(quiz.classId);
          if (classData) {
            for (const studentId of classData.studentIds) {
              await syncCreateNotification({
                id: `notif-${Date.now()}-${studentId}`,
                userId: studentId,
                title: 'Tugas Diaktifkan',
                message: `Tugas "${quiz.title}" sekarang aktif dan dapat dikerjakan`,
                type: 'info',
                isRead: false,
                createdAt: new Date().toISOString()
              });
            }
          }
        }

        return true;
      }
    }

    // Update localStorage only
    const storedQuizzes = localStorage.getItem('queez_quizzes');
    const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
    const updated = quizzes.map(q => q.id === quizId ? { ...q, isActive: newStatus } : q);
    localStorage.setItem('queez_quizzes', JSON.stringify(updated));

    return true;
  } catch (error) {
    console.error('Error syncing toggle quiz active:', error);
    return false;
  }
};

export const syncDeleteQuiz = async (quizId: string): Promise<boolean> => {
  try {
    if (isSupabaseConfigured()) {
      const { deleteQuiz: deleteQuizSupabase } = await import('./supabase');
      const deleted = await deleteQuizSupabase(quizId);
      if (deleted) {
        // Remove from localStorage
        const storedQuizzes = localStorage.getItem('queez_quizzes');
        const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
        const filtered = quizzes.filter(q => q.id !== quizId);
        localStorage.setItem('queez_quizzes', JSON.stringify(filtered));
        return true;
      }
    }

    // Delete from localStorage only
    const storedQuizzes = localStorage.getItem('queez_quizzes');
    const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
    const filtered = quizzes.filter(q => q.id !== quizId);
    localStorage.setItem('queez_quizzes', JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error syncing quiz deletion:', error);
    return false;
  }
};

export const syncGetQuizById = async (quizId: string): Promise<Quiz | null> => {
  try {
    if (isSupabaseConfigured()) {
      const quiz = await getQuizByIdSupabase(quizId);
      if (quiz) {
        saveQuizToLocal(quiz);
        return quiz;
      }
    }

    const storedQuizzes = localStorage.getItem('queez_quizzes');
    const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
    return quizzes.find(q => q.id === quizId) || null;
  } catch (error) {
    console.error('Error syncing get quiz by id:', error);
    const storedQuizzes = localStorage.getItem('queez_quizzes');
    const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
    return quizzes.find(q => q.id === quizId) || null;
  }
};

export const syncGetQuizzesByClass = async (classId: string): Promise<Quiz[]> => {
  try {
    if (isSupabaseConfigured()) {
      const quizzes = await getQuizzesByClassSupabase(classId);
      quizzes.forEach(quiz => saveQuizToLocal(quiz));
      return quizzes;
    }

    return getQuizzesByClassLocal(classId);
  } catch (error) {
    console.error('Error syncing get quizzes:', error);
    return getQuizzesByClassLocal(classId);
  }
};

// ============================================
// SUBMISSION OPERATIONS WITH SYNC
// ============================================

export const syncCreateSubmission = async (submission: QuizSubmission): Promise<QuizSubmission | null> => {
  try {
    if (isSupabaseConfigured()) {
      const supabaseSubmission = await createSubmissionSupabase(submission);
      if (supabaseSubmission) {
        saveSubmissionToLocal(supabaseSubmission);

        // Create notification for teacher
        const quiz = await syncGetQuizById(submission.quizId);
        if (quiz) {
          await syncCreateNotification({
            id: `notif-${Date.now()}`,
            userId: quiz.teacherId,
            title: 'Siswa Mengumpulkan Tugas',
            message: `Siswa telah mengumpulkan tugas "${quiz.title}" dengan skor ${submission.score}`,
            type: 'info',
            isRead: false,
            createdAt: new Date().toISOString()
          });
        }

        return supabaseSubmission;
      }
    }

    saveSubmissionToLocal(submission);
    return submission;
  } catch (error) {
    console.error('Error syncing submission creation:', error);
    saveSubmissionToLocal(submission);
    return submission;
  }
};

export const syncGetSubmissionsByQuiz = async (quizId: string): Promise<QuizSubmission[]> => {
  try {
    if (isSupabaseConfigured()) {
      const submissions = await getSubmissionsByQuizSupabase(quizId);
      submissions.forEach(sub => saveSubmissionToLocal(sub));
      return submissions;
    }

    const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
    const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    return submissions.filter(s => s.quizId === quizId);
  } catch (error) {
    console.error('Error syncing get submissions by quiz:', error);
    const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
    const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    return submissions.filter(s => s.quizId === quizId);
  }
};

export const syncGetSubmissionByQuizAndStudent = async (quizId: string, studentId: string): Promise<QuizSubmission | null> => {
  try {
    if (isSupabaseConfigured()) {
      const submission = await getSubmissionByQuizAndStudentSupabase(quizId, studentId);
      if (submission) {
        saveSubmissionToLocal(submission);
        return submission;
      }
    }

    const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
    const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    return submissions.find(s => s.quizId === quizId && s.studentId === studentId) || null;
  } catch (error) {
    console.error('Error syncing get submission:', error);
    const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
    const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    return submissions.find(s => s.quizId === quizId && s.studentId === studentId) || null;
  }
};

export const syncGetSubmissionsByStudent = async (studentId: string): Promise<QuizSubmission[]> => {
  try {
    if (isSupabaseConfigured()) {
      const submissions = await getSubmissionsByStudentSupabase(studentId);
      submissions.forEach(sub => saveSubmissionToLocal(sub));
      return submissions;
    }

    const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
    const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    return submissions.filter(s => s.studentId === studentId);
  } catch (error) {
    console.error('Error syncing get submissions by student:', error);
    const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
    const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
    return submissions.filter(s => s.studentId === studentId);
  }
};

// ============================================
// USER OPERATIONS WITH SYNC
// ============================================

export const syncGetUserById = async (userId: string): Promise<User | null> => {
  try {
    if (isSupabaseConfigured()) {
      const user = await getUserByIdSupabase(userId);
      if (user) {
        saveUserToLocal(user);
        return user;
      }
    }

    return getUserByIdLocal(userId);
  } catch (error) {
    console.error('Error syncing get user by id:', error);
    return getUserByIdLocal(userId);
  }
};

export const syncUpdateUser = async (userId: string, updates: Partial<User>): Promise<User | null> => {
  try {
    if (isSupabaseConfigured()) {
      const updatedUser = await updateUserSupabase(userId, updates);
      if (updatedUser) {
        saveUserToLocal(updatedUser);

        // Update session if current user
        const session = localStorage.getItem('queez_session');
        if (session) {
          const sessionData = JSON.parse(session);
          if (sessionData.user.id === userId) {
            sessionData.user = updatedUser;
            localStorage.setItem('queez_session', JSON.stringify(sessionData));
          }
        }

        return updatedUser;
      }
    }

    // Update in localStorage
    const storedUsers = localStorage.getItem('queez_users');
    const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updates };
      localStorage.setItem('queez_users', JSON.stringify(users));

      // Update session
      const session = localStorage.getItem('queez_session');
      if (session) {
        const sessionData = JSON.parse(session);
        if (sessionData.user.id === userId) {
          sessionData.user = users[userIndex];
          localStorage.setItem('queez_session', JSON.stringify(sessionData));
        }
      }

      return users[userIndex];
    }

    return null;
  } catch (error) {
    console.error('Error syncing user update:', error);
    return null;
  }
};

// ============================================
// NOTIFICATION OPERATIONS WITH SYNC
// ============================================

export const syncCreateNotification = async (notification: Notification): Promise<Notification | null> => {
  try {
    if (isSupabaseConfigured()) {
      const supabaseNotification = await createNotificationSupabase(notification);
      if (supabaseNotification) {
        saveNotificationToLocal(supabaseNotification);
        return supabaseNotification;
      }
    }

    saveNotificationToLocal(notification);
    return notification;
  } catch (error) {
    console.error('Error syncing notification creation:', error);
    saveNotificationToLocal(notification);
    return notification;
  }
};

export const syncGetNotificationsByUser = async (userId: string): Promise<Notification[]> => {
  try {
    if (isSupabaseConfigured()) {
      const notifications = await getNotificationsByUserSupabase(userId);
      notifications.forEach(notif => saveNotificationToLocal(notif));
      return notifications;
    }

    const storedNotifications = localStorage.getItem('queez_notifications');
    const notifications: Notification[] = storedNotifications ? JSON.parse(storedNotifications) : [];
    return notifications.filter(n => n.userId === userId);
  } catch (error) {
    console.error('Error syncing get notifications:', error);
    const storedNotifications = localStorage.getItem('queez_notifications');
    const notifications: Notification[] = storedNotifications ? JSON.parse(storedNotifications) : [];
    return notifications.filter(n => n.userId === userId);
  }
};

// ============================================
// LOCAL STORAGE HELPER FUNCTIONS
// ============================================

function saveClassToLocal(classData: Class): void {
  const storedClasses = localStorage.getItem('queez_classes');
  const classes: Class[] = storedClasses ? JSON.parse(storedClasses) : [];
  
  const existingIndex = classes.findIndex(c => c.id === classData.id);
  if (existingIndex >= 0) {
    classes[existingIndex] = classData;
  } else {
    classes.push(classData);
  }
  
  localStorage.setItem('queez_classes', JSON.stringify(classes));
}

function saveMaterialToLocal(material: Material): void {
  try {
    const storedMaterials = localStorage.getItem('queez_materials');
    const materials: Material[] = storedMaterials ? JSON.parse(storedMaterials) : [];

    // Prune large in-memory/base64 file bodies and migrate them to separate storage
    const pruneForStorage = (m: Material): Material => {
      const copy: Material = { ...m };
      if (copy.fileUrl && typeof copy.fileUrl === 'string') {
        // If fileUrl is a data URI (base64) or is extremely large, migrate to separate map
        if (copy.fileUrl.startsWith('data:') || copy.fileUrl.length > 200000) {
          // Store in queez_material_files map (keyed by material id)
          try {
            const storageKey = 'queez_material_files';
            const existingFilesRaw = localStorage.getItem(storageKey);
            const filesMap: Record<string, string> = existingFilesRaw ? JSON.parse(existingFilesRaw) : {};
            filesMap[copy.id] = copy.fileUrl;
            localStorage.setItem(storageKey, JSON.stringify(filesMap));
            console.log('📁 Migrated material file to queez_material_files:', copy.id);
            // Replace with marker URL
            copy.fileUrl = `local:${copy.id}`;
          } catch (err) {
            console.warn('Failed to migrate fileUrl to queez_material_files:', err);
            // Last resort: just remove fileUrl to avoid quota issues
            copy.fileUrl = undefined;
          }
        }
      }
      return copy;
    };

    const pruned = pruneForStorage(material);

    const existingIndex = materials.findIndex(m => m.id === pruned.id);
    if (existingIndex >= 0) {
      materials[existingIndex] = { ...materials[existingIndex], ...pruned };
    } else {
      materials.push(pruned);
    }

    try {
      localStorage.setItem('queez_materials', JSON.stringify(materials));
      console.log('✅ Material saved to localStorage:', pruned.id);
    } catch (err) {
      console.error('Failed to write queez_materials to localStorage:', err);
      // Attempt more aggressive pruning: remove fileUrl from all materials
      const aggressivelyPruned = materials.map(m => ({ ...m, fileUrl: undefined }));
      try {
        localStorage.setItem('queez_materials', JSON.stringify(aggressivelyPruned));
        console.warn('⚠️ Applied aggressive prune to all materials');
      } catch (err2) {
        console.error('Aggressive prune also failed. Skipping local cache update.', err2);
      }
    }
  } catch (error) {
    console.error('saveMaterialToLocal error:', error);
  }
}

function saveQuizToLocal(quiz: Quiz): void {
  const storedQuizzes = localStorage.getItem('queez_quizzes');
  const quizzes: Quiz[] = storedQuizzes ? JSON.parse(storedQuizzes) : [];
  
  const existingIndex = quizzes.findIndex(q => q.id === quiz.id);
  if (existingIndex >= 0) {
    quizzes[existingIndex] = quiz;
  } else {
    quizzes.push(quiz);
  }
  
  localStorage.setItem('queez_quizzes', JSON.stringify(quizzes));
}

function saveSubmissionToLocal(submission: QuizSubmission): void {
  const storedSubmissions = localStorage.getItem('queez_quiz_submissions');
  const submissions: QuizSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
  
  const existingIndex = submissions.findIndex(s => s.id === submission.id);
  if (existingIndex >= 0) {
    submissions[existingIndex] = submission;
  } else {
    submissions.push(submission);
  }
  
  localStorage.setItem('queez_quiz_submissions', JSON.stringify(submissions));
}

function saveUserToLocal(user: User): void {
  const storedUsers = localStorage.getItem('queez_users');
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
  
  const existingIndex = users.findIndex(u => u.id === user.id);
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }
  
  localStorage.setItem('queez_users', JSON.stringify(users));
}

function saveNotificationToLocal(notification: Notification): void {
  const storedNotifications = localStorage.getItem('queez_notifications');
  const notifications: Notification[] = storedNotifications ? JSON.parse(storedNotifications) : [];
  
  const existingIndex = notifications.findIndex(n => n.id === notification.id);
  if (existingIndex >= 0) {
    notifications[existingIndex] = notification;
  } else {
    notifications.push(notification);
  }
  
  localStorage.setItem('queez_notifications', JSON.stringify(notifications));
}