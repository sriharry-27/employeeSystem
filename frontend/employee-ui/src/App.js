import React, { useState, useEffect } from 'react';
import EmployeeForm from './components/EmployeeForm';
import EmployeeList from './components/EmployeeList';
import employeeService from './services/employeeService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/App.css';

/**
 * Main App Component
 * Manages application state and orchestrates all functionality
 */
function App() {
  const [employees, setEmployees] = useState([]);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showPreviousEmployees, setShowPreviousEmployees] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);

  // Load employees on mount and view change
  useEffect(() => {
    loadEmployees();
  }, [showPreviousEmployees]);

  /**
   * Load employees based on current view
   */
  const loadEmployees = async () => {
    try {
      setLoading(true);
      setIsSearchMode(false);
      
      const data = showPreviousEmployees
        ? await employeeService.getPreviousEmployees()
        : await employeeService.getAllEmployees();
      
      setEmployees(data);
    } catch (error) {
      toast.error('Failed to load employees');
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle search functionality
   * Searches BOTH active and inactive employees
   */
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      loadEmployees();
      return;
    }

    try {
      setLoading(true);
      setIsSearchMode(true);
      
      const data = await employeeService.searchEmployees(searchQuery);
      setEmployees(data);

      if (data.length === 0) {
        toast.info('No employees found');
      }
    } catch (error) {
      toast.error('Search failed');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Clear search and return to normal view
   */
  const clearSearch = () => {
    setSearchQuery('');
    setIsSearchMode(false);
    loadEmployees();
  };

  /**
   * Handle edit employee
   */
  const handleEdit = (employee) => {
    if (!employee.isActive && isSearchMode) {
      toast.warning('Cannot edit previous employees. Please restore first.');
      return;
    }

    setEditingEmployee(employee);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Handle delete/deactivate employee
   */
  const handleDelete = async (id) => {
    const employee = employees.find(e => e.id === id);

    if (showPreviousEmployees) {
      // Permanent delete from Previous Employees page
      if (window.confirm(`Are you sure you want to PERMANENTLY delete ${employee?.name}? This action cannot be undone.`)) {
        try {
          await employeeService.deleteEmployeePermanent(id);
          toast.success('Employee permanently deleted');
          loadEmployees();
        } catch (error) {
          toast.error('Failed to delete employee');
          console.error('Delete error:', error);
        }
      }
    } else {
      // Soft delete (move to previous employees)
      if (isSearchMode && !employee.isActive) {
        toast.warning('This employee is already in Previous Employees');
        return;
      }

      if (window.confirm(`Move ${employee?.name} to Previous Employees?`)) {
        try {
          await employeeService.deactivateEmployee(id);
          toast.success('Employee moved to Previous Employees');
          
          if (isSearchMode) {
            handleSearch({ preventDefault: () => {} });
          } else {
            loadEmployees();
          }
        } catch (error) {
          toast.error('Failed to remove employee');
          console.error('Deactivate error:', error);
        }
      }
    }
  };

  /**
   * Handle restore employee
   */
  const handleRestore = async (id) => {
    const employee = employees.find(e => e.id === id);

    if (window.confirm(`Restore ${employee?.name} to active employees?`)) {
      try {
        await employeeService.restoreEmployee(id);
        toast.success('Employee restored successfully');
        loadEmployees();
      } catch (error) {
        toast.error('Failed to restore employee');
        console.error('Restore error:', error);
      }
    }
  };

  /**
   * Handle successful form submission
   */
  const handleSuccess = () => {
    setEditingEmployee(null);
    
    if (isSearchMode) {
      clearSearch();
    } else {
      loadEmployees();
    }
  };

  /**
   * Handle form cancel
   */
  const handleCancel = () => {
    setEditingEmployee(null);
  };

  /**
   * Toggle between Current and Previous employees view
   */
  const toggleView = () => {
    setShowPreviousEmployees(!showPreviousEmployees);
    setSearchQuery('');
    setEditingEmployee(null);
    setIsSearchMode(false);
  };

  return (
    <div className="app-container">
      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      {/* Background Overlay */}
      <div className="app-overlay"></div>

      {/* Main Content */}
      <div className="container py-5">
        {/* Header */}
        <header className="app-header text-center mb-5">
          <div className="header-icon">
            <i className="bi bi-people-fill"></i>
          </div>
          <h1 className="display-3 fw-bold gradient-text mb-2">
            Employee Directory
          </h1>
          <p className="lead text-white-50">
            {showPreviousEmployees
              ? 'Manage Previous Employees'
              : isSearchMode
              ? 'Search Results - All Employees'
              : 'Manage Your Team Efficiently'}
          </p>
        </header>

        {/* View Toggle Button */}
        <div className="text-center mb-4">
          <button
            className={`btn ${showPreviousEmployees ? 'btn-outline-light' : 'btn-warning'} px-4 py-2`}
            onClick={toggleView}
          >
            <i className={`bi ${showPreviousEmployees ? 'bi-people' : 'bi-archive'} me-2`}></i>
            {showPreviousEmployees ? 'View Current Employees' : 'View Previous Employees'}
          </button>
        </div>

        {/* Form Section - Only for current employees */}
        {!showPreviousEmployees && !isSearchMode && (
          <EmployeeForm
            editingEmployee={editingEmployee}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        )}

        {/* Search and List Section */}
        <div className="modern-card mt-4">
          {/* Section Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="m-0">
              <i className={`bi ${isSearchMode ? 'bi-search' : showPreviousEmployees ? 'bi-archive' : 'bi-people'} me-2`}></i>
              {isSearchMode ? 'Search Results' : showPreviousEmployees ? 'Previous Employees' : 'Current Employees'}
            </h3>
            <span className="badge bg-primary fs-6">
              Total: {employees.length}
            </span>
          </div>

          {/* Search Box */}
          <div className="search-container mb-4">
            <form onSubmit={handleSearch} className="d-flex gap-2">
              <div className="input-group flex-grow-1">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name, ID, or department (searches all employees)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={clearSearch}
                >
                  Clear
                </button>
              )}
            </form>
            {isSearchMode && (
              <small className="text-muted mt-2 d-block">
                <i className="bi bi-info-circle me-1"></i>
                Searching across all employees (current and previous)
              </small>
            )}
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading employees...</p>
            </div>
          ) : (
            <EmployeeList
              employees={employees}
              onEdit={handleEdit}
              onDelete={handleDelete}
              showRestoreButton={showPreviousEmployees}
              onRestore={handleRestore}
              isSearchMode={isSearchMode}
            />
          )}
        </div>

        {/* Footer */}
        <footer className="text-center mt-5 text-white-50">
          <p className="mb-0">
            <i className="bi bi-building me-2"></i>
            Employee Directory System | Company Est. January 2007
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;