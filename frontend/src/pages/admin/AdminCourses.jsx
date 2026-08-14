import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchWithAuth } from '../../api/api';

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '', description: '', category: '', instructor_name: '', capacity: '', is_active: true
  });

  const loadCourses = async () => {
    try {
      const data = await fetchWithAuth('/courses');
      setCourses(data.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description,
      category: course.category || '',
      instructor_name: course.instructor_name || '',
      capacity: course.capacity || '',
      is_active: course.is_active
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course? (It will be marked inactive)')) return;
    try {
      await fetchWithAuth(`/courses/${id}`, { method: 'DELETE' });
      loadCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        capacity: formData.capacity ? parseInt(formData.capacity) : null
      };

      if (editingCourse) {
        await fetchWithAuth(`/courses/${editingCourse.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await fetchWithAuth('/courses', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      setShowForm(false);
      setEditingCourse(null);
      setFormData({ title: '', description: '', category: '', instructor_name: '', capacity: '', is_active: true });
      loadCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading && !showForm) return <div className="p-8 text-center text-academic-muted">Loading courses...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center border-b border-academic-border pb-4">
        <div>
          <h1 className="text-2xl font-bold text-academic-heading mb-1">Course Management</h1>
          <Link to="/admin/dashboard" className="text-academic-primary hover:underline text-sm">&larr; Back to Dashboard</Link>
        </div>
        {!showForm && (
          <button onClick={() => { setEditingCourse(null); setShowForm(true); }} className="btn btn-primary">
            Create New Course
          </button>
        )}
      </div>

      {error && <div className="bg-red-50 border-l-4 border-academic-error p-4 mb-6 text-academic-error">{error}</div>}

      {showForm ? (
        <div className="card max-w-3xl mx-auto">
          <div className="card-header bg-gray-50 border-b border-academic-border">
            <h2 className="text-lg font-bold text-academic-heading">{editingCourse ? 'Edit Course' : 'New Course'}</h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="form-group">
                <label className="form-label">Course Title *</label>
                <input type="text" name="title" required value={formData.title} onChange={handleInputChange} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea name="description" rows="4" value={formData.description} onChange={handleInputChange} className="form-input"></textarea>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input type="text" name="category" value={formData.category} onChange={handleInputChange} className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Instructor Name</label>
                  <input type="text" name="instructor_name" value={formData.instructor_name} onChange={handleInputChange} className="form-input" />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity (optional)</label>
                  <input type="number" name="capacity" min="1" value={formData.capacity} onChange={handleInputChange} className="form-input" />
                </div>
                {editingCourse && (
                  <div className="form-group flex items-center mt-8">
                    <input type="checkbox" id="is_active" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="h-4 w-4 text-academic-primary border-gray-300 rounded" />
                    <label htmlFor="is_active" className="ml-2 block text-sm text-academic-text">Active (visible to students)</label>
                  </div>
                )}
              </div>
              <div className="pt-4 flex justify-end gap-4 border-t border-academic-border">
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">{editingCourse ? 'Save Changes' : 'Create Course'}</button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Instructor</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course.id}>
                  <td className="font-medium text-academic-text">{course.title}</td>
                  <td className="uppercase text-xs tracking-wider text-academic-muted">{course.category || '-'}</td>
                  <td>{course.instructor_name || '-'}</td>
                  <td>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${course.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {course.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-right">
                    <button onClick={() => handleEdit(course)} className="text-academic-primary hover:underline text-sm mr-4">Edit</button>
                    {course.is_active && (
                      <button onClick={() => handleDelete(course.id)} className="text-academic-error hover:underline text-sm">Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCourses;
