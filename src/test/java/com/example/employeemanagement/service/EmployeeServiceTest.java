package com.example.employeemanagement.service;

import com.example.employeemanagement.dto.EmployeeDTO;
import com.example.employeemanagement.dto.EmployeeStatsDTO;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.entity.EmployeeStatus;
import com.example.employeemanagement.exception.DuplicateEmailException;
import com.example.employeemanagement.exception.EmployeeNotFoundException;
import com.example.employeemanagement.repository.EmployeeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeServiceImpl employeeService;

    private Employee employee1;
    private Employee employee2;
    private EmployeeDTO employeeDTO;

    @BeforeEach
    void setUp() {
        employee1 = new Employee(1L, "John", "Doe", "john.doe@example.com", "+1234567890",
                "IT", "Software Engineer", new BigDecimal("75000.00"),
                LocalDate.of(2023, 1, 15), "Male", "123 Main St", "TechCity", "CA", "USA",
                EmployeeStatus.ACTIVE);

        employee2 = new Employee(2L, "Jane", "Smith", "jane.smith@example.com", "+0987654321",
                "HR", "HR Specialist", new BigDecimal("65000.00"),
                LocalDate.of(2022, 6, 1), "Female", "456 Oak St", "TechCity", "CA", "USA",
                EmployeeStatus.ON_LEAVE);

        employeeDTO = new EmployeeDTO(null, "John", "Doe", "john.doe@example.com", "+1234567890",
                "IT", "Software Engineer", new BigDecimal("75000.00"),
                LocalDate.of(2023, 1, 15), "Male", "123 Main St", "TechCity", "CA", "USA",
                EmployeeStatus.ACTIVE, null, null);
    }

    @Test
    @DisplayName("Should return all employees successfully")
    void getAllEmployees_Success() {
        when(employeeRepository.findAll()).thenReturn(Arrays.asList(employee1, employee2));

        List<EmployeeDTO> result = employeeService.getAllEmployees();

        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("John", result.get(0).getFirstName());
        assertEquals("Jane", result.get(1).getFirstName());
        verify(employeeRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should return employee by ID when employee exists")
    void getEmployeeById_Success() {
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee1));

        EmployeeDTO result = employeeService.getEmployeeById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("john.doe@example.com", result.getEmail());
        verify(employeeRepository, times(1)).findById(1L);
    }

    @Test
    @DisplayName("Should throw EmployeeNotFoundException when employee ID does not exist")
    void getEmployeeById_NotFound() {
        when(employeeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(EmployeeNotFoundException.class, () -> employeeService.getEmployeeById(99L));
        verify(employeeRepository, times(1)).findById(99L);
    }

    @Test
    @DisplayName("Should create employee successfully when email is unique")
    void createEmployee_Success() {
        when(employeeRepository.existsByEmail(employeeDTO.getEmail())).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenReturn(employee1);

        EmployeeDTO created = employeeService.createEmployee(employeeDTO);

        assertNotNull(created);
        assertEquals("John", created.getFirstName());
        assertEquals("john.doe@example.com", created.getEmail());
        verify(employeeRepository, times(1)).existsByEmail(employeeDTO.getEmail());
        verify(employeeRepository, times(1)).save(any(Employee.class));
    }

    @Test
    @DisplayName("Should throw DuplicateEmailException when creating employee with existing email")
    void createEmployee_DuplicateEmail() {
        when(employeeRepository.existsByEmail(employeeDTO.getEmail())).thenReturn(true);

        assertThrows(DuplicateEmailException.class, () -> employeeService.createEmployee(employeeDTO));
        verify(employeeRepository, times(1)).existsByEmail(employeeDTO.getEmail());
        verify(employeeRepository, never()).save(any(Employee.class));
    }

    @Test
    @DisplayName("Should update existing employee successfully")
    void updateEmployee_Success() {
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee1));
        when(employeeRepository.existsByEmailAndIdNot(employeeDTO.getEmail(), 1L)).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenReturn(employee1);

        EmployeeDTO updated = employeeService.updateEmployee(1L, employeeDTO);

        assertNotNull(updated);
        assertEquals("John", updated.getFirstName());
        verify(employeeRepository, times(1)).findById(1L);
        verify(employeeRepository, times(1)).save(any(Employee.class));
    }

    @Test
    @DisplayName("Should delete employee when ID exists")
    void deleteEmployee_Success() {
        when(employeeRepository.existsById(1L)).thenReturn(true);

        employeeService.deleteEmployee(1L);

        verify(employeeRepository, times(1)).existsById(1L);
        verify(employeeRepository, times(1)).deleteById(1L);
    }

    @Test
    @DisplayName("Should return statistics correctly")
    void getEmployeeStatistics_Success() {
        when(employeeRepository.count()).thenReturn(10L);
        when(employeeRepository.countByStatus(EmployeeStatus.ACTIVE)).thenReturn(7L);
        when(employeeRepository.countByStatus(EmployeeStatus.INACTIVE)).thenReturn(2L);
        when(employeeRepository.countByStatus(EmployeeStatus.ON_LEAVE)).thenReturn(1L);

        EmployeeStatsDTO stats = employeeService.getEmployeeStatistics();

        assertNotNull(stats);
        assertEquals(10L, stats.getTotalEmployees());
        assertEquals(7L, stats.getActiveEmployees());
        assertEquals(2L, stats.getInactiveEmployees());
        assertEquals(1L, stats.getOnLeaveEmployees());
    }
}
