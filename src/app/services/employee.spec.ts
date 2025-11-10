import { TestBed } from '@angular/core/testing';
import { EmployeesComponent } from '../components/employees/employees';


describe('Employee', () => {
  let service: EmployeesComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmployeesComponent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
