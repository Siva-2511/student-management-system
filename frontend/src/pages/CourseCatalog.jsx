import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchWithAuth } from '../api/api';

const CourseCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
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
    
    loadCourses();
  }, []);

  if (loading) return <div className="p-8 text-center text-academic-muted">Loading course catalog...</div>;
  if (error) return <div className="p-8 text-academic-error text-center">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-academic-heading">Course Catalog</h1>
        <p className="text-academic-muted">Browse and enroll in available courses.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <div key={course.id} className="card flex flex-col hover:shadow-md transition-shadow">
            <div className="p-6 flex-grow">
              <div className="uppercase tracking-wide text-xs text-academic-primary font-semibold mb-2">
                {course.category || 'General'}
              </div>
              <h3 className="text-xl font-bold text-academic-heading mb-2">{course.title}</h3>
              <p className="text-academic-muted text-sm mb-4 line-clamp-3">
                {course.description}
              </p>
              <div className="text-sm text-academic-text">
                <span className="font-medium">Instructor:</span> {course.instructor_name || 'TBA'}
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-4 border-t border-academic-border flex justify-between items-center">
              <span className="text-sm font-medium text-academic-muted">
                {course.capacity ? `Capacity: ${course.capacity}` : 'Open Enrollment'}
              </span>
              <Link to={`/courses/${course.id}`} className="btn btn-secondary text-sm px-3 py-1.5">
                View Details
              </Link>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full text-center py-12 text-academic-muted border-2 border-dashed border-academic-border rounded">
            No courses available at this time.
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCatalog;
