import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchWithAuth } from '../api/api';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const enrollData = await fetchWithAuth('/enrollments/me');
        setEnrollments(enrollData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    loadDashboard();
  }, []);

  const handleProgressUpdate = async (courseId, newProgress) => {
    try {
      await fetchWithAuth(`/progress/${courseId}`, {
        method: 'PUT',
        body: JSON.stringify({ percent_complete: newProgress }),
      });
      // Update local state
      setEnrollments(prev => prev.map(e => 
        e.course_id === courseId 
          ? { ...e, percent_complete: newProgress, status: newProgress === 100 ? 'completed' : (newProgress === 0 ? 'not_started' : 'in_progress') }
          : e
      ));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="p-8 text-center text-academic-muted">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-academic-error text-center">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex justify-between items-end border-b border-academic-border pb-4">
        <div>
          <h1 className="text-3xl font-bold text-academic-heading">Student Dashboard</h1>
          <p className="text-academic-muted mt-1">Welcome back, {user?.name}</p>
        </div>
        <div>
          <Link to="/courses" className="btn btn-secondary">Browse Course Catalog</Link>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold text-academic-heading mb-4">My Enrolled Courses</h2>
        
        {enrollments.length === 0 ? (
          <div className="border border-academic-border border-dashed p-12 text-center bg-white rounded-sm">
            <p className="text-academic-muted mb-4">You are not enrolled in any courses for the current term.</p>
            <Link to="/courses" className="btn btn-primary">Browse Catalogue</Link>
          </div>
        ) : (
          <div className="border border-academic-border bg-white rounded-sm overflow-hidden">
            {enrollments.map((enrollment, index) => (
              <div 
                key={enrollment.enrollment_id} 
                className={`p-6 ${index !== enrollments.length - 1 ? 'border-b border-academic-border' : ''}`}
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-bold text-academic-heading font-serif">
                        <Link to={`/courses/${enrollment.course_id}`} className="hover:text-academic-primary transition-colors">
                          {enrollment.title}
                        </Link>
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-academic-muted uppercase tracking-wider rounded-sm border border-gray-200">
                        {enrollment.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-academic-muted">Instructor: {enrollment.instructor_name || 'TBA'}</p>
                  </div>
                  
                  <div className="flex-1 max-w-sm w-full">
                    <div className="mb-1.5 flex justify-between items-center text-xs">
                      <span className="font-semibold text-academic-text uppercase tracking-wide">Academic Progress</span>
                      <span className="font-bold text-academic-primary">{enrollment.percent_complete}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 mb-3 rounded-none overflow-hidden">
                      <div 
                        className={`h-full ${
                          enrollment.percent_complete < 30 ? 'bg-academic-error' :
                          enrollment.percent_complete < 70 ? 'bg-academic-accent' :
                          'bg-academic-primary'
                        }`}
                        style={{ width: `${enrollment.percent_complete}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-academic-muted">Update record:</span>
                      <div className="flex gap-1">
                        {[0, 25, 50, 75, 100].map(val => (
                          <button
                            key={val}
                            onClick={() => handleProgressUpdate(enrollment.course_id, val)}
                            className={`px-2 py-0.5 text-xs border transition-colors ${
                              enrollment.percent_complete === val 
                                ? 'bg-academic-primary text-white border-academic-primary'
                                : 'bg-white text-academic-text border-academic-border hover:bg-gray-50'
                            }`}
                          >
                            {val}%
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Note: File Management section will be added here or on a separate tab/page based on design */}
      <div className="mt-12 border-t border-academic-border pt-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-academic-heading">My Documents</h2>
          <Link to="/files" className="btn btn-secondary text-sm">Manage Files</Link>
        </div>
        <p className="text-sm text-academic-muted">View and upload your assignments or identification documents in the file manager.</p>
      </div>
    </div>
  );
};

export default StudentDashboard;
