import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs';
import { ProjectService } from '../../../core/services/project.service';
import { ProjectTaskService } from '../../../core/services/project-task.service';
import { EmployeeService } from '../../../core/services/employee.service';
import {
  ProjectDetail, ProjectStatus, PROJECT_STATUS_LABELS, PROJECT_STATUS_CSS_CLASS,
  ProjectTask, ProjectTaskStatus, TASK_STATUS_LABELS, ProjectTaskCreate
} from '../../../core/models/project.model';
import { EmployeeListItem } from '../../../core/models/employee.model';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ProjectFormComponent } from '../project-form/project-form.component';

type Tab = 'overview' | 'employees' | 'tasks';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ModalComponent, ProjectFormComponent],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss'
})
export class ProjectDetailComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);

  readonly project = signal<ProjectDetail | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly activeTab = signal<Tab>('overview');

  readonly statusLabels = PROJECT_STATUS_LABELS;
  readonly statusCssClass = PROJECT_STATUS_CSS_CLASS;
  readonly taskStatusLabels = TASK_STATUS_LABELS;
  readonly ProjectStatus = ProjectStatus;
  readonly ProjectTaskStatus = ProjectTaskStatus;

  // --- Edit project ---
  readonly showEditModal = signal(false);
  readonly saving = signal(false);
  readonly saveError = signal<string | null>(null);

  // --- Employee assignment / typeahead ---
  readonly showAssignModal = signal(false);
  readonly employeeResults = signal<EmployeeListItem[]>([]);
  readonly searching = signal(false);
  readonly assignError = signal<string | null>(null);
  readonly assigning = signal(false);
  selectedEmployee: EmployeeListItem | null = null;
  allocationPercent = 10;
  private readonly employeeSearch$ = new Subject<string>();

  // --- Tasks ---
  readonly showTaskModal = signal(false);
  readonly editingTask = signal<ProjectTask | null>(null);
  readonly taskSaving = signal(false);
  readonly taskError = signal<string | null>(null);
  taskForm = this.fb.group({
    taskName: ['', [Validators.required, Validators.maxLength(200)]],
    employeeId: [0, [Validators.required, Validators.min(1)]],
    estimatedHours: [1, [Validators.required, Validators.min(0.1)]],
    actualHours: [null as number | null],
    status: [ProjectTaskStatus.ToDo, [Validators.required]]
  });

  private readonly destroy$ = new Subject<void>();
  private projectId = 0;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private projectService: ProjectService,
    private taskService: ProjectTaskService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.projectId = Number(this.route.snapshot.paramMap.get('id'));
    this.load();

    // RxJS: debounce keystrokes, ignore repeats, cancel the previous in-flight search
    // via switchMap, and tear down on component destroy via takeUntil.
    this.employeeSearch$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => {
        this.searching.set(true);
        return this.employeeService.search(term, 15);
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: results => {
        this.employeeResults.set(results);
        this.searching.set(false);
      },
      error: () => this.searching.set(false)
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.projectService.getById(this.projectId).subscribe({
      next: p => {
        this.project.set(p);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not load this project.');
        this.loading.set(false);
      }
    });
  }

  get isCompleted(): boolean {
    return this.project()?.status === ProjectStatus.Completed;
  }

  // --- Edit project ---
  saveProject(payload: { projectCode: string; name: string; startDate: string; endDate: string | null; status: ProjectStatus }): void {
    const current = this.project();
    if (!current) return;

    this.saving.set(true);
    this.saveError.set(null);

    this.projectService.update(current.id, { ...payload, rowVersion: current.rowVersion }).subscribe({
      next: updated => {
        this.saving.set(false);
        this.showEditModal.set(false);
        this.project.set(updated);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        if (err.status === 409) {
          this.saveError.set('This project was changed by someone else. Reloading the latest version - please re-apply your changes.');
          this.load();
        } else {
          this.saveError.set(err.error?.detail ?? 'Could not save changes.');
        }
      }
    });
  }

  deleteProject(): void {
    if (!confirm('Delete this project? This cannot be undone.')) return;
    this.projectService.delete(this.projectId).subscribe({
      next: () => this.router.navigate(['/projects']),
      error: (err: HttpErrorResponse) => alert(err.error?.detail ?? 'Could not delete project.')
    });
  }

  // --- Employee assignment ---
  openAssignModal(): void {
    this.selectedEmployee = null;
    this.allocationPercent = 10;
    this.employeeResults.set([]);
    this.assignError.set(null);
    this.showAssignModal.set(true);
  }

  onEmployeeSearchInput(term: string): void {
    this.selectedEmployee = null;
    this.employeeSearch$.next(term);
  }

  pickEmployee(emp: EmployeeListItem): void {
    this.selectedEmployee = emp;
    this.employeeResults.set([]);
  }

  confirmAssign(): void {
    if (!this.selectedEmployee) {
      this.assignError.set('Select an employee from the search results first.');
      return;
    }
    if (this.allocationPercent < 1 || this.allocationPercent > 100) {
      this.assignError.set('Allocation must be between 1 and 100.');
      return;
    }

    this.assigning.set(true);
    this.assignError.set(null);

    this.projectService.assignEmployee(this.projectId, {
      employeeId: this.selectedEmployee.id,
      allocationPercent: this.allocationPercent
    }).subscribe({
      next: updated => {
        this.assigning.set(false);
        this.showAssignModal.set(false);
        this.project.set(updated);
      },
      error: (err: HttpErrorResponse) => {
        this.assigning.set(false);
        this.assignError.set(err.error?.detail ?? 'Could not assign employee.');
      }
    });
  }

  removeEmployee(projectEmployeeId: number): void {
    if (!confirm('Remove this employee from the project?')) return;
    this.projectService.removeEmployee(this.projectId, projectEmployeeId).subscribe({
      next: updated => this.project.set(updated),
      error: (err: HttpErrorResponse) => alert(err.error?.detail ?? 'Could not remove employee.')
    });
  }

  // --- Tasks ---
  openTaskModal(task: ProjectTask | null): void {
    this.editingTask.set(task);
    this.taskError.set(null);
    if (task) {
      this.taskForm.setValue({
        taskName: task.taskName,
        employeeId: task.employeeId,
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        status: task.status
      });
    } else {
      this.taskForm.reset({ taskName: '', employeeId: 0, estimatedHours: 1, actualHours: null, status: ProjectTaskStatus.ToDo });
    }
    this.showTaskModal.set(true);
  }

  saveTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const raw = this.taskForm.getRawValue();
    const payload: ProjectTaskCreate = {
      taskName: raw.taskName!,
      employeeId: raw.employeeId!,
      estimatedHours: raw.estimatedHours!,
      actualHours: raw.actualHours,
      status: raw.status!
    };

    this.taskSaving.set(true);
    this.taskError.set(null);

    const editing = this.editingTask();
    const request = editing
      ? this.taskService.update(this.projectId, editing.id, payload)
      : this.taskService.create(this.projectId, payload);

    request.subscribe({
      next: () => {
        this.taskSaving.set(false);
        this.showTaskModal.set(false);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.taskSaving.set(false);
        this.taskError.set(err.error?.detail ?? 'Could not save task.');
      }
    });
  }

  deleteTask(task: ProjectTask): void {
    if (!confirm(`Delete task "${task.taskName}"?`)) return;
    this.taskService.delete(this.projectId, task.id).subscribe({
      next: () => this.load(),
      error: (err: HttpErrorResponse) => alert(err.error?.detail ?? 'Could not delete task.')
    });
  }
}
