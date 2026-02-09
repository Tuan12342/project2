const db = require('../config/db');

class QuizRepository {
  async getQuizById(quizId, includeCorrectAnswers = false) {
    const quizResult = await db.query(
      `SELECT id, course_id, lesson_id, title, time_limit_s, attempts_allowed, pass_score
       FROM quizzes
       WHERE id = $1`,
      [quizId]
    );

    if (quizResult.rows.length === 0) {
      return null;
    }

    const quiz = quizResult.rows[0];

    // Get questions with options
    const questionsResult = await db.query(
      `SELECT qq.id, qq.question, qq.qtype, qq.position, qq.points
       FROM quiz_questions qq
       WHERE qq.quiz_id = $1
       ORDER BY qq.position`,
      [quizId]
    );

    const questions = await Promise.all(
      questionsResult.rows.map(async (question) => {
        // Only include is_correct field if explicitly requested (after submission)
        const selectFields = includeCorrectAnswers
          ? 'id, option_text, is_correct, position'
          : 'id, option_text, position';
        
        const optionsResult = await db.query(
          `SELECT ${selectFields}
           FROM quiz_options
           WHERE question_id = $1
           ORDER BY position`,
          [question.id]
        );

        return {
          ...question,
          options: optionsResult.rows.map(opt => 
            includeCorrectAnswers 
              ? opt 
              : { ...opt, is_correct: false } // Send false by default to hide answer
          )
        };
      })
    );

    return {
      ...quiz,
      questions
    };
  }

  async getAttemptCount(quizId, studentId) {
    // Count all submitted attempts
    const result = await db.query(
      `SELECT COUNT(*) as count
       FROM quiz_attempts
       WHERE quiz_id = $1 AND student_id = $2 AND submitted_at IS NOT NULL`,
      [quizId, studentId]
    );
    return parseInt(result.rows[0].count);
  }

  // Check if student has any passed attempt
  async hasPassedAttempt(quizId, studentId) {
    console.log(`[REPO] Checking hasPassedAttempt - quizId: ${quizId}, studentId: ${studentId}`);
    const result = await db.query(
      `SELECT COUNT(*) as count
       FROM quiz_attempts
       WHERE quiz_id = $1 AND student_id = $2 AND submitted_at IS NOT NULL AND passed = true`,
      [quizId, studentId]
    );
    const count = parseInt(result.rows[0].count);
    console.log(`[REPO] hasPassedAttempt count: ${count}`);
    return count > 0;
  }

  // Get the most recent passed attempt
  async getPassedAttempt(quizId, studentId) {
    const result = await db.query(
      `SELECT id, attempt_no, started_at, submitted_at, score, passed
       FROM quiz_attempts
       WHERE quiz_id = $1 AND student_id = $2 AND submitted_at IS NOT NULL AND passed = true
       ORDER BY submitted_at DESC
       LIMIT 1`,
      [quizId, studentId]
    );
    return result.rows[0] || null;
  }

  // Count passed attempts (for limit checking after passing)
  async getPassedAttemptCount(quizId, studentId) {
    const result = await db.query(
      `SELECT COUNT(*) as count
       FROM quiz_attempts
       WHERE quiz_id = $1 AND student_id = $2 AND submitted_at IS NOT NULL AND passed = true`,
      [quizId, studentId]
    );
    return parseInt(result.rows[0].count);
  }

  // Get pending attempt (not yet submitted) for a student
  async getPendingAttempt(quizId, studentId) {
    const result = await db.query(
      `SELECT id, attempt_no, started_at
       FROM quiz_attempts
       WHERE quiz_id = $1 AND student_id = $2 AND submitted_at IS NULL
       ORDER BY started_at DESC
       LIMIT 1`,
      [quizId, studentId]
    );
    return result.rows[0] || null;
  }

  async createAttempt(quizId, studentId, attemptNo) {
    const result = await db.query(
      `INSERT INTO quiz_attempts (quiz_id, student_id, attempt_no, started_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING id, started_at`,
      [quizId, studentId, attemptNo]
    );
    return result.rows[0];
  }

  async submitAttempt(attemptId, score, passed) {
    await db.query(
      `UPDATE quiz_attempts
       SET submitted_at = NOW(), score = $2, passed = $3
       WHERE id = $1`,
      [attemptId, score, passed]
    );
  }

  async saveAnswer(attemptId, questionId, selectedOptionIds, isCorrect) {
    await db.query(
      `INSERT INTO quiz_attempt_answers (attempt_id, question_id, selected_option_ids, is_correct)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (attempt_id, question_id)
       DO UPDATE SET selected_option_ids = $3, is_correct = $4`,
      [attemptId, questionId, selectedOptionIds, isCorrect]
    );
  }

  async getQuizzesByCourse(courseId) {
    const result = await db.query(
      `SELECT q.id, q.lesson_id, q.title, q.time_limit_s, q.attempts_allowed, q.pass_score,
              l.title as lesson_title
       FROM quizzes q
       LEFT JOIN lessons l ON q.lesson_id = l.id
       WHERE q.course_id = $1
       ORDER BY q.id`,
      [courseId]
    );
    return result.rows;
  }

  async getStudentAttempts(quizId, studentId) {
    const result = await db.query(
      `SELECT id, attempt_no, started_at, submitted_at, score, passed
       FROM quiz_attempts
       WHERE quiz_id = $1 AND student_id = $2
       ORDER BY attempt_no DESC`,
      [quizId, studentId]
    );
    return result.rows;
  }

  async getAttemptAnswers(attemptId) {
    const result = await db.query(
      `SELECT question_id, selected_option_ids, is_correct
       FROM quiz_attempt_answers
       WHERE attempt_id = $1`,
      [attemptId]
    );
    return result.rows;
  }

  // ==== INSTRUCTOR QUESTION MANAGEMENT ====
  
  async addQuestion(quizId, instructorId, questionData) {
    const { question, qtype, points, options = [] } = questionData;
    
    // Verify quiz belongs to instructor
    const verifyResult = await db.query(
      `SELECT q.id, q.course_id
       FROM quizzes q
       JOIN courses c ON q.course_id = c.id
       WHERE q.id = $1 AND c.instructor_id = $2`,
      [quizId, instructorId]
    );
    
    if (verifyResult.rows.length === 0) {
      throw new Error('Quiz not found or access denied');
    }
    
    // Get next position
    const positionResult = await db.query(
      `SELECT COALESCE(MAX(position), 0) + 1 as next_position
       FROM quiz_questions
       WHERE quiz_id = $1`,
      [quizId]
    );
    const position = positionResult.rows[0].next_position;
    
    // Start transaction
    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      
      // Insert question
      const questionResult = await client.query(
        `INSERT INTO quiz_questions (quiz_id, question, qtype, position, points)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [quizId, question, qtype, position, points || 1]
      );
      const newQuestion = questionResult.rows[0];
      const questionId = newQuestion.id;
      
      // Insert options if provided
      if (options.length > 0) {
        for (let i = 0; i < options.length; i++) {
          const opt = options[i];
          await client.query(
            `INSERT INTO quiz_options (question_id, option_text, is_correct, position)
             VALUES ($1, $2, $3, $4)`,
            [questionId, opt.option_text, opt.is_correct || false, i + 1]
          );
        }
      }
      
      // Get question with options
      const optionsResult = await client.query(
        `SELECT id, option_text, is_correct, position
         FROM quiz_options
         WHERE question_id = $1
         ORDER BY position`,
        [questionId]
      );
      
      await client.query('COMMIT');
      
      return {
        ...newQuestion,
        options: optionsResult.rows
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateQuestion(questionId, instructorId, questionData) {
    const { question, qtype, points, options = [] } = questionData;
    
    // Verify question belongs to instructor's quiz
    const verifyResult = await db.query(
      `SELECT qq.id, qq.quiz_id
       FROM quiz_questions qq
       JOIN quizzes q ON qq.quiz_id = q.id
       JOIN courses c ON q.course_id = c.id
       WHERE qq.id = $1 AND c.instructor_id = $2`,
      [questionId, instructorId]
    );
    
    if (verifyResult.rows.length === 0) {
      throw new Error('Question not found or access denied');
    }
    
    // Start transaction
    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      
      // Update question
      const questionResult = await client.query(
        `UPDATE quiz_questions
         SET question = COALESCE($1, question),
             qtype = COALESCE($2, qtype),
             points = COALESCE($3, points)
         WHERE id = $4
         RETURNING *`,
        [question, qtype, points, questionId]
      );
      const updatedQuestion = questionResult.rows[0];
      
      // Update options if provided
      if (options.length > 0) {
        // Delete old options
        await client.query(
          `DELETE FROM quiz_options WHERE question_id = $1`,
          [questionId]
        );
        
        // Insert new options
        for (let i = 0; i < options.length; i++) {
          const opt = options[i];
          await client.query(
            `INSERT INTO quiz_options (question_id, option_text, is_correct, position)
             VALUES ($1, $2, $3, $4)`,
            [questionId, opt.option_text, opt.is_correct || false, i + 1]
          );
        }
      }
      
      // Get updated question with options
      const optionsResult = await client.query(
        `SELECT id, option_text, is_correct, position
         FROM quiz_options
         WHERE question_id = $1
         ORDER BY position`,
        [questionId]
      );
      
      await client.query('COMMIT');
      
      return {
        ...updatedQuestion,
        options: optionsResult.rows
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteQuestion(questionId, instructorId) {
    // Verify question belongs to instructor's quiz
    const verifyResult = await db.query(
      `SELECT qq.id
       FROM quiz_questions qq
       JOIN quizzes q ON qq.quiz_id = q.id
       JOIN courses c ON q.course_id = c.id
       WHERE qq.id = $1 AND c.instructor_id = $2`,
      [questionId, instructorId]
    );
    
    if (verifyResult.rows.length === 0) {
      throw new Error('Question not found or access denied');
    }
    
    // Delete question (cascade will delete options)
    await db.query(
      `DELETE FROM quiz_questions WHERE id = $1`,
      [questionId]
    );
  }

  async getQuizWithQuestionsForInstructor(quizId, instructorId) {
    // Verify quiz belongs to instructor
    const quizResult = await db.query(
      `SELECT q.id, q.course_id, q.lesson_id, q.title, q.time_limit_s, q.attempts_allowed, q.pass_score
       FROM quizzes q
       JOIN courses c ON q.course_id = c.id
       WHERE q.id = $1 AND c.instructor_id = $2`,
      [quizId, instructorId]
    );
    
    if (quizResult.rows.length === 0) {
      throw new Error('Quiz not found or access denied');
    }
    
    const quiz = quizResult.rows[0];
    
    // Get questions with options  
    const questionsResult = await db.query(
      `SELECT id, question, qtype, position, points
       FROM quiz_questions
       WHERE quiz_id = $1
       ORDER BY position`,
      [quizId]
    );
    
    const questions = await Promise.all(
      questionsResult.rows.map(async (question) => {
        const optionsResult = await db.query(
          `SELECT id, option_text, is_correct, position
           FROM quiz_options
           WHERE question_id = $1
           ORDER BY position`,
          [question.id]
        );
        
        return {
          ...question,
          options: optionsResult.rows
        };
      })
    );
    
    return {
      ...quiz,
      questions
    };
  }
}

module.exports = new QuizRepository();
