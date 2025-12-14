// API wrapper for quiz backend (with localStorage fallback)

const API_URL = 'http://localhost:8000'; // Update with actual backend URL

export const quizProcessApi = {
  // Submit quiz
  async submitQuiz(data: { quiz_code: string; answers: Record<number, string> }) {
    try {
      const response = await fetch(`${API_URL}/api/quiz/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      console.log('Backend unavailable, using localStorage fallback');
      // Save submission to localStorage as fallback
      const submissionKey = `quiz_submission_${data.quiz_code}`;
      localStorage.setItem(submissionKey, JSON.stringify({
        ...data,
        submittedAt: new Date().toISOString(),
        fallback: true
      }));
      // Return success response instead of throwing
      return { success: true, message: 'Quiz submitted locally (offline mode)', fallback: true };
    }
  },

  // Update realtime progress
  async updateRealtimeProgress(data: {
    quiz_id: string;
    student_id: string;
    student_name: string;
    current_question: number;
    correct_answers: number;
    wrong_answers: number;
    score: number;
    is_active: boolean;
  }) {
    try {
      const response = await fetch(`${API_URL}/api/quiz/realtime-progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      console.log('Backend unavailable, saving realtime progress to localStorage');
      // Save to localStorage as fallback
      const sessionKey = `quiz_session_${data.quiz_id}`;
      const session = JSON.parse(localStorage.getItem(sessionKey) || '{"students":[]}');

      const studentIndex = session.students.findIndex((s: any) => s.id === data.student_id);
      const studentData = {
        id: data.student_id,
        name: data.student_name,
        avatar: `https://ui-avatars.com/api/?name=${data.student_name.charAt(0)}&background=4fb6e1&color=fff`,
        currentQuestion: data.current_question,
        correctAnswers: data.correct_answers,
        wrongAnswers: data.wrong_answers,
        score: data.score,
        isActive: data.is_active,
      };

      if (studentIndex >= 0) {
        session.students[studentIndex] = studentData;
      } else {
        session.students.push(studentData);
      }

      localStorage.setItem(sessionKey, JSON.stringify(session));
      // Return success response instead of throwing error
      return { success: true, message: 'Progress saved locally (offline mode)', fallback: true };
    }
  },
};
