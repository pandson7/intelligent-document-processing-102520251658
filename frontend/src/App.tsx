import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'https://oms387l7i2.execute-api.us-east-1.amazonaws.com/prod';

interface Document {
  documentId: string;
  fileName: string;
  fileSize: number;
  uploadDate: string;
  status: string;
  processingTime?: number;
}

function App() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, [statusFilter]);

  const fetchDocuments = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      
      const response = await axios.get(`${API_BASE_URL}/documents?${params}`);
      setDocuments(response.data.documents);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/tiff'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please select a PDF, PNG, JPG, or TIFF file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Get presigned URL
      const uploadResponse = await axios.post(`${API_BASE_URL}/documents`, {
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        contentType: selectedFile.type
      });

      const { presignedUrl, documentId } = uploadResponse.data;

      // Upload file to S3
      await axios.put(presignedUrl, selectedFile, {
        headers: {
          'Content-Type': selectedFile.type
        }
      });

      alert(`Document uploaded successfully! Document ID: ${documentId}`);
      setSelectedFile(null);
      fetchDocuments();
    } catch (error: any) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error.response?.data?.error || error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'processing': return '#FF9800';
      case 'failed': return '#F44336';
      case 'queued': return '#2196F3';
      default: return '#757575';
    }
  };

  const filteredDocuments = documents.filter(doc =>
    doc.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="App">
      <header className="App-header">
        <h1>Intelligent Document Processing</h1>
        <p>Upload and process documents with AI-powered text extraction and entity recognition</p>
      </header>

      <main className="main-content">
        {/* Upload Section */}
        <section className="upload-section">
          <h2>Upload Document</h2>
          <div className="upload-area">
            <input
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.png,.jpg,.jpeg,.tiff"
              disabled={uploading}
            />
            {selectedFile && (
              <div className="file-info">
                <p><strong>Selected:</strong> {selectedFile.name}</p>
                <p><strong>Size:</strong> {formatFileSize(selectedFile.size)}</p>
                <p><strong>Type:</strong> {selectedFile.type}</p>
              </div>
            )}
            <button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="upload-btn"
            >
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </section>

        {/* Search and Filter Section */}
        <section className="search-section">
          <h2>Document Library</h2>
          <div className="search-controls">
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="status-filter"
            >
              <option value="">All Status</option>
              <option value="queued">Queued</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
            </select>
            <button onClick={fetchDocuments} className="refresh-btn">
              Refresh
            </button>
          </div>
        </section>

        {/* Documents List */}
        <section className="documents-section">
          {filteredDocuments.length === 0 ? (
            <p className="no-documents">No documents found. Upload your first document to get started!</p>
          ) : (
            <div className="documents-grid">
              {filteredDocuments.map((doc) => (
                <div key={doc.documentId} className="document-card">
                  <div className="document-header">
                    <h3 className="document-name">{doc.fileName}</h3>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(doc.status) }}
                    >
                      {doc.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="document-details">
                    <p><strong>Size:</strong> {formatFileSize(doc.fileSize)}</p>
                    <p><strong>Uploaded:</strong> {formatDate(doc.uploadDate)}</p>
                    <p><strong>ID:</strong> {doc.documentId}</p>
                    {doc.processingTime && (
                      <p><strong>Processed:</strong> {formatDate(new Date(doc.processingTime).toISOString())}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
