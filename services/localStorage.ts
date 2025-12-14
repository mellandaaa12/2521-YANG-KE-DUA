// LocalStorage Service untuk Queez Learning Platform
// Semua data disimpan di localStorage

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'teacher' | 'student';
  avatar?: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface Class {
  id: string;
  name: string;
  description: string;
  code: string;
  teacherId: string;
  studentIds: string[];
  createdAt: string;
}

export interface Material {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  description: string;
  content: string;
  fileUrl?: string;
  fileType?: 'pdf' | 'ppt' | 'doc' | 'image';
  createdAt: string;
}

export interface Quiz {
  id: string;
  classId: string;
  teacherId: string;
  title: string;
  description: string;
  timeLimit: number;
  isActive: boolean;
  questions: Question[];
  createdAt: string;
}

export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
  type?: 'multiple_choice' | 'essay';
  minWords?: number;
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  studentId: string;
  classId: string;
  answers: (number | string)[]; // Support both numeric answers and essay answers
  score: number;
  timeTaken: number; // dalam menit (total waktu pengerjaan quiz)
  questionTimes?: number[]; // waktu per soal dalam detik
  essayAnswers?: string[]; // jawaban essay per soal (null for multiple choice)
  submittedAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Todo {
  id: string;
  userId: string;
  task: string;
  completed: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}

