import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import AdminLayout from '../../components/AdminLayout';
import './Questions.css';

function Questions() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSections();
    loadQuestions();
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [selectedSection]);

  async function loadSections() {
    try {
      const response = await api.get('/sections');
      setSections(response.data);
    } catch (error) {
      console.error('Failed to load sections:', error);
    }
  }

  async function loadQuestions() {
    try {
      setLoading(true);
      const url = selectedSection 
        ? `/admin/questions?sectionId=${selectedSection}`
        : '/admin/questions';
      const response = await api.get(url);
      setQuestions(response.data);
    } catch (error) {
      console.error('Failed to load questions:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this question?')) return;

    try {
      await api.delete(`/admin/questions/${id}`);
      loadQuestions();
    } catch (error) {
      console.error('Failed to delete question:', error);
      alert('Failed to delete question');
    }
  }

  return (
    <AdminLayout>
      <div className="admin-questions fade-in">
        <div className="questions-header">
          <div>
            <h1>Questions</h1>
            <p>Manage all catechism questions</p>
          </div>
          <button
            className="add-btn"
            onClick={() => navigate('/admin/questions/new')}
          >
            ➕ Add New Question
          </button>
        </div>

        <div className="filters">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="section-filter"
          >
            <option value="">All Sections</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="loading">Loading questions...</div>
        ) : questions.length === 0 ? (
          <div className="empty-state">
            <p>No questions found. Add your first question to get started!</p>
          </div>
        ) : (
          <div className="questions-list">
            {questions.map((q) => (
              <div key={q.id} className="question-item">
                <div className="question-content">
                  <div className="question-header-item">
                    <h3>{q.question}</h3>
                    <div className="question-badges">
                      <span className="badge-type">{q.type.replace('_', ' ')}</span>
                      {q.variantCount > 0 && (
                        <span className="badge-variants">{q.variantCount} variants</span>
                      )}
                    </div>
                  </div>
                  <div className="question-meta">
                    <span>📚 {q.sectionName}</span>
                    <span>• Answer: {q.correctAnswer.substring(0, 50)}{q.correctAnswer.length > 50 ? '...' : ''}</span>
                  </div>
                </div>
                <div className="question-actions">
                  <button
                    onClick={() => navigate(`/admin/questions/edit/${q.id}`)}
                    className="btn-edit"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default Questions;
