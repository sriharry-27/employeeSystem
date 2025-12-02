import React from 'react';

/**
 * EmployeeList Component
 * Displays employee table with conditional columns and actions
 */
const EmployeeList = ({ 
  employees, 
  onEdit, 
  onDelete, 
  showRestoreButton = false, 
  onRestore, 
  isSearchMode = false 
}) => {
  /**
   * Empty state when no employees found
   */
  if (employees.length === 0) {
    return (
      <div className="empty-state">
        <i className="bi bi-inbox empty-icon"></i>
        <h4>No Employees Found</h4>
        <p className="text-muted">
          {isSearchMode
            ? 'No employees match your search criteria'
            : showRestoreButton
            ? 'No previous employees to display'
            : 'Start by adding your first employee'}
        </p>
      </div>
    );
  }

  /**
   * Format date to readable format
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="table-responsive">
      <table className="table employee-table">
        <thead>
          <tr>
            <th>Avatar</th>
            <th>Id</th>
            <th>Name</th>
            {isSearchMode && <th>Status</th>}
            <th>Phone</th>
            <th>Department</th>
            <th>Joining Date</th>
            {showRestoreButton && <th>Deactivated Date</th>}
            <th className="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee, index) => (
            <tr key={employee.id} style={{ animationDelay: `${index * 0.05}s` }}>
              {/* Avatar */}
              <td>
                <div className="employee-avatar">
                  {employee.name.charAt(0).toUpperCase()}
                </div>
              </td>

              {/* Employee ID */}
              <td>
                <span className="badge bg-info">{employee.employeeId}</span>
              </td>

              {/* Name */}
              <td>
                <strong>{employee.name}</strong>
              </td>

              {/* Status Badge - Only in search mode */}
              {isSearchMode && (
                <td>
                  {employee.isActive ? (
                    <span className="badge bg-success">
                      <i className="bi bi-check-circle me-1"></i>
                      Current
                    </span>
                  ) : (
                    <span className="badge bg-warning text-dark">
                      <i className="bi bi-archive me-1"></i>
                      Previous
                    </span>
                  )}
                </td>
              )}

              {/* Phone */}
              <td>
                <i className="bi bi-telephone me-2"></i>
                {employee.phone}
              </td>

              {/* Department */}
              <td>
                <span className="badge bg-secondary">{employee.department}</span>
              </td>

              {/* Joining Date */}
              <td>
                <i className="bi bi-calendar-check me-2"></i>
                {formatDate(employee.joiningDate)}
              </td>

              {/* Deactivated Date - Only in Previous Employees view */}
              {showRestoreButton && (
                <td>
                  <i className="bi bi-calendar-x me-2"></i>
                  {formatDate(employee.deactivatedDate)}
                </td>
              )}

              {/* Action Buttons */}
              <td>
                <div className="action-buttons">
                  {showRestoreButton ? (
                    <>
                      {/* Previous Employees Actions */}
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => onRestore(employee.id)}
                        title="Restore Employee"
                      >
                        <i className="bi bi-arrow-counterclockwise"></i>
                        <span className="d-none d-lg-inline ms-1">Restore</span>
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete(employee.id)}
                        title="Delete Permanently"
                      >
                        <i className="bi bi-trash3"></i>
                        <span className="d-none d-lg-inline ms-1">Delete</span>
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Current Employees Actions */}
                      {(!isSearchMode || employee.isActive) && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => onEdit(employee)}
                          title="Edit Employee"
                          disabled={isSearchMode && !employee.isActive}
                        >
                          <i className="bi bi-pencil"></i>
                          <span className="d-none d-lg-inline ms-1">Edit</span>
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => onDelete(employee.id)}
                        title="Move to Previous Employees"
                        disabled={isSearchMode && !employee.isActive}
                      >
                        <i className="bi bi-archive"></i>
                        <span className="d-none d-lg-inline ms-1">Remove</span>
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeList;