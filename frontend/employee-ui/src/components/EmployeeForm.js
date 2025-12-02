import React, { useState, useEffect } from 'react';
import employeeService from '../services/employeeService';
import { toast } from 'react-toastify';

/**
 * EmployeeForm Component
 * Handles both Add and Edit functionality with real-time validation
 */
const EmployeeForm = ({ editingEmployee, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    id: 0,
    employeeId: '',
    name: '',
    phone: '',
    department: '',
    joiningDate: '',
    isActive: true
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({});

  // Load editing employee data
  useEffect(() => {
    if (editingEmployee) {
      setFormData({
        ...editingEmployee,
        joiningDate: editingEmployee.joiningDate?.split('T')[0] || ''
      });
    }
  }, [editingEmployee]);

  /**
   * Format phone number to (XXX) XXX-XXXX
   */
  const formatPhone = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  /**
   * Validate individual field
   */
  const validateField = (name, value) => {
    let error = '';

    switch (name) {
      case 'employeeId':
        if (!value.trim()) {
          error = 'Employee ID is required';
        } else if (value.trim().length < 3 || value.trim().length > 20) {
          error = 'Employee ID must be between 3 and 20 characters';
        }
        break;

      case 'name':
        if (!value.trim()) {
          error = 'Name is required';
        } else if (value.trim().length < 3) {
          error = 'Name must be at least 3 characters';
        } else if (value.trim().length > 50) {
          error = 'Name must not exceed 50 characters';
        }
        break;

      case 'phone':
        const cleaned = value.replace(/\D/g, '');
        if (!value) {
          error = 'Phone is required';
        } else if (cleaned.length !== 10) {
          error = 'Phone must be 10 digits';
        }
        break;

      case 'department':
        if (!value.trim()) {
          error = 'Department is required';
        } else if (value.trim().length < 2 || value.trim().length > 50) {
          error = 'Department must be between 2 and 50 characters';
        }
        break;

      case 'joiningDate':
        if (!value) {
          error = 'Joining Date is required';
        } else {
          const joinDate = new Date(value);
          const companyStartDate = new Date('2007-01-01');
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          if (joinDate < companyStartDate) {
            error = 'Joining date cannot be before January 2007 (company start date)';
          } else if (joinDate > today) {
            error = 'Joining date cannot be in the future';
          }
        }
        break;

      default:
        break;
    }

    return error;
  };

  /**
   * Handle input change with real-time validation
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    // Auto-format phone number
    if (name === 'phone') {
      newValue = formatPhone(value);
    }

    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    // Validate if field has been touched
    if (touched[name]) {
      const error = validateField(name, newValue);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  /**
   * Handle field blur - mark as touched and validate
   */
  const handleBlur = (e) => {
    const { name, value } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  /**
   * Validate entire form
   */
  const validateForm = () => {
    const newErrors = {};
    
    Object.keys(formData).forEach(key => {
      if (key !== 'id' && key !== 'isActive' && key !== 'deactivatedDate') {
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      employeeId: true,
      name: true,
      phone: true,
      department: true,
      joiningDate: true
    });

    if (!validateForm()) {
      toast.error('Please fix validation errors');
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingEmployee) {
        await employeeService.updateEmployee(formData.id, formData);
        toast.success('Employee updated successfully!');
      } else {
        await employeeService.createEmployee(formData);
        toast.success('Employee added successfully!');
      }

      resetForm();
      onSuccess();
    } catch (error) {
      toast.error(error.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setFormData({
      id: 0,
      employeeId: '',
      name: '',
      phone: '',
      department: '',
      joiningDate: '',
      isActive: true
    });
    setErrors({});
    setTouched({});
  };

  /**
   * Handle cancel button
   */
  const handleCancel = () => {
    resetForm();
    onCancel();
  };

  return (
    <div className="modern-card gradient-card">
      <h3 className="form-title">
        <i className="bi bi-person-plus-fill me-2"></i>
        {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
      </h3>

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          {/* Employee ID */}
          <div className="col-md-6">
            <label className="form-label">Id *</label>
            <input
              type="text"
              className={`form-control ${errors.employeeId ? 'is-invalid' : ''}`}
              name="employeeId"
              value={formData.employeeId}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g., EMP001"
              disabled={!!editingEmployee}
            />
            {errors.employeeId && (
              <div className="invalid-feedback">{errors.employeeId}</div>
            )}
            <small className="text-muted">Must be unique across all employees</small>
          </div>

          {/* Name */}
          <div className="col-md-6">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter full name"
            />
            {errors.name && (
              <div className="invalid-feedback">{errors.name}</div>
            )}
          </div>

          {/* Phone */}
          <div className="col-md-6">
            <label className="form-label">Phone Number *</label>
            <input
              type="text"
              className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="(XXX) XXX-XXXX"
              maxLength="14"
            />
            {errors.phone && (
              <div className="invalid-feedback">{errors.phone}</div>
            )}
          </div>

          {/* Department */}
          <div className="col-md-6">
            <label className="form-label">Department *</label>
            <input
              type="text"
              className={`form-control ${errors.department ? 'is-invalid' : ''}`}
              name="department"
              value={formData.department}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g., Engineering, HR, Sales"
            />
            {errors.department && (
              <div className="invalid-feedback">{errors.department}</div>
            )}
          </div>

          {/* Joining Date */}
          <div className="col-md-6">
            <label className="form-label">Joining Date *</label>
            <input
              type="date"
              className={`form-control ${errors.joiningDate ? 'is-invalid' : ''}`}
              name="joiningDate"
              value={formData.joiningDate}
              onChange={handleChange}
              onBlur={handleBlur}
              min="2007-01-01"
              max={new Date().toISOString().split('T')[0]}
            />
            {errors.joiningDate && (
              <div className="invalid-feedback">{errors.joiningDate}</div>
            )}
            <small className="text-muted">Company started: January 2007</small>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex gap-2 mt-4">
          <button
            type="submit"
            className="btn btn-primary px-4"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                {editingEmployee ? 'Updating...' : 'Adding...'}
              </>
            ) : (
              <>
                <i className={`bi ${editingEmployee ? 'bi-check-circle' : 'bi-plus-circle'} me-2`}></i>
                {editingEmployee ? 'Update Employee' : 'Add Employee'}
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary px-4"
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            <i className="bi bi-x-circle me-2"></i>
            {editingEmployee ? 'Cancel Edit' : 'Reset Form'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;