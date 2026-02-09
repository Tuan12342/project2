const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quiz.controller');
const { authMiddleware } = require('../middlewares/authMiddleware');

// All quiz routes require authentication
router.use(authMiddleware);

// Get quiz by ID
router.get('/:quizId', quizController.getQuiz);

// Create quiz attempt
router.post('/:quizId/attempts', quizController.createAttempt);

// Submit quiz attempt
router.post('/:quizId/attempts/:attemptId/submit', quizController.submitAttempt);

// Get student attempts
router.get('/:quizId/attempts', quizController.getStudentAttempts);

// Get specific attempt answers
router.get('/:quizId/attempts/:attemptId/answers', quizController.getAttemptAnswers);

// ==== INSTRUCTOR QUESTION MANAGEMENT ====

// Get quiz with all questions for instructor (for editing)
router.get('/:quizId/instructor/questions', quizController.getQuizWithQuestions);

// Add question to quiz
router.post('/:quizId/questions', quizController.addQuestion);

// Update question
router.put('/questions/:questionId', quizController.updateQuestion);

// Delete question
router.delete('/questions/:questionId', quizController.deleteQuestion);

module.exports = router;
