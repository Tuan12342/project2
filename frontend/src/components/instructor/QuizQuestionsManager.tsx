'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/lib/apiClient';

interface QuizQuestion {
  id?: number;
  question: string;
  qtype: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TRUE_FALSE' | 'SHORT_TEXT';
  position?: number;
  points: number;
  options: QuizOption[];
}

interface QuizOption {
  id?: number;
  option_text: string;
  is_correct: boolean;
  position?: number;
}

interface QuizManagerProps {
  quizId: number;
  onClose: () => void;
  onSave: () => void;
}

export default function QuizQuestionsManager({ quizId, onClose, onSave }: QuizManagerProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [quizInfo, setQuizInfo] = useState<any>(null);

  useEffect(() => {
    if (quizId) {
      fetchQuizQuestions();
    }
  }, [quizId]);

  const fetchQuizQuestions = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/api/quizzes/${quizId}/instructor/questions`);
      setQuizInfo({
        title: response.data.title,
        pass_score: response.data.pass_score,
      });
      setQuestions(response.data.questions || []);
    } catch (error: any) {
      console.error('Error fetching quiz questions:', error);
      alert('Không thể tải câu hỏi');
    } finally {
      setLoading(false);
    }
  };

  const openQuestionForm = (question?: QuizQuestion) => {
    if (question) {
      setEditingQuestion({ ...question });
    } else {
      setEditingQuestion({
        question: '',
        qtype: 'SINGLE_CHOICE',
        points: 1,
        options: [
          { option_text: '', is_correct: false },
          { option_text: '', is_correct: false },
        ],
      });
    }
    setShowQuestionForm(true);
  };

  // Handle question type change
  const handleQuestionTypeChange = (newType: string) => {
    if (!editingQuestion) return;
    
    let newOptions = editingQuestion.options;
    
    // For TRUE_FALSE, create default options
    if (newType === 'TRUE_FALSE') {
      newOptions = [
        { option_text: 'Đúng', is_correct: false },
        { option_text: 'Sai', is_correct: false },
      ];
    } else if (editingQuestion.qtype === 'TRUE_FALSE') {
      // If changing from TRUE_FALSE to another type, reset options
      newOptions = [
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
      ];
    }
    
    setEditingQuestion({
      ...editingQuestion,
      qtype: newType as QuizQuestion['qtype'],
      options: newOptions,
    });
  };

  const handleSaveQuestion = async () => {
    if (!editingQuestion) return;

    try {
      // Validation
      if (!editingQuestion.question.trim()) {
        alert('Vui lòng nhập câu hỏi');
        return;
      }

      if (editingQuestion.qtype !== 'SHORT_TEXT') {
        if (editingQuestion.options.length < 2) {
          alert('Cần ít nhất 2 đáp án');
          return;
        }

        const hasCorrect = editingQuestion.options.some(opt => opt.is_correct);
        if (!hasCorrect) {
          alert('Cần chọn ít nhất 1 đáp án đúng');
          return;
        }
      }

      if (editingQuestion.id) {
        // Update existing question
        await apiClient.put(`/api/quizzes/questions/${editingQuestion.id}`, {
          question: editingQuestion.question,
          qtype: editingQuestion.qtype,
          points: editingQuestion.points,
          options: editingQuestion.options.map(opt => ({
            option_text: opt.option_text,
            is_correct: opt.is_correct,
          })),
        });
      } else {
        // Add new question
        await apiClient.post(`/api/quizzes/${quizId}/questions`, {
          question: editingQuestion.question,
          qtype: editingQuestion.qtype,
          points: editingQuestion.points,
          options: editingQuestion.options.map(opt => ({
            option_text: opt.option_text,
            is_correct: opt.is_correct,
          })),
        });
      }

      setShowQuestionForm(false);
      setEditingQuestion(null);
      fetchQuizQuestions();
    } catch (error: any) {
      console.error('Error saving question:', error);
      alert(error.response?.data?.message || 'Không thể lưu câu hỏi');
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!confirm('Bạn có chắc muốn xóa câu hỏi này?')) return;

    try {
      await apiClient.delete(`/api/quizzes/questions/${questionId}`);
      fetchQuizQuestions();
    } catch (error: any) {
      console.error('Error deleting question:', error);
      alert('Không thể xóa câu hỏi');
    }
  };

  const updateQuestionField = (field: string, value: any) => {
    if (!editingQuestion) return;
    setEditingQuestion({
      ...editingQuestion,
      [field]: value,
    });
  };

  const addOption = () => {
    if (!editingQuestion) return;
    setEditingQuestion({
      ...editingQuestion,
      options: [
        ...editingQuestion.options,
        { option_text: '', is_correct: false },
      ],
    });
  };

  const updateOption = (index: number, field: string, value: any) => {
    if (!editingQuestion) return;
    const newOptions = [...editingQuestion.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    
    // For SINGLE_CHOICE, uncheck others when one is checked
    if (field === 'is_correct' && value && editingQuestion.qtype === 'SINGLE_CHOICE') {
      newOptions.forEach((opt, i) => {
        if (i !== index) opt.is_correct = false;
      });
    }
    
    setEditingQuestion({
      ...editingQuestion,
      options: newOptions,
    });
  };

  const removeOption = (index: number) => {
    if (!editingQuestion) return;
    const newOptions = editingQuestion.options.filter((_, i) => i !== index);
    setEditingQuestion({
      ...editingQuestion,
      options: newOptions,
    });
  };

  const getQuestionTypeLabel = (qtype: string) => {
    switch (qtype) {
      case 'SINGLE_CHOICE': return 'Một đáp án';
      case 'MULTI_CHOICE': return 'Nhiều đáp án';
      case 'TRUE_FALSE': return 'Đúng/Sai';
      case 'SHORT_TEXT': return 'Văn bản ngắn';
      default: return qtype;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full m-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold">Quản Lý Câu Hỏi Quiz</h2>
              {quizInfo && (
                <p className="text-gray-600 text-sm mt-1">
                  {quizInfo.title} - Điểm đạt: {quizInfo.pass_score}%
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          {!showQuestionForm ? (
            <>
              <button
                onClick={() => openQuestionForm()}
                className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                + Thêm Câu Hỏi
              </button>

              {questions.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Chưa có câu hỏi nào. Hãy thêm câu hỏi mới!
                </p>
              ) : (
                <div className="space-y-4">
                  {questions.map((q, index) => (
                    <div key={q.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <span className="font-semibold text-gray-700">
                            Câu {index + 1}:
                          </span>
                          <p className="text-gray-900 mt-1">{q.question}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {getQuestionTypeLabel(q.qtype)} • {q.points} điểm
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openQuestionForm(q)}
                            className="px-3 py-1 bg-blue-50 text-blue-700 rounded text-sm hover:bg-blue-100"
                          >
                            Sửa
                          </button>
                          <button
                            onClick={() => q.id && handleDeleteQuestion(q.id)}
                            className="px-3 py-1 bg-red-50 text-red-700 rounded text-sm hover:bg-red-100"
                          >
                            Xóa
                          </button>
                        </div>
                      </div>

                      {q.qtype !== 'SHORT_TEXT' && q.options.length > 0 && (
                        <div className="mt-3 ml-4 space-y-1">
                          {q.options.map((opt, optIndex) => (
                            <div
                              key={opt.id || optIndex}
                              className={`p-2 rounded text-sm ${
                                opt.is_correct
                                  ? 'bg-green-50 text-green-800 font-medium'
                                  : 'bg-gray-50 text-gray-700'
                              }`}
                            >
                              {opt.is_correct && '✓ '}
                              {opt.option_text}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Câu hỏi *
                </label>
                <textarea
                  value={editingQuestion?.question || ''}
                  onChange={(e) => updateQuestionField('question', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  rows={3}
                  placeholder="Nhập nội dung câu hỏi..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loại câu hỏi *
                  </label>
                  <select
                    value={editingQuestion?.qtype || 'SINGLE_CHOICE'}
                    onChange={(e) => handleQuestionTypeChange(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  >
                    <option value="SINGLE_CHOICE">Một đáp án</option>
                    <option value="MULTI_CHOICE">Nhiều đáp án</option>
                    <option value="TRUE_FALSE">Đúng/Sai</option>
                    <option value="SHORT_TEXT">Văn bản ngắn</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Điểm *
                  </label>
                  <input
                    type="number"
                    value={editingQuestion?.points || 1}
                    onChange={(e) => updateQuestionField('points', parseInt(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    min="1"
                  />
                </div>
              </div>

              {editingQuestion?.qtype !== 'SHORT_TEXT' && (
                <div>
                  {editingQuestion?.qtype !== 'TRUE_FALSE' && (
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Đáp án *
                      </label>
                      <button
                        onClick={addOption}
                        className="px-3 py-1 bg-green-50 text-green-700 rounded text-sm hover:bg-green-100"
                      >
                        + Thêm đáp án
                      </button>
                    </div>
                  )}

                  {editingQuestion?.qtype === 'TRUE_FALSE' && (
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chọn đáp án đúng *
                    </label>
                  )}

                  <div className="space-y-2">
                    {editingQuestion?.options.map((opt, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type={editingQuestion.qtype === 'SINGLE_CHOICE' || editingQuestion.qtype === 'TRUE_FALSE' ? 'radio' : 'checkbox'}
                          name="correct_answer"
                          checked={opt.is_correct}
                          onChange={(e) => updateOption(index, 'is_correct', e.target.checked)}
                          className="w-4 h-4"
                        />
                        {editingQuestion.qtype === 'TRUE_FALSE' ? (
                          <span className="flex-1 p-2 text-gray-700 font-medium">
                            {opt.option_text}
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={opt.option_text}
                            onChange={(e) => updateOption(index, 'option_text', e.target.value)}
                            placeholder={`Đáp án ${index + 1}`}
                            className="flex-1 p-2 border border-gray-300 rounded-lg"
                          />
                        )}
                        {editingQuestion.qtype !== 'TRUE_FALSE' && editingQuestion.options.length > 2 && (
                          <button
                            onClick={() => removeOption(index)}
                            className="px-2 py-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {editingQuestion.qtype === 'SINGLE_CHOICE' || editingQuestion.qtype === 'TRUE_FALSE'
                      ? 'Chọn 1 đáp án đúng'
                      : 'Có thể chọn nhiều đáp án đúng'}
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-4 border-t">
                <button
                  onClick={() => {
                    setShowQuestionForm(false);
                    setEditingQuestion(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveQuestion}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Lưu Câu Hỏi
                </button>
              </div>
            </div>
          )}

          {!showQuestionForm && (
            <div className="flex justify-end space-x-2 pt-4 border-t mt-6">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  onSave();
                  onClose();
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Hoàn Thành
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