// Initialize localStorage with seed data
export const initializeData = () => {
  const SEED_VERSION = 'v2.0'; // Increment this when seed data changes
  const currentVersion = localStorage.getItem('queez_seed_version');
  
  // Re-initialize if version changed or not initialized
  if (currentVersion !== SEED_VERSION) {
    console.log('🔄 Initializing/Updating seed data to version:', SEED_VERSION);
    
    const teacherId = 'teacher-1';
    const studentId = 'student-1';
    
    // Generate 15 students (termasuk eka yunizar)
    const students: User[] = [
      {
        id: studentId,
        email: 'murid@queez.com',
        password: 'password123',
        name: 'Eka Yunizar',
        role: 'student',
        phone: '081234567890',
        address: 'Jakarta, Indonesia',
        createdAt: '2025-11-01T08:00:00.000Z'
      }
    ];

    const studentNames = [
      'Ahmad Zaki', 'Siti Rahma', 'Budi Santoso', 'Dewi Anggraini', 
      'Eko Prasetyo', 'Fitri Rahmawati', 'Gunawan Susanto', 'Hani Putri',
      'Indra Wijaya', 'Jasmine Putri', 'Kevin Surya', 'Lina Sari',
      'Muhammad Ridho', 'Nurul Hidayah'
    ];

    studentNames.forEach((name, index) => {
      students.push({
        id: `student-${index + 2}`,
        email: `student${index + 2}@queez.com`,
        password: 'password123',
        name: name,
        role: 'student',
        createdAt: '2025-11-01T08:00:00.000Z'
      });
    });

    // Create teacher
    const teacher: User = {
      id: teacherId,
      email: 'guru@queez.com',
      password: 'password123',
      name: 'Mellanda Kurniawati',
      role: 'teacher',
      phone: '081234567891',
      address: 'Bandung, Indonesia',
      createdAt: '2025-11-01T08:00:00.000Z'
    };

    // Create 2 classes
    const class1Id = 'class-1';
    const class2Id = 'class-2';
    
    const allStudentIds = students.map(s => s.id);

    const classes: Class[] = [
      {
        id: class1Id,
        name: 'Matematika Kelas 10A',
        description: 'Kelas Matematika untuk siswa kelas 10A',
        code: 'MTK10A',
        teacherId: teacherId,
        studentIds: allStudentIds,
        createdAt: '2025-11-05T09:00:00.000Z'
      },
      {
        id: class2Id,
        name: 'Matematika Kelas 10B',
        description: 'Kelas Matematika untuk siswa kelas 10B',
        code: 'MTK10B',
        teacherId: teacherId,
        studentIds: allStudentIds,
        createdAt: '2025-11-05T09:30:00.000Z'
      }
    ];

    // Create materials (2 per class: 1 PDF, 1 PPT)
    const materials: Material[] = [
      // Class 1 Materials
      {
        id: 'material-1',
        classId: class1Id,
        teacherId: teacherId,
        title: 'Pengenalan Aljabar Linear',
        description: 'Materi dasar tentang aljabar linear, persamaan linear, dan sistem persamaan',
        content: `
          <h2>Pengantar Aljabar Linear</h2>
          <p>Aljabar linear adalah cabang matematika yang mempelajari vektor, ruang vektor, transformasi linear, dan sistem persamaan linear.</p>
          
          <h2>Persamaan Linear</h2>
          <p>Persamaan linear adalah persamaan yang variabelnya berpangkat satu. Bentuk umum: ax + b = 0</p>
          <ul>
            <li><strong>Contoh 1:</strong> 2x + 5 = 11, maka x = 3</li>
            <li><strong>Contoh 2:</strong> 3x - 7 = 8, maka x = 5</li>
            <li><strong>Contoh 3:</strong> 5x + 10 = 25, maka x = 3</li>
          </ul>

          <h2>Sistem Persamaan Linear</h2>
          <p>Sistem persamaan linear adalah kumpulan dua atau lebih persamaan linear yang saling berhubungan.</p>
          <p>Metode penyelesaian: Substitusi, Eliminasi, dan Matriks</p>
        `,
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'pdf',
        createdAt: '2025-11-10T10:00:00.000Z'
      },
      {
        id: 'material-2',
        classId: class1Id,
        teacherId: teacherId,
        title: 'Fungsi Kuadrat dan Grafik',
        description: 'Pembelajaran tentang fungsi kuadrat, rumus abc, dan cara menggambar grafik parabola',
        content: `
          <h2>Fungsi Kuadrat</h2>
          <p>Fungsi kuadrat adalah fungsi dengan bentuk f(x) = ax² + bx + c, dimana a ≠ 0</p>
          
          <h2>Rumus ABC</h2>
          <p>Untuk mencari akar persamaan kuadrat: x = (-b ± √(b² - 4ac)) / 2a</p>
          <ul>
            <li><strong>Diskriminan:</strong> D = b² - 4ac</li>
            <li>Jika D > 0: memiliki 2 akar real berbeda</li>
            <li>Jika D = 0: memiliki 2 akar real sama</li>
            <li>Jika D < 0: tidak memiliki akar real</li>
          </ul>

          <h2>Grafik Parabola</h2>
          <p>Grafik fungsi kuadrat berbentuk parabola. Jika a > 0 membuka ke atas, jika a < 0 membuka ke bawah.</p>
        `,
        fileUrl: 'https://docs.google.com/presentation/d/1234567890/preview',
        fileType: 'ppt',
        createdAt: '2025-11-12T10:00:00.000Z'
      },
      // Class 2 Materials
      {
        id: 'material-3',
        classId: class2Id,
        teacherId: teacherId,
        title: 'Pengenalan Aljabar Linear',
        description: 'Materi dasar tentang aljabar linear, persamaan linear, dan sistem persamaan',
        content: `
          <h2>Pengantar Aljabar Linear</h2>
          <p>Aljabar linear adalah cabang matematika yang mempelajari vektor, ruang vektor, transformasi linear, dan sistem persamaan linear.</p>
          
          <h2>Persamaan Linear</h2>
          <p>Persamaan linear adalah persamaan yang variabelnya berpangkat satu. Bentuk umum: ax + b = 0</p>
          <ul>
            <li><strong>Contoh 1:</strong> 2x + 5 = 11, maka x = 3</li>
            <li><strong>Contoh 2:</strong> 3x - 7 = 8, maka x = 5</li>
            <li><strong>Contoh 3:</strong> 5x + 10 = 25, maka x = 3</li>
          </ul>

          <h2>Sistem Persamaan Linear</h2>
          <p>Sistem persamaan linear adalah kumpulan dua atau lebih persamaan linear yang saling berhubungan.</p>
          <p>Metode penyelesaian: Substitusi, Eliminasi, dan Matriks</p>
        `,
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileType: 'pdf',
        createdAt: '2025-11-10T11:00:00.000Z'
      },
      {
        id: 'material-4',
        classId: class2Id,
        teacherId: teacherId,
        title: 'Fungsi Kuadrat dan Grafik',
        description: 'Pembelajaran tentang fungsi kuadrat, rumus abc, dan cara menggambar grafik parabola',
        content: `
          <h2>Fungsi Kuadrat</h2>
          <p>Fungsi kuadrat adalah fungsi dengan bentuk f(x) = ax² + bx + c, dimana a ≠ 0</p>
          
          <h2>Rumus ABC</h2>
          <p>Untuk mencari akar persamaan kuadrat: x = (-b ± √(b² - 4ac)) / 2a</p>
          <ul>
            <li><strong>Diskriminan:</strong> D = b² - 4ac</li>
            <li>Jika D > 0: memiliki 2 akar real berbeda</li>
            <li>Jika D = 0: memiliki 2 akar real sama</li>
            <li>Jika D < 0: tidak memiliki akar real</li>
          </ul>

          <h2>Grafik Parabola</h2>
          <p>Grafik fungsi kuadrat berbentuk parabola. Jika a > 0 membuka ke atas, jika a < 0 membuka ke bawah.</p>
        `,
        fileUrl: 'https://docs.google.com/presentation/d/1234567890/preview',
        fileType: 'ppt',
        createdAt: '2025-11-12T11:00:00.000Z'
      }
    ];

    // Create quizzes (3 per class)
    const quizzes: Quiz[] = [
      // Class 1 Quizzes
      {
        id: 'quiz-1',
        classId: class1Id,
        teacherId: teacherId,
        title: 'Quiz Aljabar Linear',
        description: 'Quiz tentang persamaan linear dan sistem persamaan linear',
        timeLimit: 30,
        isActive: true,
        questions: [
          {
            id: 'q1-1',
            questionText: 'Jika 2x + 5 = 11, berapakah nilai x?',
            options: ['2', '3', '4', '5'],
            correctAnswer: 1
          },
          {
            id: 'q1-2',
            questionText: 'Bentuk umum persamaan linear adalah?',
            options: ['ax² + bx + c = 0', 'ax + b = 0', 'a/x + b = 0', 'ax³ + b = 0'],
            correctAnswer: 1
          },
          {
            id: 'q1-3',
            questionText: 'Jika 3x - 7 = 8, berapakah nilai x?',
            options: ['3', '4', '5', '6'],
            correctAnswer: 2
          },
          {
            id: 'q1-4',
            questionText: 'Metode apa yang digunakan untuk menyelesaikan sistem persamaan linear?',
            options: ['Turunan', 'Substitusi dan Eliminasi', 'Integral', 'Limit'],
            correctAnswer: 1
          },
          {
            id: 'q1-5',
            questionText: 'Jika 5x + 10 = 25, berapakah nilai x?',
            options: ['1', '2', '3', '4'],
            correctAnswer: 2
          }
        ],
        createdAt: '2025-11-15T10:00:00.000Z'
      },
      {
        id: 'quiz-2',
        classId: class1Id,
        teacherId: teacherId,
        title: 'Quiz Fungsi Kuadrat',
        description: 'Quiz tentang fungsi kuadrat dan grafik parabola',
        timeLimit: 30,
        isActive: true,
        questions: [
          {
            id: 'q2-1',
            questionText: 'Bentuk umum fungsi kuadrat adalah?',
            options: ['f(x) = ax + b', 'f(x) = ax² + bx + c', 'f(x) = a/x', 'f(x) = ax³'],
            correctAnswer: 1
          },
          {
            id: 'q2-2',
            questionText: 'Apa yang dimaksud dengan diskriminan dalam persamaan kuadrat?',
            options: ['b² + 4ac', 'b² - 4ac', '4ac - b²', 'b + 4ac'],
            correctAnswer: 1
          },
          {
            id: 'q2-3',
            questionText: 'Jika diskriminan > 0, maka persamaan kuadrat memiliki?',
            options: ['Tidak ada akar real', '1 akar real', '2 akar real berbeda', '2 akar real sama'],
            correctAnswer: 2
          },
          {
            id: 'q2-4',
            questionText: 'Grafik fungsi kuadrat berbentuk?',
            options: ['Lingkaran', 'Garis lurus', 'Parabola', 'Hiperbola'],
            correctAnswer: 2
          },
          {
            id: 'q2-5',
            questionText: 'Jika a > 0 pada f(x) = ax² + bx + c, parabola membuka ke?',
            options: ['Atas', 'Bawah', 'Kiri', 'Kanan'],
            correctAnswer: 0
          }
        ],
        createdAt: '2025-11-17T10:00:00.000Z'
      },
      {
        id: 'quiz-3',
        classId: class1Id,
        teacherId: teacherId,
        title: 'Quiz Matematika Lanjutan',
        description: 'Quiz gabungan tentang aljabar dan fungsi kuadrat',
        timeLimit: 40,
        isActive: true,
        questions: [
          {
            id: 'q3-1',
            questionText: 'Jika 4x - 12 = 0, berapakah nilai x?',
            options: ['2', '3', '4', '5'],
            correctAnswer: 1
          },
          {
            id: 'q3-2',
            questionText: 'Rumus ABC digunakan untuk mencari?',
            options: ['Turunan fungsi', 'Akar persamaan kuadrat', 'Luas segitiga', 'Volume kubus'],
            correctAnswer: 1
          },
          {
            id: 'q3-3',
            questionText: 'Jika diskriminan = 0, maka persamaan kuadrat memiliki?',
            options: ['Tidak ada akar', '1 akar kembar', '2 akar berbeda', '3 akar'],
            correctAnswer: 1
          },
          {
            id: 'q3-4',
            questionText: 'Persamaan 2x + 3y = 12 dan x - y = 1 diselesaikan dengan metode?',
            options: ['Pemfaktoran', 'Substitusi atau Eliminasi', 'Rumus ABC', 'Integral'],
            correctAnswer: 1
          },
          {
            id: 'q3-5',
            questionText: 'Titik puncak parabola pada fungsi kuadrat disebut?',
            options: ['Vertex', 'Fokus', 'Direktris', 'Asimtot'],
            correctAnswer: 0
          }
        ],
        createdAt: '2025-11-20T10:00:00.000Z'
      },
      // Class 2 Quizzes
      {
        id: 'quiz-4',
        classId: class2Id,
        teacherId: teacherId,
        title: 'Quiz Aljabar Linear',
        description: 'Quiz tentang persamaan linear dan sistem persamaan linear',
        timeLimit: 30,
        isActive: true,
        questions: [
          {
            id: 'q4-1',
            questionText: 'Jika 2x + 5 = 11, berapakah nilai x?',
            options: ['2', '3', '4', '5'],
            correctAnswer: 1
          },
          {
            id: 'q4-2',
            questionText: 'Bentuk umum persamaan linear adalah?',
            options: ['ax² + bx + c = 0', 'ax + b = 0', 'a/x + b = 0', 'ax³ + b = 0'],
            correctAnswer: 1
          },
          {
            id: 'q4-3',
            questionText: 'Jika 3x - 7 = 8, berapakah nilai x?',
            options: ['3', '4', '5', '6'],
            correctAnswer: 2
          },
          {
            id: 'q4-4',
            questionText: 'Metode apa yang digunakan untuk menyelesaikan sistem persamaan linear?',
            options: ['Turunan', 'Substitusi dan Eliminasi', 'Integral', 'Limit'],
            correctAnswer: 1
          },
          {
            id: 'q4-5',
            questionText: 'Jika 5x + 10 = 25, berapakah nilai x?',
            options: ['1', '2', '3', '4'],
            correctAnswer: 2
          }
        ],
        createdAt: '2025-11-15T11:00:00.000Z'
      },
      {
        id: 'quiz-5',
        classId: class2Id,
        teacherId: teacherId,
        title: 'Quiz Fungsi Kuadrat',
        description: 'Quiz tentang fungsi kuadrat dan grafik parabola',
        timeLimit: 30,
        isActive: true,
        questions: [
          {
            id: 'q5-1',
            questionText: 'Bentuk umum fungsi kuadrat adalah?',
            options: ['f(x) = ax + b', 'f(x) = ax² + bx + c', 'f(x) = a/x', 'f(x) = ax³'],
            correctAnswer: 1
          },
          {
            id: 'q5-2',
            questionText: 'Apa yang dimaksud dengan diskriminan dalam persamaan kuadrat?',
            options: ['b² + 4ac', 'b² - 4ac', '4ac - b²', 'b + 4ac'],
            correctAnswer: 1
          },
          {
            id: 'q5-3',
            questionText: 'Jika diskriminan > 0, maka persamaan kuadrat memiliki?',
            options: ['Tidak ada akar real', '1 akar real', '2 akar real berbeda', '2 akar real sama'],
            correctAnswer: 2
          },
          {
            id: 'q5-4',
            questionText: 'Grafik fungsi kuadrat berbentuk?',
            options: ['Lingkaran', 'Garis lurus', 'Parabola', 'Hiperbola'],
            correctAnswer: 2
          },
          {
            id: 'q5-5',
            questionText: 'Jika a > 0 pada f(x) = ax² + bx + c, parabola membuka ke?',
            options: ['Atas', 'Bawah', 'Kiri', 'Kanan'],
            correctAnswer: 0
          }
        ],
        createdAt: '2025-11-17T11:00:00.000Z'
      },
      {
        id: 'quiz-6',
        classId: class2Id,
        teacherId: teacherId,
        title: 'Quiz Matematika Lanjutan',
        description: 'Quiz gabungan tentang aljabar dan fungsi kuadrat',
        timeLimit: 40,
        isActive: true,
        questions: [
          {
            id: 'q6-1',
            questionText: 'Jika 4x - 12 = 0, berapakah nilai x?',
            options: ['2', '3', '4', '5'],
            correctAnswer: 1
          },
          {
            id: 'q6-2',
            questionText: 'Rumus ABC digunakan untuk mencari?',
            options: ['Turunan fungsi', 'Akar persamaan kuadrat', 'Luas segitiga', 'Volume kubus'],
            correctAnswer: 1
          },
          {
            id: 'q6-3',
            questionText: 'Jika diskriminan = 0, maka persamaan kuadrat memiliki?',
            options: ['Tidak ada akar', '1 akar kembar', '2 akar berbeda', '3 akar'],
            correctAnswer: 1
          },
          {
            id: 'q6-4',
            questionText: 'Persamaan 2x + 3y = 12 dan x - y = 1 diselesaikan dengan metode?',
            options: ['Pemfaktoran', 'Substitusi atau Eliminasi', 'Rumus ABC', 'Integral'],
            correctAnswer: 1
          },
          {
            id: 'q6-5',
            questionText: 'Titik puncak parabola pada fungsi kuadrat disebut?',
            options: ['Vertex', 'Fokus', 'Direktris', 'Asimtot'],
            correctAnswer: 0
          }
        ],
        createdAt: '2025-11-20T11:00:00.000Z'
      }
    ];

    // Create quiz submissions (Eka Yunizar sudah mengerjakan quiz-1 dari class 1)
    const submissions: QuizSubmission[] = [
      {
        id: 'submission-1',
        quizId: 'quiz-1',
        studentId: studentId,
        classId: class1Id,
        answers: [1, 1, 2, 1, 2], // semua benar
        score: 100,
        timeTaken: 18,
        submittedAt: '2025-11-15T14:30:00.000Z'
      }
    ];

    // Generate random submissions untuk siswa lain di quiz-1
    const randomScores = [92, 88, 85, 78, 75, 72, 70, 68, 65, 60, 58, 55, 50, 48];
    allStudentIds.slice(1).forEach((sid, index) => {
      if (index < 14) {
        submissions.push({
          id: `submission-${index + 2}`,
          quizId: 'quiz-1',
          studentId: sid,
          classId: class1Id,
          answers: [1, 1, 2, 1, 2],
          score: randomScores[index],
          timeTaken: 20 + Math.floor(Math.random() * 10),
          submittedAt: new Date(Date.now() - Math.random() * 86400000 * 2).toISOString()
        });
      }
    });

    // Save to localStorage
    localStorage.setItem('queez_users', JSON.stringify([teacher, ...students]));
    localStorage.setItem('queez_classes', JSON.stringify(classes));
    localStorage.setItem('queez_materials', JSON.stringify(materials));
    localStorage.setItem('queez_quizzes', JSON.stringify(quizzes));
    localStorage.setItem('queez_submissions', JSON.stringify(submissions));
    localStorage.setItem('queez_notes', JSON.stringify([]));
    localStorage.setItem('queez_todos', JSON.stringify([]));
    localStorage.setItem('queez_notifications', JSON.stringify([]));
    localStorage.setItem('queez_seed_version', SEED_VERSION);
  }
};

