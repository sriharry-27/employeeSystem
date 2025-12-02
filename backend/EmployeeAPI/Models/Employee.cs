using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeAPI.Models
{
    /// <summary>
    /// Employee domain model with validation attributes
    /// </summary>
    public class Employee
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>
        /// Unique employee identifier (e.g., EMP001)
        /// Displayed as "Id" in UI
        /// </summary>
        [Required(ErrorMessage = "Employee ID is required")]
        [StringLength(20, MinimumLength = 3, ErrorMessage = "Employee ID must be between 3 and 20 characters")]
        public string EmployeeId { get; set; } = string.Empty;

        [Required(ErrorMessage = "Name is required")]
        [StringLength(50, MinimumLength = 3, ErrorMessage = "Name must be between 3 and 50 characters")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Phone is required")]
        [RegularExpression(@"^\(\d{3}\) \d{3}-\d{4}$", ErrorMessage = "Phone must be in format (XXX) XXX-XXXX")]
        public string Phone { get; set; } = string.Empty;

        [Required(ErrorMessage = "Department is required")]
        [StringLength(50, MinimumLength = 2, ErrorMessage = "Department must be between 2 and 50 characters")]
        public string Department { get; set; } = string.Empty;

        [Required(ErrorMessage = "Joining Date is required")]
        [DataType(DataType.Date)]
        public DateTime JoiningDate { get; set; }

        /// <summary>
        /// Soft delete flag - false = "Previous Employees"
        /// </summary>
        public bool IsActive { get; set; } = true;

        /// <summary>
        /// Auto-filled when employee is deactivated
        /// </summary>
        public DateTime? DeactivatedDate { get; set; }

        // Audit fields (Best Practice)
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}