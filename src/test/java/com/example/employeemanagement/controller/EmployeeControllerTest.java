package com.example.employeemanagement.controller;

import com.example.employeemanagement.dto.EmployeeDTO;
import com.example.employeemanagement.dto.EmployeeStatsDTO;
import com.example.employeemanagement.entity.EmployeeStatus;
import com.example.employeemanagement.exception.DuplicateEmailException;
import com.example.employeemanagement.exception.EmployeeNotFoundException;
import com.example.employeemanagement.service.EmployeeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(EmployeeController.class)
@TestPropertySource(locations = "classpath:application-test.properties")
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EmployeeService employeeService;

    private ObjectMapper objectMapper;
    private EmployeeDTO sampleDTO;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());

        sampleDTO = new EmployeeDTO(1L, "Alice", "Smith", "alice.smith@example.com", "+1122334455",
                "Finance", "Accountant", new BigDecimal("70000.00"),
                LocalDate.of(2023, 3, 10), "Female", "789 Pine St", "FinanceCity", "NY", "USA",
                EmployeeStatus.ACTIVE, null, null);
    }

    @Test
    @DisplayName("GET /api/employees should return list of employees with 200 OK")
    void getAllEmployees_ShouldReturnList() throws Exception {
        when(employeeService.getAllEmployees()).thenReturn(Arrays.asList(sampleDTO));

        mockMvc.perform(get("/api/employees")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].firstName", is("Alice")))
                .andExpect(jsonPath("$[0].email", is("alice.smith@example.com")));

        verify(employeeService, times(1)).getAllEmployees();
    }

    @Test
    @DisplayName("GET /api/employees/{id} should return employee when found")
    void getEmployeeById_Found() throws Exception {
        when(employeeService.getEmployeeById(1L)).thenReturn(sampleDTO);

        mockMvc.perform(get("/api/employees/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.firstName", is("Alice")));

        verify(employeeService, times(1)).getEmployeeById(1L);
    }

    @Test
    @DisplayName("GET /api/employees/{id} should return 404 NOT FOUND when not found")
    void getEmployeeById_NotFound() throws Exception {
        when(employeeService.getEmployeeById(99L)).thenThrow(new EmployeeNotFoundException(99L));

        mockMvc.perform(get("/api/employees/99")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status", is(404)))
                .andExpect(jsonPath("$.message", is("Employee not found with id: 99")));

        verify(employeeService, times(1)).getEmployeeById(99L);
    }

    @Test
    @DisplayName("POST /api/employees should return 201 CREATED when valid")
    void createEmployee_Success() throws Exception {
        when(employeeService.createEmployee(any(EmployeeDTO.class))).thenReturn(sampleDTO);

        mockMvc.perform(post("/api/employees")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.firstName", is("Alice")));

        verify(employeeService, times(1)).createEmployee(any(EmployeeDTO.class));
    }

    @Test
    @DisplayName("POST /api/employees should return 400 BAD REQUEST when email duplicate")
    void createEmployee_DuplicateEmail() throws Exception {
        when(employeeService.createEmployee(any(EmployeeDTO.class)))
                .thenThrow(new DuplicateEmailException("Employee with this email already exists."));

        mockMvc.perform(post("/api/employees")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status", is(400)))
                .andExpect(jsonPath("$.message", is("Employee with this email already exists.")));
    }

    @Test
    @DisplayName("PUT /api/employees/{id} should return 200 OK on successful update")
    void updateEmployee_Success() throws Exception {
        when(employeeService.updateEmployee(eq(1L), any(EmployeeDTO.class))).thenReturn(sampleDTO);

        mockMvc.perform(put("/api/employees/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName", is("Alice")));

        verify(employeeService, times(1)).updateEmployee(eq(1L), any(EmployeeDTO.class));
    }

    @Test
    @DisplayName("DELETE /api/employees/{id} should return 204 NO CONTENT")
    void deleteEmployee_Success() throws Exception {
        doNothing().when(employeeService).deleteEmployee(1L);

        mockMvc.perform(delete("/api/employees/1"))
                .andExpect(status().isNoContent());

        verify(employeeService, times(1)).deleteEmployee(1L);
    }

    @Test
    @DisplayName("GET /api/employees/stats should return stats DTO")
    void getEmployeeStatistics_Success() throws Exception {
        EmployeeStatsDTO stats = new EmployeeStatsDTO(10, 7, 2, 1);
        when(employeeService.getEmployeeStatistics()).thenReturn(stats);

        mockMvc.perform(get("/api/employees/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEmployees", is(10)))
                .andExpect(jsonPath("$.activeEmployees", is(7)))
                .andExpect(jsonPath("$.inactiveEmployees", is(2)))
                .andExpect(jsonPath("$.onLeaveEmployees", is(1)));
    }
}
