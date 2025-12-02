using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeAPI.Data;
using EmployeeAPI.Models;

namespace EmployeeAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EmployeesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<EmployeesController> _logger;
        private readonly DateTime CompanyStartDate = new DateTime(2007, 1, 1);

        public EmployeesController(AppDbContext context, ILogger<EmployeesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// GET: api/Employees - Get all active employees
        /// </summary>
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<Employee>>> GetEmployees()
        {
            try
            {
                var employees = await _context.Employees
                    .Where(e => e.IsActive)
                    .OrderByDescending(e => e.Id)
                    .AsNoTracking()
                    .ToListAsync();

                _logger.LogInformation("Retrieved {Count} active employees", employees.Count);
                return Ok(employees);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving active employees");
                return StatusCode(500, new { message = "An error occurred while retrieving employees" });
            }
        }

        /// <summary>
        /// GET: api/Employees/previous - Get all inactive employees
        /// </summary>
        [HttpGet("previous")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<Employee>>> GetPreviousEmployees()
        {
            try
            {
                var employees = await _context.Employees
                    .Where(e => !e.IsActive)
                    .OrderByDescending(e => e.DeactivatedDate)
                    .AsNoTracking()
                    .ToListAsync();

                _logger.LogInformation("Retrieved {Count} previous employees", employees.Count);
                return Ok(employees);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving previous employees");
                return StatusCode(500, new { message = "An error occurred while retrieving previous employees" });
            }
        }

        /// <summary>
        /// GET: api/Employees/5 - Get employee by ID
        /// </summary>
        [HttpGet("{id}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<Employee>> GetEmployee(int id)
        {
            try
            {
                var employee = await _context.Employees
                    .AsNoTracking()
                    .FirstOrDefaultAsync(e => e.Id == id);

                if (employee == null)
                {
                    _logger.LogWarning("Employee with ID {Id} not found", id);
                    return NotFound(new { message = "Employee not found" });
                }

                return Ok(employee);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving employee {Id}", id);
                return StatusCode(500, new { message = "An error occurred while retrieving employee" });
            }
        }

        /// <summary>
        /// GET: api/Employees/search?query=john
        /// Searches BOTH active and inactive employees
        /// </summary>
        [HttpGet("search")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public async Task<ActionResult<IEnumerable<Employee>>> SearchEmployees([FromQuery] string query)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(query))
                {
                    return Ok(new List<Employee>());
                }

                var searchTerm = query.Trim().ToLower();

                var employees = await _context.Employees
                    .Where(e => e.Name.ToLower().Contains(searchTerm) ||
                               e.EmployeeId.ToLower().Contains(searchTerm) ||
                               e.Department.ToLower().Contains(searchTerm))
                    .OrderByDescending(e => e.IsActive) // Active first
                    .ThenByDescending(e => e.Id)
                    .AsNoTracking()
                    .ToListAsync();

                _logger.LogInformation("Search for '{Query}' returned {Count} results", query, employees.Count);
                return Ok(employees);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error searching employees with query '{Query}'", query);
                return StatusCode(500, new { message = "An error occurred while searching employees" });
            }
        }

        /// <summary>
        /// POST: api/Employees - Create new employee
        /// </summary>
        [HttpPost]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<Employee>> CreateEmployee(Employee employee)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                // Validate joining date
                if (employee.JoiningDate < CompanyStartDate)
                {
                    return BadRequest(new { message = "Joining date cannot be before company start date (January 2007)" });
                }

                if (employee.JoiningDate > DateTime.Now)
                {
                    return BadRequest(new { message = "Joining date cannot be in the future" });
                }

                // Check if EmployeeId already exists
                if (await _context.Employees.AnyAsync(e => e.EmployeeId == employee.EmployeeId))
                {
                    return BadRequest(new { message = "Employee ID already exists" });
                }

                employee.IsActive = true;
                employee.DeactivatedDate = null;
                employee.CreatedAt = DateTime.UtcNow;

                _context.Employees.Add(employee);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Created employee {EmployeeId} - {Name}", employee.EmployeeId, employee.Name);

                return CreatedAtAction(nameof(GetEmployee), new { id = employee.Id }, employee);
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Database error creating employee");
                return StatusCode(500, new { message = "Database error occurred while creating employee" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating employee");
                return StatusCode(500, new { message = "An error occurred while creating employee" });
            }
        }

        /// <summary>
        /// PUT: api/Employees/5 - Update employee
        /// </summary>
        [HttpPut("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> UpdateEmployee(int id, Employee employee)
        {
            try
            {
                if (id != employee.Id)
                {
                    return BadRequest(new { message = "ID mismatch" });
                }

                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                // Validate joining date
                if (employee.JoiningDate < CompanyStartDate)
                {
                    return BadRequest(new { message = "Joining date cannot be before company start date (January 2007)" });
                }

                if (employee.JoiningDate > DateTime.Now)
                {
                    return BadRequest(new { message = "Joining date cannot be in the future" });
                }

                // Check if EmployeeId already exists for another employee
                if (await _context.Employees.AnyAsync(e => e.EmployeeId == employee.EmployeeId && e.Id != id))
                {
                    return BadRequest(new { message = "Employee ID already exists" });
                }

                employee.UpdatedAt = DateTime.UtcNow;
                _context.Entry(employee).State = EntityState.Modified;

                await _context.SaveChangesAsync();

                _logger.LogInformation("Updated employee {Id} - {EmployeeId}", id, employee.EmployeeId);

                return NoContent();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!await EmployeeExists(id))
                {
                    return NotFound(new { message = "Employee not found" });
                }
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating employee {Id}", id);
                return StatusCode(500, new { message = "An error occurred while updating employee" });
            }
        }

        /// <summary>
        /// DELETE: api/Employees/5 - Soft delete (move to previous)
        /// Auto-fills DeactivatedDate
        /// </summary>
        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> DeactivateEmployee(int id)
        {
            try
            {
                var employee = await _context.Employees.FindAsync(id);

                if (employee == null)
                {
                    return NotFound(new { message = "Employee not found" });
                }

                // Soft delete
                employee.IsActive = false;
                employee.DeactivatedDate = DateTime.UtcNow; // AUTO-FILLED
                employee.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                _logger.LogInformation("Deactivated employee {Id} - {EmployeeId}", id, employee.EmployeeId);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deactivating employee {Id}", id);
                return StatusCode(500, new { message = "An error occurred while deactivating employee" });
            }
        }

        /// <summary>
        /// DELETE: api/Employees/5/permanent - Hard delete (permanent)
        /// </summary>
        [HttpDelete("{id}/permanent")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> DeleteEmployeePermanent(int id)
        {
            try
            {
                var employee = await _context.Employees.FindAsync(id);

                if (employee == null)
                {
                    return NotFound(new { message = "Employee not found" });
                }

                _context.Employees.Remove(employee);
                await _context.SaveChangesAsync();

                _logger.LogWarning("Permanently deleted employee {Id} - {EmployeeId}", id, employee.EmployeeId);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error permanently deleting employee {Id}", id);
                return StatusCode(500, new { message = "An error occurred while deleting employee" });
            }
        }

        /// <summary>
        /// POST: api/Employees/5/restore - Restore from previous employees
        /// </summary>
        [HttpPost("{id}/restore")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> RestoreEmployee(int id)
        {
            try
            {
                var employee = await _context.Employees.FindAsync(id);

                if (employee == null)
                {
                    return NotFound(new { message = "Employee not found" });
                }

                if (employee.IsActive)
                {
                    return BadRequest(new { message = "Employee is already active" });
                }

                employee.IsActive = true;
                employee.DeactivatedDate = null;
                employee.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                _logger.LogInformation("Restored employee {Id} - {EmployeeId}", id, employee.EmployeeId);

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error restoring employee {Id}", id);
                return StatusCode(500, new { message = "An error occurred while restoring employee" });
            }
        }

        private async Task<bool> EmployeeExists(int id)
        {
            return await _context.Employees.AnyAsync(e => e.Id == id);
        }
    }
}