// Get all users
export const getUsers = (): User[] => {
  const data = localStorage.getItem('queez_users');
  return data ? JSON.parse(data) : [];
};

// Get user by email
export const getUserByEmail = (email: string): User | null => {
  const users = getUsers();
  return users.find(u => u.email === email) || null;
};

// Get user by id
export const getUserById = (id: string): User | null => {
  const users = getUsers();
  return users.find(u => u.id === id) || null;
};

// Create user
export const createUser = (user: Omit<User, 'id' | 'createdAt'>): User => {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: `user-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  localStorage.setItem('queez_users', JSON.stringify(users));
  return newUser;
};

// Update user
export const updateUser = (id: string, updates: Partial<User>): User | null => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;
  
  users[index] = { ...users[index], ...updates };
  localStorage.setItem('queez_users', JSON.stringify(users));
  return users[index];
};

// Get all classes
export const getClasses = (): Class[] => {
  const data = localStorage.getItem('queez_classes');
  return data ? JSON.parse(data) : [];
};

// Get classes by teacher
export const getClassesByTeacher = (teacherId: string): Class[] => {
  const classes = getClasses();
  return classes.filter(c => c.teacherId === teacherId);
};

// Get classes by student
export const getClassesByStudent = (studentId: string): Class[] => {
  const classes = getClasses();
  return classes.filter(c => c.studentIds.includes(studentId));
};

// Get class by id
export const getClassById = (id: string): Class | null => {
  const classes = getClasses();
  return classes.find(c => c.id === id) || null;
};

// Get class by code
export const getClassByCode = (code: string): Class | null => {
  const classes = getClasses();
  return classes.find(c => c.code === code) || null;
};

// Create class
export const createClass = (classData: Omit<Class, 'id' | 'createdAt'>): Class => {
  const classes = getClasses();
  const newClass: Class = {
    ...classData,
    id: `class-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  classes.push(newClass);
  localStorage.setItem('queez_classes', JSON.stringify(classes));
  return newClass;
};

