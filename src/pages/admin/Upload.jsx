import React, { useState } from 'react';
import api from '../../utils/api';
import AdminLayout from '../../components/AdminLayout';
import './Upload.css';

function Upload() {
  const [uploadType, setUploadType] = useState('csv');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  async function handleUpload() {
    if (!file) {
      alert('Please select a file');
      return;
    }

    setUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const endpoint = uploadType === 'csv' ? '/admin/upload/csv' : '/admin/upload/pdf';
      const response = await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setResult(response.data);
      setFile(null);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed: ' + (error.response?.data?.error || error.message));
    } finally {
      setUploading(false);
    }
  }

  return (
    <AdminLayout>
      <div className="upload-page fade-in">
        <div className="upload-header">
          <h1>Bulk Upload</h1>
          <p>Upload questions from CSV or PDF files</p>
        </div>

        <div className="upload-card">
          <div className="upload-type-selector">
            <button
              className={`type-btn ${uploadType === 'csv' ? 'active' : ''}`}
              onClick={() => setUploadType('csv')}
            >
              📄 CSV File
            </button>
            <button
              className={`type-btn ${uploadType === 'pdf' ? 'active' : ''}`}
              onClick={() => setUploadType('pdf')}
            >
              📕 PDF File
            </button>
          </div>

          <div className="upload-section">
            <div className="file-upload-area">
              <input
                type="file"
                accept={uploadType === 'csv' ? '.csv' : '.pdf'}
                onChange={(e) => setFile(e.target.files[0])}
                id="file-input"
                className="file-input"
              />
              <label htmlFor="file-input" className="file-label">
                {file ? (
                  <>
                    <span className="file-icon">📎</span>
                    <span className="file-name">{file.name}</span>
                  </>
                ) : (
                  <>
                    <span className="upload-icon">📤</span>
                    <span>Click to select a {uploadType.toUpperCase()} file</span>
                  </>
                )}
              </label>
            </div>

            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="btn-upload"
            >
              {uploading ? 'Uploading...' : 'Upload & Process'}
            </button>
          </div>

          {uploadType === 'csv' && (
            <div className="format-info">
              <h3>CSV Format Requirements</h3>
              <p>Your CSV file should have the following columns:</p>
              <ul>
                <li><code>sectionId</code> - Section number (1-10)</li>
                <li><code>question</code> - The question text</li>
                <li><code>type</code> - either "multiple_choice" or "fill_blank"</li>
                <li><code>correctAnswer</code> - The correct answer</li>
                <li><code>optionA, optionB, optionC</code> - (Optional) For multiple choice</li>
                <li><code>difficulty</code> - (Optional) easy, medium, or hard</li>
              </ul>
            </div>
          )}

          {uploadType === 'pdf' && (
            <div className="format-info">
              <h3>PDF Upload</h3>
              <p>
                PDF upload will extract text from the document. You'll need to review
                and format the questions manually afterwards. For best results, use CSV upload.
              </p>
            </div>
          )}

          {result && (
            <div className="upload-result">
              <h3>Upload Results</h3>
              {result.text ? (
                <div className="pdf-result">
                  <p>{result.message}</p>
                  <textarea
                    value={result.text}
                    readOnly
                    rows="15"
                    className="extracted-text"
                  />
                </div>
              ) : (
                <div className="csv-result">
                  <div className="result-stats">
                    <div className="stat success">
                      <div className="stat-number">{result.success}</div>
                      <div className="stat-label">Successfully Added</div>
                    </div>
                    <div className="stat error">
                      <div className="stat-number">{result.errors}</div>
                      <div className="stat-label">Errors</div>
                    </div>
                  </div>

                  {result.errorDetails && result.errorDetails.length > 0 && (
                    <div className="error-details">
                      <h4>Errors:</h4>
                      {result.errorDetails.map((err, i) => (
                        <div key={i} className="error-item">
                          <strong>Row {i + 1}:</strong> {err.error}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default Upload;
