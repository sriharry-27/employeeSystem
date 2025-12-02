import axios from 'axios';

const API_BASE_URL = 'http://localhost:5082/api/employees';

/**
 * Employee Service - Handles all API calls
 * Centralized error handling with detailed error messages
 */
const employeeService = {
  /**
   * Get all active employees
   */
  getAllEmployees: async () => {
    try {
      const response = await axios.get(API_BASE_URL);
      return response.data;
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  },

  /**
   * Get all previous (inactive) employees
   */
  getPreviousEmployees: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/previous`);
      return response.data;
    } catch (error) {
      console.error('Error fetching previous employees:', error);
      throw error;
    }
  },

  /**
   * Get single employee by ID
   */
  getEmployee: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching employee:', error);
      throw error;
    }
  },

  /**
   * Search employees (searches BOTH active and inactive)
   */
  searchEmployees: async (query) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/search?query=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      console.error('Error searching employees:', error);
      throw error;
    }
  },

  /**
   * Create new employee
   */
  createEmployee: async (employee) => {
    try {
      const response = await axios.post(API_BASE_URL, employee);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                           error.response?.data?.errors || 
                           'Failed to create employee';
      throw new Error(errorMessage);
    }
  },

  /**
   * Update existing employee
   */
  updateEmployee: async (id, employee) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/${id}`, employee);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                           error.response?.data?.errors || 
                           'Failed to update employee';
      throw new Error(errorMessage);
    }
  },

  /**
   * Soft delete - move to previous employees
   * Auto-fills DeactivatedDate on backend
   */
  deactivateEmployee: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/${id}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                           'Failed to deactivate employee';
      throw new Error(errorMessage);
    }
  },

  /**
   * Permanent delete - cannot be undone
   */
  deleteEmployeePermanent: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/${id}/permanent`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                           'Failed to delete employee';
      throw new Error(errorMessage);
    }
  },

  /**
   * Restore employee from previous to active
   */
  restoreEmployee: async (id) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/${id}/restore`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                           'Failed to restore employee';
      throw new Error(errorMessage);
    }
  }
};

export default employeeService;