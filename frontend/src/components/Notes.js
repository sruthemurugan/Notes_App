import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Notes.css';

function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingNote, setEditingNote] = useState(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

 
  const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  
  api.interceptors.response.use(
    response => response,
    error => {
      if (error.response?.status === 401) {
        handleLogout();
      }
      return Promise.reject(error);
    }
  );

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notes');
      setNotes(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load notes');
      
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    try {
      if (editingNote) {
        await api.put(`/notes/${editingNote._id}`, { title, content });
      } else {
        await api.post('/notes', { title, content });
      }
      
      setTitle('');
      setContent('');
      setEditingNote(null);
      fetchNotes();
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save note');
    }
  };

  const handleDeleteClick = (noteId, noteTitle) => {
    setNoteToDelete({ id: noteId, title: noteTitle });
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!noteToDelete) return;
    
    try {
      await api.delete(`/notes/${noteToDelete.id}`);
      fetchNotes();
      setShowDeleteModal(false);
      setNoteToDelete(null);
    } catch (err) {
      setError('Failed to delete note');
      setShowDeleteModal(false);
      setNoteToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setNoteToDelete(null);
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
  };

  const handleCancelEdit = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  
  const DeleteConfirmationModal = () => {
    if (!showDeleteModal) return null;

    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h3>Confirm Delete</h3>
          </div>
          <div className="modal-body">
            <p>Are you sure you want to delete the note:</p>
            <p className="note-title-to-delete">"{noteToDelete?.title}"</p>
            <p className="warning-text">This action cannot be undone.</p>
          </div>
          <div className="modal-actions">
            <button 
              onClick={handleDeleteCancel}
              className="modal-btn modal-btn-cancel"
            >
              Cancel
            </button>
            <button 
              onClick={handleDeleteConfirm}
              className="modal-btn modal-btn-delete"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading && notes.length === 0) {
    return (
      <div className="notes-container">
        <div className="loading">Loading your notes...</div>
      </div>
    );
  }

  return (
    <div className="notes-container">
      <nav className="navbar">
        <div className="nav-content">
          <h1><i className="fas fa-sticky-note"></i> My Notes</h1>
          <div className="user-info">
            <span>Welcome, {user.username || 'User'}!</span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="notes-content">
        <div className="notes-sidebar">
          <button 
            onClick={() => {
              setEditingNote(null);
              setTitle('');
              setContent('');
            }}
            className="btn-new-note"
          >
            + New Note
          </button>
          
          {notes.length === 0 ? (
            <div className="empty-notes">
              <p>No notes yet. Create your first note!</p>
            </div>
          ) : (
            <div className="notes-list">
              {notes.map(note => (
                <div 
                  key={note._id} 
                  className={`note-item ${editingNote?._id === note._id ? 'active' : ''}`}
                  onClick={() => handleEditNote(note)}
                >
                  <h3>{note.title}</h3>
                  <p>{note.content.substring(0, 50)}...</p>
                  <div className="note-meta">
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(note._id, note.title); 
                      }}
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

        <div className="notes-editor">
          <div className="editor-card">
            <h2>{editingNote ? 'Edit Note' : 'Create New Note'}</h2>
            
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleCreateNote}>
              <div className="form-group">
                <input
                  type="text"
                  className="note-title-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note Title"
                  required
                />
              </div>
              
              <div className="form-group">
                <textarea
                  className="note-content-input"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing your note here..."
                  rows="15"
                  required
                />
              </div>
              
              <div className="editor-actions">
                <button type="submit" className="btn-save">
                  {editingNote ? 'Update Note' : 'Save Note'}
                </button>
                {editingNote && (
                  <button 
                    type="button" 
                    onClick={handleCancelEdit}
                    className="btn-cancel"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
      <DeleteConfirmationModal />
    </div>
  );
}

export default Notes;