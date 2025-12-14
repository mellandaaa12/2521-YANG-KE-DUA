// Quiz Storage Utility for Local Storage Management

export interface Question {
  id: string;
  text: string;
  options: { text: string; isCorrect: boolean }[];
  hint?: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  code: string;
  questions: Question[];
  created_at: string;
  isGameQuiz?: boolean;
}

export interface StudentResult {
  id: string;
  studentId: string;
  studentName: string;
  avatar: string;
  correctAnswers: number;
  wrongAnswers: number;
  score: number;
  points: number;
  percentage: number;
  completedAt: string;
}

export interface QuizSessionStudent {
  id: string;
  name: string;
  avatar: string;
  currentQuestion: number;
  correctAnswers: number;
  wrongAnswers: number;
  score: number;
  isActive: boolean;
}

export interface QuizSession {
  quizId: string;
  students: QuizSessionStudent[];
}

// Get quiz by ID
export async function getQuizById(quizId: string): Promise<Quiz | null> {
  const allQuizzes = JSON.parse(localStorage.getItem('queez_kv_quizzes') || '[]');
  
  let quiz = allQuizzes.find((q: any) => q.id === quizId);
  
  // If not found and it's the demo game quiz, create it
  if (!quiz && quizId === 'q_eksponen') {
    quiz = {
      id: 'q_eksponen',
      title: 'Tugas Eksponen Kelas X',
      description: '🎮 Quiz gamifikasi berbasis Mario Game!',
      code: 'EKSPONEN2024',
      questions: [
        {
          id: '1',
          text: 'Berapakah hasil dari 2³ × 2⁴?',
          options: [
            { text: '2⁷', isCorrect: true },
            { text: '2¹²', isCorrect: false },
            { text: '4⁷', isCorrect: false },
            { text: '8⁷', isCorrect: false }
          ],
          hint: 'Ingat: ketika mengalikan bilangan berpangkat dengan basis sama, pangkatnya dijumlahkan!'
        },
        {
          id: '2',
          text: 'Sederhanakan: (x²)³',
          options: [
            { text: 'x⁵', isCorrect: false },
            { text: 'x⁶', isCorrect: true },
            { text: 'x⁸', isCorrect: false },
            { text: 'x⁹', isCorrect: false }
          ],
          hint: 'Pangkat dipangkatkan = kalikan kedua pangkatnya'
        },
        {
          id: '3',
          text: 'Hasil dari 5⁰ adalah?',
          options: [
            { text: '0', isCorrect: false },
            { text: '1', isCorrect: true },
            { text: '5', isCorrect: false },
            { text: 'Tidak terdefinisi', isCorrect: false }
          ],
          hint: 'Semua bilangan (kecuali 0) dipangkatkan 0 hasilnya adalah...'
        },
        {
          id: '4',
          text: 'Berapakah 8²/³?',
          options: [
            { text: '2', isCorrect: false },
            { text: '4', isCorrect: true },
            { text: '8', isCorrect: false },
            { text: '16', isCorrect: false }
          ],
          hint: '8²/³ = ³√(8²) atau (³√8)²'
        },
        {
          id: '5',
          text: 'Jika 2ˣ = 32, berapa nilai x?',
          options: [
            { text: '3', isCorrect: false },
            { text: '4', isCorrect: false },
            { text: '5', isCorrect: true },
            { text: '6', isCorrect: false }
          ],
          hint: '32 adalah hasil dari 2 dipangkatkan berapa?'
        }
      ],
      created_at: new Date().toISOString(),
      isGameQuiz: true
    };
    
    // Save it for future use
    allQuizzes.push(quiz);
    localStorage.setItem('queez_kv_quizzes', JSON.stringify(allQuizzes));
  }
  
  return quiz || null;
}

// Save quiz result
export function saveQuizResult(quizId: string, result: any) {
  const results = JSON.parse(localStorage.getItem(`quiz_results_${quizId}`) || '[]');
  results.push(result);
  localStorage.setItem(`quiz_results_${quizId}`, JSON.stringify(results));
}

// Get quiz session
export function getQuizSession(quizId: string): QuizSession | null {
  const session = localStorage.getItem(`quiz_session_${quizId}`);
  return session ? JSON.parse(session) : null;
}

// Save quiz session
export function saveQuizSession(quizId: string, session: QuizSession) {
  localStorage.setItem(`quiz_session_${quizId}`, JSON.stringify(session));
}

// Update quiz session
export function updateQuizSession(quizId: string, students: QuizSessionStudent[]) {
  const session = getQuizSession(quizId) || { quizId, students: [] };
  session.students = students;
  saveQuizSession(quizId, session);
}

// Add student result
export function addStudentResult(quizId: string, result: StudentResult) {
  const results = JSON.parse(localStorage.getItem(`quiz_leaderboard_${quizId}`) || '[]');
  
  // Remove previous result from same student if exists
  const filteredResults = results.filter((r: StudentResult) => r.studentId !== result.studentId);
  filteredResults.push(result);
  
  // Sort by score descending
  filteredResults.sort((a: StudentResult, b: StudentResult) => b.score - a.score);
  
  localStorage.setItem(`quiz_leaderboard_${quizId}`, JSON.stringify(filteredResults));
  
  console.log('✅ Leaderboard updated:', filteredResults);
}

// Get leaderboard
export function getLeaderboard(quizId: string): StudentResult[] {
  const results = JSON.parse(localStorage.getItem(`quiz_leaderboard_${quizId}`) || '[]');
  return results.sort((a: StudentResult, b: StudentResult) => b.score - a.score);
}

// Generate avatar
export function generateStudentAvatar(name: string): string {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
  const initial = name.charAt(0).toUpperCase();
  const colorIndex = name.charCodeAt(0) % colors.length;
  
  return `https://ui-avatars.com/api/?name=${initial}&background=${colors[colorIndex].substring(1)}&color=fff&size=128`;
}
