import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchWithAuth } from '../api/api';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrollError, setEnrollError] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const data = await fetchWithAuth(`/courses/${id}`);
        setCourse(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    loadCourse();
  }, [id]);

  const handleEnroll = async () => {
    setEnrollError('');
    setEnrolling(true);
    try {
      await fetchWithAuth(`/courses/${id}/enroll`, { method: 'POST' });
      navigate('/dashboard'); // Go to dashboard after enrolling
    } catch (err) {
      setEnrollError(err.message);
      setEnrolling(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-academic-muted">Loading course details...</div>;
  if (error) return <div className="p-8 text-academic-error text-center">{error}</div>;
  if (!course) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button 
        onClick={() => navigate('/courses')}
        className="text-academic-primary hover:text-academic-primary-light font-medium text-sm mb-6 inline-flex items-center"
      >
        &larr; Back to Catalog
      </button>

      <div className="card">
        <div className="card-header bg-academic-primary text-white">
          <div className="uppercase tracking-wide text-xs font-semibold text-academic-accent-light mb-1">
            {course.category || 'General'}
          </div>
          <h1 className="text-3xl font-bold mb-2 text-white">{course.title}</h1>
        </div>
        
        <div className="card-body">
          {enrollError && (
            <div className="bg-red-50 border-l-4 border-academic-error p-4 mb-6">
              <p className="text-sm text-academic-error">{enrollError}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-lg font-bold text-academic-heading mb-3">About this course</h3>
              <p className="text-academic-text whitespace-pre-wrap">{course.description}</p>
            </div>
            
            <div className="bg-gray-50 p-6 rounded border border-academic-border self-start">
              <h3 className="text-sm font-bold text-academic-heading uppercase tracking-wider mb-4 border-b border-academic-border pb-2">
                Course Info
              </h3>
              <div className="space-y-4">
                <div>
                  <span className="block text-xs text-academic-muted">Instructor</span>
                  <span className="font-medium text-academic-text">{course.instructor_name || 'TBA'}</span>
                </div>
                <div>
                  <span className="block text-xs text-academic-muted">Capacity</span>
                  <span className="font-medium text-academic-text">
                    {course.capacity ? `${course.capacity} students max` : 'Open Enrollment'}
                  </span>
                </div>
                <div className="pt-4 border-t border-academic-border">
                  <button 
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full btn btn-primary py-3"
                  >
                    {enrolling ? 'Enrolling...' : 'Enroll Now'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