// Update class
export const updateClass = (id: string, updates: Partial<Class>): Class | null => {
  const classes = getClasses();
  const index = classes.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  classes[index] = { ...classes[index], ...updates };
  localStorage.setItem('queez_classes', JSON.stringify(classes));
  return classes[index];
};

// Join class by code
export const joinClassByCode = (studentId: string, code: string): Class | null => {
  const classes = getClasses();
  const classIndex = classes.findIndex(c => c.code === code);
  if (classIndex === -1) return null;
  
  if (!classes[classIndex].studentIds.includes(studentId)) {
    classes[classIndex].studentIds.push(studentId);
    localStorage.setItem('queez_classes', JSON.stringify(classes));
  }
  
  return classes[classIndex];
};

// Get all materials
export const getMaterials = (): Material[] => {
  const data = localStorage.getItem('queez_materials');
  return data ? JSON.parse(data) : [];
};

// Get materials by class
export const getMaterialsByClass = (classId: string): Material[] => {
  const materials = getMaterials();
  return materials.filter(m => m.classId === classId);
};

// Get material by id
export const getMaterialById = (id: string): Material | null => {
  const materials = getMaterials();
  return materials.find(m => m.id === id) || null;
};

// Create material
export const createMaterial = (material: Omit<Material, 'id' | 'createdAt'>): Material => {
  const materials = getMaterials();
  const newMaterial: Material = {
    ...material,
    id: `material-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  materials.push(newMaterial);
  try {
    // Avoid storing large base64 blobs in localStorage
    const safeMaterials = materials.map(m => {
      if (m.fileUrl && typeof m.fileUrl === 'string' && (m.fileUrl.startsWith('data:') || m.fileUrl.length > 200000)) {
        return { ...m, fileUrl: undefined };
      }
      return m;
    });
    localStorage.setItem('queez_materials', JSON.stringify(safeMaterials));
  } catch (err) {
    console.error('Failed to write queez_materials in createMaterial:', err);
    try {
      const minimal = materials.map(m => ({ ...m, fileUrl: undefined }));
      localStorage.setItem('queez_materials', JSON.stringify(minimal));
    } catch (err2) {
      console.error('Aggressive prune failed in createMaterial, skipping local cache write.', err2);
    }
  }
  return newMaterial;
};

// Update material
export const updateMaterial = (id: string, updates: Partial<Material>): Material | null => {
  const materials = getMaterials();
  const index = materials.findIndex(m => m.id === id);
  if (index === -1) return null;
  
  materials[index] = { ...materials[index], ...updates };
  try {
    const safeMaterials = materials.map(m => {
      if (m.fileUrl && typeof m.fileUrl === 'string' && (m.fileUrl.startsWith('data:') || m.fileUrl.length > 200000)) {
        return { ...m, fileUrl: undefined };
      }
      return m;
    });
    localStorage.setItem('queez_materials', JSON.stringify(safeMaterials));
  } catch (err) {
    console.error('Failed to write queez_materials in updateMaterial:', err);
    try {
      const minimal = materials.map(m => ({ ...m, fileUrl: undefined }));
      localStorage.setItem('queez_materials', JSON.stringify(minimal));
    } catch (err2) {
      console.error('Aggressive prune failed in updateMaterial, skipping local cache write.', err2);
    }
  }
  return materials[index];
};

// Delete material
export const deleteMaterial = (id: string): boolean => {
  const materials = getMaterials();
  const filtered = materials.filter(m => m.id !== id);
  try {
    localStorage.setItem('queez_materials', JSON.stringify(filtered));
  } catch (err) {
    console.error('Failed to write queez_materials in deleteMaterial:', err);
  }
  return true;
};

// Get all quizzes
export const getQuizzes = (): Quiz[] => {
  const data = localStorage.getItem('queez_quizzes');
  return data ? JSON.parse(data) : [];
};

// Get quizzes by class
export const getQuizzesByClass = (classId: string): Quiz[] => {
  const quizzes = getQuizzes();
  return quizzes.filter(q => q.classId === classId);
};

// Get quiz by id
export const getQuizById = (id: string): Quiz | null => {
  const quizzes = getQuizzes();
  return quizzes.find(q => q.id === id) || null;
};

// Create quiz
export const createQuiz = (quiz: Omit<Quiz, 'id' | 'createdAt'>): Quiz => {
  const quizzes = getQuizzes();
  const newQuiz: Quiz = {
    ...quiz,
    id: `quiz-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  quizzes.push(newQuiz);
  localStorage.setItem('queez_quizzes', JSON.stringify(quizzes));
  return newQuiz;
};

// Update quiz
export const updateQuiz = (id: string, updates: Partial<Quiz>): Quiz | null => {
  const quizzes = getQuizzes();
  const index = quizzes.findIndex(q => q.id === id);
  if (index === -1) return null;
  
  quizzes[index] = { ...quizzes[index], ...updates };
  localStorage.setItem('queez_quizzes', JSON.stringify(quizzes));
  return quizzes[index];
};

// Delete quiz
export const deleteQuiz = (id: string): boolean => {
  const quizzes = getQuizzes();
  const filtered = quizzes.filter(q => q.id !== id);
  localStorage.setItem('queez_quizzes', JSON.stringify(filtered));
  return true;
};

// Get all submissions
export const getSubmissions = (): QuizSubmission[] => {
  const data = localStorage.getItem('queez_submissions');
  return data ? JSON.parse(data) : [];
};

// Get submissions by quiz
export const getSubmissionsByQuiz = (quizId: string): QuizSubmission[] => {
  const submissions = getSubmissions();
  return submissions.filter(s => s.quizId === quizId);
};

// Get submissions by student
export const getSubmissionsByStudent = (studentId: string): QuizSubmission[] => {
  const submissions = getSubmissions();
  return submissions.filter(s => s.studentId === studentId);
};

// Get submission by quiz and student
export const getSubmissionByQuizAndStudent = (quizId: string, studentId: string): QuizSubmission | null => {
  const submissions = getSubmissions();
  return submissions.find(s => s.quizId === quizId && s.studentId === studentId) || null;
};

// Create submission
export const createSubmission = (submission: Omit<QuizSubmission, 'id' | 'submittedAt'>): QuizSubmission => {
  const submissions = getSubmissions();
  const newSubmission: QuizSubmission = {
    ...submission,
    id: `submission-${Date.now()}`,
    submittedAt: new Date().toISOString()
  };
  submissions.push(newSubmission);
  localStorage.setItem('queez_submissions', JSON.stringify(submissions));
  return newSubmission;
};

// Get all notes
export const getNotes = (): Note[] => {
  const data = localStorage.getItem('queez_notes');
  return data ? JSON.parse(data) : [];
};

// Get notes by user
export const getNotesByUser = (userId: string): Note[] => {
  const notes = getNotes();
  return notes.filter(n => n.userId === userId);
};

// Get note by id
export const getNoteById = (id: string): Note | null => {
  const notes = getNotes();
  return notes.find(n => n.id === id) || null;
};

// Create note
export const createNote = (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note => {
  const notes = getNotes();
  const now = new Date().toISOString();
  const newNote: Note = {
    ...note,
    id: `note-${Date.now()}`,
    createdAt: now,
    updatedAt: now
  };
  notes.push(newNote);
  localStorage.setItem('queez_notes', JSON.stringify(notes));
  return newNote;
};

// Update note
export const updateNote = (id: string, updates: Partial<Note>): Note | null => {
  const notes = getNotes();
  const index = notes.findIndex(n => n.id === id);
  if (index === -1) return null;
  
  notes[index] = { 
    ...notes[index], 
    ...updates,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem('queez_notes', JSON.stringify(notes));
  return notes[index];
};

// Delete note
export const deleteNote = (id: string): boolean => {
  const notes = getNotes();
  const filtered = notes.filter(n => n.id !== id);
  localStorage.setItem('queez_notes', JSON.stringify(filtered));
  return true;
};

// Get all todos
export const getTodos = (): Todo[] => {
  const data = localStorage.getItem('queez_todos');
  return data ? JSON.parse(data) : [];
};

// Get todos by user
export const getTodosByUser = (userId: string): Todo[] => {
  const todos = getTodos();
  return todos.filter(t => t.userId === userId);
};

// Get todo by id
export const getTodoById = (id: string): Todo | null => {
  const todos = getTodos();
  return todos.find(t => t.id === id) || null;
};

// Create todo
export const createTodo = (todo: Omit<Todo, 'id' | 'createdAt'>): Todo => {
  const todos = getTodos();
  const newTodo: Todo = {
    ...todo,
    id: `todo-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  todos.push(newTodo);
  localStorage.setItem('queez_todos', JSON.stringify(todos));
  return newTodo;
};

// Update todo
export const updateTodo = (id: string, updates: Partial<Todo>): Todo | null => {
  const todos = getTodos();
  const index = todos.findIndex(t => t.id === id);
  if (index === -1) return null;
  
  todos[index] = { 
    ...todos[index], 
    ...updates
  };
  localStorage.setItem('queez_todos', JSON.stringify(todos));
  return todos[index];
};

// Delete todo
export const deleteTodo = (id: string): boolean => {
  const todos = getTodos();
  const filtered = todos.filter(t => t.id !== id);
  localStorage.setItem('queez_todos', JSON.stringify(filtered));
  return true;
};

// Get all notifications
export const getNotifications = (): Notification[] => {
  const data = localStorage.getItem('queez_notifications');
  return data ? JSON.parse(data) : [];
};

// Get notifications by user
export const getNotificationsByUser = (userId: string): Notification[] => {
  const notifications = getNotifications();
  return notifications.filter(n => n.userId === userId);
};

// Create notification
export const createNotification = (notification: Omit<Notification, 'id' | 'createdAt'>): Notification => {
  const notifications = getNotifications();
  const newNotification: Notification = {
    ...notification,
    id: `notification-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  notifications.push(newNotification);
  localStorage.setItem('queez_notifications', JSON.stringify(notifications));
  return newNotification;
};

// Mark notification as read
export const markNotificationAsRead = (id: string): boolean => {
  const notifications = getNotifications();
  const index = notifications.findIndex(n => n.id === id);
  if (index === -1) return false;
  
  notifications[index].isRead = true;
  localStorage.setItem('queez_notifications', JSON.stringify(notifications));
  return true;
};

// Delete notification
export const deleteNotification = (id: string): boolean => {
  const notifications = getNotifications();
  const filtered = notifications.filter(n => n.id !== id);
  localStorage.setItem('queez_notifications', JSON.stringify(filtered));
  return true;
};

// Generate class code
export const generateClassCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// On module load: migrate extremely large/base64 fileUrl entries to `queez_material_files` map
// to avoid localStorage quota issues while still preserving preview data.
(() => {
  try {
    console.log('🔄 LocalStorage: Starting module-load migration...');
    const raw = localStorage.getItem('queez_materials');
    if (!raw) {
      console.log('ℹ️ LocalStorage: queez_materials is empty, skipping migration');
      return;
    }
    
    const materials: Material[] = JSON.parse(raw);
    let changed = false;
    let migratedCount = 0;

    const filesKey = 'queez_material_files';
    const existingFilesRaw = localStorage.getItem(filesKey);
    const filesMap: Record<string, string> = existingFilesRaw ? JSON.parse(existingFilesRaw) : {};

    const migrated = materials.map(m => {
      if (m.fileUrl && typeof m.fileUrl === 'string' && (m.fileUrl.startsWith('data:') || m.fileUrl.length > 200000)) {
        // Move the large/base64 file into filesMap under the material id
        filesMap[m.id] = m.fileUrl;
        changed = true;
        migratedCount++;
        console.log('  → Migrated material:', m.id, 'fileUrl length:', m.fileUrl.length);
        return { ...m, fileUrl: `local:${m.id}` };
      }
      return m;
    });

    if (changed) {
      try {
        localStorage.setItem(filesKey, JSON.stringify(filesMap));
        localStorage.setItem('queez_materials', JSON.stringify(migrated));
        console.log(`✅ LocalStorage: Migrated ${migratedCount} materials with large fileUrl to queez_material_files`);
      } catch (err) {
        console.warn('LocalStorage migration failed:', err);
      }
    } else {
      console.log('ℹ️ LocalStorage: No large fileUrl entries to migrate');
    }
  } catch (err) {
    console.error('❌ Error during localStorage materials migration:', err);
  }
})();