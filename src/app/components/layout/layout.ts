// src/app/components/layout/layout.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-layout',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './layout.html',
  styleUrls: ['./layout.css']
})
export class LayoutComponent implements OnInit {
  // Propiedades del layout original
  isSidebarCollapsed = false;
  pageTitle = 'Dashboard';
  
  // Propiedades para gestión de empleados
  totalEmployees: number = 0;
  activeEmployees: number = 0;
  totalDepartments: number = 0;
  averageSalary: number = 0;
  searchTerm: string = '';
  filterDepartment: string = '';
  filterJob: string = '';
  filteredEmployees: any[] = [];
  employees: any[] = [];
  departments: any[] = [];
  jobs: any[] = [];
  showModal: boolean = false;
  modalMode: 'create' | 'edit' = 'create';
  employeeForm!: FormGroup;
  isLoading: boolean = false;
  selectedEmployee: any = null;
  
  // URL de tu API - ajusta según tu configuración
  private apiUrl = 'http://localhost:3000/api'; // Cambia esto a tu URL
  
  private routeTitles: { [key: string]: string } = {
    '/dashboard': 'Dashboard',
    '/employees': 'Gestión de Empleados',
    '/departments': 'Gestión de Departamentos',
    '/jobs': 'Gestión de Puestos',
    '/reports': 'Reportes'
  };

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    // Setup router events
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const route = event.urlAfterRedirects.split('?')[0];
      this.pageTitle = this.routeTitles[route] || 'HR System';
    });

    // Establecer título inicial
    const currentRoute = this.router.url.split('?')[0];
    this.pageTitle = this.routeTitles[currentRoute] || 'HR System';

    // Cargar datos desde el backend
    this.loadEmployees();
    this.loadDepartments();
    this.loadJobs();
  }

  private initializeForm(): void {
    this.employeeForm = this.fb.group({
      employee_id: [null],
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone_number: [''],
      job_id: ['', Validators.required],
      department_id: [''],
      salary: ['', [Validators.required, Validators.min(0)]],
      hire_date: ['', Validators.required],
      manager_id: [''],
      commission_pct: [0, [Validators.min(0), Validators.max(0.99)]]
    });
  }

  // Métodos de carga de datos desde backend
  loadEmployees(): void {
    this.isLoading = true;
    this.http.get<any[]>(`${this.apiUrl}/employees`).subscribe({
      next: (data) => {
        this.employees = data;
        this.filteredEmployees = [...this.employees];
        this.calculateStats();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando empleados:', error);
        this.isLoading = false;
      }
    });
  }

  loadDepartments(): void {
    this.http.get<any[]>(`${this.apiUrl}/departments`).subscribe({
      next: (data) => {
        this.departments = data;
      },
      error: (error) => {
        console.error('Error cargando departamentos:', error);
      }
    });
  }

  loadJobs(): void {
    this.http.get<any[]>(`${this.apiUrl}/jobs`).subscribe({
      next: (data) => {
        this.jobs = data;
      },
      error: (error) => {
        console.error('Error cargando puestos:', error);
      }
    });
  }

  calculateStats(): void {
    this.totalEmployees = this.employees.length;
    this.activeEmployees = this.employees.length;
    this.totalDepartments = new Set(
      this.employees
        .filter(e => e.department_id)
        .map(e => e.department_id)
    ).size;
    
    if (this.employees.length > 0) {
      const totalSalary = this.employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);
      this.averageSalary = totalSalary / this.employees.length;
    } else {
      this.averageSalary = 0;
    }
  }

  // Métodos de filtrado
  filterEmployees(): void {
    this.filteredEmployees = this.employees.filter(emp => {
      const matchesSearch = !this.searchTerm || 
        emp.first_name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        emp.last_name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        emp.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        emp.job_title?.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesDept = !this.filterDepartment || 
        emp.department_id === parseInt(this.filterDepartment);
      
      const matchesJob = !this.filterJob || 
        emp.job_id === parseInt(this.filterJob);
      
      return matchesSearch && matchesDept && matchesJob;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.filterDepartment = '';
    this.filterJob = '';
    this.filteredEmployees = [...this.employees];
  }

  // Métodos de modal
  openModal(mode: 'create' | 'edit', employee?: any): void {
    this.modalMode = mode;
    this.showModal = true;
    
    if (mode === 'edit' && employee) {
      this.selectedEmployee = employee;
      this.employeeForm.patchValue({
        employee_id: employee.employee_id,
        first_name: employee.first_name,
        last_name: employee.last_name,
        email: employee.email,
        phone_number: employee.phone_number,
        job_id: employee.job_id,
        department_id: employee.department_id,
        salary: employee.salary,
        hire_date: employee.hire_date,
        manager_id: employee.manager_id,
        commission_pct: employee.commission_pct || 0
      });
    } else {
      this.selectedEmployee = null;
      this.employeeForm.reset({
        commission_pct: 0
      });
    }
  }

  closeModal(): void {
    this.showModal = false;
    this.employeeForm.reset();
    this.selectedEmployee = null;
  }

  saveEmployee(): void {
    if (this.employeeForm.valid) {
      const formData = this.employeeForm.value;
      
      if (this.modalMode === 'create') {
        // Crear nuevo empleado
        this.http.post(`${this.apiUrl}/employees`, formData).subscribe({
          next: (response) => {
            console.log('Empleado creado exitosamente:', response);
            this.loadEmployees(); // Recargar lista
            this.closeModal();
          },
          error: (error) => {
            console.error('Error creando empleado:', error);
            alert('Error al crear el empleado');
          }
        });
      } else {
        // Actualizar empleado existente
        const employeeId = formData.employee_id;
        this.http.put(`${this.apiUrl}/employees/${employeeId}`, formData).subscribe({
          next: (response) => {
            console.log('Empleado actualizado exitosamente:', response);
            this.loadEmployees(); // Recargar lista
            this.closeModal();
          },
          error: (error) => {
            console.error('Error actualizando empleado:', error);
            alert('Error al actualizar el empleado');
          }
        });
      }
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.employeeForm.controls).forEach(key => {
        this.employeeForm.get(key)?.markAsTouched();
      });
    }
  }

  // Métodos de acciones
  viewEmployee(employee: any): void {
    console.log('Ver detalles del empleado:', employee);
    // Aquí puedes implementar una vista detallada o navegación
    // this.router.navigate(['/employees', employee.employee_id]);
  }

  deleteEmployee(employee: any): void {
    const confirmDelete = confirm(
      `¿Estás seguro de eliminar a ${employee.first_name} ${employee.last_name}?`
    );
    
    if (confirmDelete) {
      this.http.delete(`${this.apiUrl}/employees/${employee.employee_id}`).subscribe({
        next: () => {
          console.log('Empleado eliminado exitosamente');
          this.loadEmployees(); // Recargar lista
        },
        error: (error) => {
          console.error('Error eliminando empleado:', error);
          alert('Error al eliminar el empleado');
        }
      });
    }
  }

  getAvatarUrl(employee: any): string {
    // Genera avatar usando UI Avatars
    return `https://ui-avatars.com/api/?name=${employee.first_name}+${employee.last_name}&background=random&color=fff`;
  }

  // Métodos del layout original
  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  logout(): void {
    console.log('Cerrando sesión...');
    // Implementa tu lógica de logout aquí
    // this.authService.logout();
    // this.router.navigate(['/login']);
  }
}