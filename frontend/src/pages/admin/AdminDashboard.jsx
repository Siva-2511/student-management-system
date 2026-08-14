import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchWithAuth } from '../../api/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchWithAuth('/users/stats');
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    loadStats();
  }, []);

  if (loading) return <div className="p-8 text-center text-academic-muted">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-academic-error text-center">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-academic-heading">Administration Console</h1>
        <p className="text-academic-muted">Manage system data, users, and course offerings.</p>
      </div>

      <div className="border-y border-academic-border py-6 mb-10 flex flex-wrap md:flex-nowrap divide-y md:divide-y-0 md:divide-x divide-academic-border bg-white">
        <div className="w-full md:w-1/4 px-6 py-2 text-center md:text-left">
          <div className="text-sm uppercase tracking-wider font-bold text-academic-muted mb-1">Students</div>
          <div className="text-3xl font-serif text-academic-primary">{stats.total_students}</div>
        </div>
        <div className="w-full md:w-1/4 px-6 py-2 text-center md:text-left">
          <div className="text-sm uppercase tracking-wider font-bold text-academic-muted mb-1">Courses</div>
          <div className="text-3xl font-serif text-academic-primary">{stats.total_courses}</div>
        </div>
        <div className="w-full md:w-1/4 px-6 py-2 text-center md:text-left">
          <div className="text-sm uppercase tracking-wider font-bold text-academic-muted mb-1">Enrollments</div>
          <div className="text-3xl font-serif text-academic-primary">{stats.total_enrollments}</div>
        </div>
        <div className="w-full md:w-1/4 px-6 py-2 text-center md:text-left">
          <div className="text-sm uppercase tracking-wider font-bold text-academic-muted mb-1">Documents</div>
          <div className="text-3xl font-serif text-academic-primary">{stats.total_files}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="col-span-1 md:col-span-2 border border-academic-border bg-white rounded-sm">
          <div className="px-6 py-4 border-b border-academic-border bg-[#FBFBFA]">
            <h2 className="text-lg font-bold text-academic-heading m-0 border-none pb-0">System Management</h2>
          </div>
          <div className="p-0">
            <Link to="/admin/users" className="block px-6 py-4 border-b border-academic-border hover:bg-gray-50 transition-colors">
              <h3 className="text-md font-bold text-academic-primary mb-1">Student Directory</h3>
              <p className="text-sm text-academic-muted mb-0">Manage accounts, reset access, and oversee activity.</p>
            </Link>
            <Link to="/admin/courses" className="block px-6 py-4 border-b border-academic-border hover:bg-gray-50 transition-colors">
              <h3 className="text-md font-bold text-academic-primary mb-1">Course Curriculum</h3>
              <p className="text-sm text-academic-muted mb-0">Create new offerings, update capacities, and manage details.</p>
            </Link>
            <Link to="/admin/enrollments" className="block px-6 py-4 hover:bg-gray-50 transition-colors">
              <h3 className="text-md font-bold text-academic-primary mb-1">Academic Records</h3>
              <p className="text-sm text-academic-muted mb-0">Track student progress and manage global enrollments.</p>
            </Link>
          </div>
        </div>
        
        <div className="col-span-1">
          <div className="border border-academic-border bg-[#FBFBFA] p-6 rounded-sm">
            <h3 className="text-md font-bold text-academic-heading uppercase tracking-wide mb-4 text-sm border-b border-academic-border pb-2">Quick Actions</h3>
            <ul className="space-y-3">
              <li><Link to="/admin/users" className="text-sm text-academic-primary hover:underline block py-1 font-medium">Add New Student</Link></li>
              <li><Link to="/admin/courses" className="text-sm text-academic-primary hover:underline block py-1 font-medium">Publish New Course</Link></li>
              <li><Link to="/admin/enrollments" className="text-sm text-academic-primary hover:underline block py-1 font-medium">Audit Enrollments</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
