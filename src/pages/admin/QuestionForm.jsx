import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import AdminLayout from '../../components/AdminLayout';
import './QuestionForm.css';

function QuestionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [sections, setSections] = useState([]);
  const [formData, setFormData] = useState({
    sectionId: '',
    question: '',
    type: 'multiple_choice',
    correctAnswer: '',
    optionA: '',
    optionB: '',
    optionC: '',
    difficulty: 'medium',
    randomizeOptions: true
  });
  const [variants, setVariants] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSections();
    if (isEdit) loadQuestion();
  }, []);

  async function loadSections() {
    try {
      const response = await api.get('/sections');
      setSections(response.data);
    } catch (error) {
      console.error('Failed to load sections:', error);
    }
  }

  async function loadQuestion() {
    try {
      const response = await api.get(`/admin/questions/${id}`);
      setFormData({
        sectionId: response.data.sectionId,
        question: response.data.question,
        type: response.data.type,
        correctAnswer: response.data.correctAnswer,
        optionA: response.data.optionA || '',
        optionB: response.data.optionB || '',
        optionC: response.data.optionC || '',
        difficulty: response.data.difficulty,
        randomizeOptions: Boolean(response.data.randomizeOptions)
      });
      setVariants(response.data.variants || []);
    } catch (error) {
      console.error('Failed to load question:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    try {
      if (isEdit) {
        await api.put(`/admin/questions/${id}`, formData);
      } else {
        await api.post('/admin/questions', formData);
      }
      navigate('/admin/questions');
    } catch (error) {
      console.error('Failed to save question:', error);
      alert('Failed to save question');
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerateVariants(type) {
    if (!formData.question || !formData.correctAnswer) {
      alert('Please enter question and answer first');
      return;
    }

    setGenerating(true);
    try {
      const response = await api.post(`/admin/questions/${id}/generate-variants`, { type });
      setVariants([...variants, ...response.data]);
      alert(`Generated ${response.data.length} variants!`);
    } catch (error) {
      console.error('Failed to generate variants:', error);
      alert(error.response?.data?.error || 'Failed to generate variants');
    } finally {
      setGenerating(false);
    }
  }

  async function handleDeleteVariant(variantId) {
    if (!confirm('Delete this variant?')) return;

    try {
      await api.delete(`/admin/variants/${variantId}`);
      setVariants(variants.filter(v => v.id !== variantId));
    } catch (error) {
      console.error('Failed to delete variant:', error);
    }
  }

  if (loading) {
    return <AdminLayout><div className="loading">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="question-form-page fade-in">
        <div className="form-header">
          <h1>{isEdit ? 'Edit Question' : 'Add New Question'}</h1>
          <button onClick={() => navigate('/admin/questions')} className="back-link">
            ← Back to Questions
          </button>
        </div>

        <form onSubmit={handleSubmit} className="question-form-card">
          <div className="form-row">
            <label>
              Section *
              <select
                value={formData.sectionId}
                onChange={(e) => setFormData({ ...formData, sectionId: e.target.value })}
                required
              >
                <option value="">Select a section</option>
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>

            <label>
              Question Type *
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="multiple_choice">Multiple Choice</option>
                <option value="fill_blank">Fill in the Blank</option>
              </select>
            </label>
          </div>

          <label>
            Question Text *
            <textarea
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              placeholder="Enter the catechism question"
              rows="3"
              required
            />
          </label>

          <label>
            Correct Answer *
            <input
              type="text"
              value={formData.correctAnswer}
              onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
              placeholder="Enter the correct answer"
              required
            />
          </label>

          {formData.type === 'multiple_choice' && (
            <>
              <label>
                Option A (Distractor)
                <input
                  type="text"
                  value={formData.optionA}
                  onChange={(e) => setFormData({ ...formData, optionA: e.target.value })}
                  placeholder="Enter incorrect option"
                />
              </label>

              <label>
                Option B (Distractor)
                <input
                  type="text"
                  value={formData.optionB}
                  onChange={(e) => setFormData({ ...formData, optionB: e.target.value })}
                  placeholder="Enter incorrect option"
                />
              </label>

              <label>
                Option C (Distractor)
                <input
                  type="text"
                  value={formData.optionC}
                  onChange={(e) => setFormData({ ...formData, optionC: e.target.value })}
                  placeholder="Enter incorrect option"
                />
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.randomizeOptions}
                  onChange={(e) => setFormData({ ...formData, randomizeOptions: e.target.checked })}
                />
                Randomize option order
              </label>
            </>
          )}

          <label>
            Difficulty
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>

          <div className="form-actions">
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Question' : 'Create Question'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/questions')}
              className="btn-cancel"
            >
              Cancel
            </button>
          </div>
        </form>

        {isEdit && (
          <div className="variants-section">
            <div className="variants-header">
              <h2>Question Variants</h2>
              <div className="variant-actions">
                <button
                  onClick={() => handleGenerateVariants('fill_blank')}
                  disabled={generating}
                  className="btn-generate"
                >
                  {generating ? 'Generating...' : '🤖 Generate Fill Blanks'}
                </button>
                <button
                  onClick={() => handleGenerateVariants('mcq')}
                  disabled={generating}
                  className="btn-generate"
                >
                  {generating ? 'Generating...' : '🤖 Generate MCQ'}
                </button>
              </div>
            </div>

            {variants.length === 0 ? (
              <div className="empty-variants">
                <p>No variants yet. Use AI to generate some!</p>
              </div>
            ) : (
              <div className="variants-list">
                {variants.map((v) => (
                  <div key={v.id} className="variant-item">
                    <div className="variant-content">
                      <span className="variant-badge">{v.variantType}</span>
                      <span className="variant-text">{v.variantText}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteVariant(v.id)}
                      className="btn-delete-variant"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default QuestionForm;
