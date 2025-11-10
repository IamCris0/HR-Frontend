// src/app/services/employee.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = `${environment.apiUrl}/employees`;

  constructor(private http: HttpClient) { }

  // Obtener todos los empleados
  getAllEmployees(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Obtener empleado por ID
  getEmployeeById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // Crear nuevo empleado
  createEmployee(employeeData: any): Observable<any> {
    return this.http.post(this.apiUrl, employeeData);
  }

  // Actualizar empleado
  updateEmployee(id: number, employeeData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, employeeData);
  }

  // Eliminar empleado
  deleteEmployee(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Obtener empleados por departamento
  getEmployeesByDepartment(departmentId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/department/${departmentId}`);
  }

  // Obtener salario anual
  getAnnualSalary(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/annual-salary`);
  }

  // Obtener auditoría de salarios
  getSalaryAudit(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/salary-audit`);
  }
}