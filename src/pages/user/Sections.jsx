import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import UserLayout from '../../components/UserLayout';
import './Sections.css';

function Sections() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadSections();
  }, []);

  async function loadSections() {
    try {
      const response = await api.get('/sections');
      setSections(response.data);
    } catch (error) {
      console.error('Failed to load sections:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="loading">Loading sections...</div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="sections-container fade-in">
        <div className="sections-header">
          <h1>Choose a Section</h1>
          <p>Select a section to begin learning</p>
        </div>

        <div className="sections-grid">
          {sections.map((section) => (
            <div
              key={section.id}
              className="section-card"
              onClick={() => navigate(`/user/quiz/${section.id}`)}
            >
              <div className="section-number">{section.orderNum}</div>
              <h3>{section.name}</h3>
              <button className="start-btn">Start →</button>
            </div>
          ))}
        </div>
      </div>
    </UserLayout>
  );
}

export default Sections;
