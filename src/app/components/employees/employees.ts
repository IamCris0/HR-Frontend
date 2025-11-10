// src/app/employees/employees.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeService } from '../../services/employee';
import { CommonModule } from '@angular/common';

interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number?: string;
  hire_date: Date;
  job_id: string;
  salary: number;
  commission_pct?: number;
  manager_id?: number;
  department_id?: number;
  job_title?: string;
  department_name?: string;
  manager_name?: string;
}

interface Department {
  department_id: number;
  department_name: string;
}

interface Job {
  job_id: string;
  job_title: string;
}

@Component({
  selector: 'app-employees',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './employees.html',
  styleUrls: ['./employees.css']
})
export class EmployeesComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  departments: Department[] = [];
  jobs: Job[] = [];
  
  employeeForm!: FormGroup;
  showModal = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedEmployee: Employee | null = null;
  isLoading = false;

  // Filtros
  searchTerm = '';
  filterDepartment = '';
  filterJob = '';

  // Estadísticas
  totalEmployees = 0;
  activeEmployees = 0;
  totalDepartments = 0;
  averageSalary = 0;

  constructor(
    private employeeService: EmployeeService,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.loadDepartments();
    this.loadJobs();
  }

  initForm(): void {
    this.employeeForm = this.fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone_number: [''],
      hire_date: [new Date().toISOString().split('T')[0], Validators.required],
      job_id: ['', Validators.required],
      salary: ['', [Validators.required, Validators.min(0)]],
      commission_pct: [null],
      manager_id: [null],
      department_id: [null]
    });
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.employeeService.getAllEmployees().subscribe({
      next: (response: any) => {
        this.employees = response.data || [];
        this.filteredEmployees = [...this.employees];
        this.calculateStats();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar empleados:', error);
        this.isLoading = false;
        alert('Error al cargar los empleados');
      }
    });
  }

  loadDepartments(): void {
    // Simular carga de departamentos - reemplazar con servicio real
    this.departments = [
      { department_id: 10, department_name: 'Administración' },
      { department_id: 20, department_name: 'Marketing' },
      { department_id: 30, department_name: 'Compras' },
      { department_id: 40, department_name: 'Recursos Humanos' },
      { department_id: 50, department_name: 'Envíos' },
      { department_id: 60, department_name: 'IT' }
    ];
  }

  loadJobs(): void {
    // Simular carga de puestos - reemplazar con servicio real
    this.jobs = [
      { job_id: 'AD_PRES', job_title: 'Presidente' },
      { job_id: 'AD_VP', job_title: 'Vice Presidente Administración' },
      { job_id: 'IT_PROG', job_title: 'Programador' },
      { job_id: 'SA_REP', job_title: 'Representante de Ventas' },
      { job_id: 'ST_CLERK', job_title: 'Empleado de Almacén' }
    ];
  }

  calculateStats(): void {
    this.totalEmployees = this.employees.length;
    this.activeEmployees = this.employees.length;
    
    const uniqueDepts = new Set(this.employees.map(e => e.department_id).filter(d => d));
    this.totalDepartments = uniqueDepts.size;
    
    const totalSalary = this.employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);
    this.averageSalary = this.totalEmployees > 0 ? totalSalary / this.totalEmployees : 0;
  }

  filterEmployees(): void {
    this.filteredEmployees = this.employees.filter(employee => {
      const matchesSearch = !this.searchTerm || 
        employee.first_name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        employee.last_name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (employee.job_title && employee.job_title.toLowerCase().includes(this.searchTerm.toLowerCase()));

      const matchesDepartment = !this.filterDepartment || 
        employee.department_id?.toString() === this.filterDepartment;

      const matchesJob = !this.filterJob || 
        employee.job_id === this.filterJob;

      return matchesSearch && matchesDepartment && matchesJob;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.filterDepartment = '';
    this.filterJob = '';
    this.filteredEmployees = [...this.employees];
  }

  openModal(mode: 'create' | 'edit', employee?: Employee): void {
    this.modalMode = mode;
    this.showModal = true;
    
    if (mode === 'edit' && employee) {
      this.selectedEmployee = employee;
      this.employeeForm.patchValue({
        ...employee,
        hire_date: new Date(employee.hire_date).toISOString().split('T')[0]
      });
    } else {
      this.employeeForm.reset({
        hire_date: new Date().toISOString().split('T')[0]
      });
      this.selectedEmployee = null;
    }
  }

  closeModal(): void {
    this.showModal = false;
    this.employeeForm.reset();
    this.selectedEmployee = null;
  }

  saveEmployee(): void {
    if (this.employeeForm.invalid) {
      Object.keys(this.employeeForm.controls).forEach(key => {
        this.employeeForm.get(key)?.markAsTouched();
      });
      return;
    }

    const employeeData = this.employeeForm.value;

    if (this.modalMode === 'create') {
      this.employeeService.createEmployee(employeeData).subscribe({
        next: (response: any) => {
          alert('Empleado creado exitosamente');
          this.loadEmployees();
          this.closeModal();
        },
        error: (error) => {
          console.error('Error al crear empleado:', error);
          alert('Error al crear el empleado');
        }
      });
    } else {
      const employeeId = this.selectedEmployee?.employee_id;
      if (employeeId) {
        this.employeeService.updateEmployee(employeeId, employeeData).subscribe({
          next: (response: any) => {
            alert('Empleado actualizado exitosamente');
            this.loadEmployees();
            this.closeModal();
          },
          error: (error) => {
            console.error('Error al actualizar empleado:', error);
            alert('Error al actualizar el empleado');
          }
        });
      }
    }
  }

  viewEmployee(employee: Employee): void {
    alert(`Ver detalles de ${employee.first_name} ${employee.last_name}`);
    // Aquí podrías abrir un modal de detalles o navegar a otra vista
  }

  deleteEmployee(employee: Employee): void {
    if (confirm(`¿Estás seguro de eliminar a ${employee.first_name} ${employee.last_name}?`)) {
      this.employeeService.deleteEmployee(employee.employee_id).subscribe({
        next: (response: any) => {
          alert('Empleado eliminado exitosamente');
          this.loadEmployees();
        },
        error: (error) => {
          console.error('Error al eliminar empleado:', error);
          alert('Error al eliminar el empleado');
        }
      });
    }
  }

  getAvatarUrl(employee: Employee): string {
    const name = `${employee.first_name}+${employee.last_name}`;
    return `https://ui-avatars.com/api/?name=${name}&background=4F46E5&color=fff&size=40`;
  }
}