import { Component, EventEmitter, inject, Input, OnChanges, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectDetail, ProjectStatus, PROJECT_STATUS_LABELS } from '../../../core/models/project.model';

// Reusable Create/Edit form for a Project. Emits `save` with a plain payload the
// parent (list or detail page) turns into a ProjectCreate/ProjectUpdate API call,
// since only the parent knows whether it's creating or editing (and has the RowVersion).
@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './project-form.component.html',
  styleUrl: './project-form.component.scss'
})
export class ProjectFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() project: ProjectDetail | null = null; // null => create mode
  @Input() saving = false;
  @Input() serverError: string | null = null;
  @Output() save = new EventEmitter<{
    projectCode: string; name: string; startDate: string; endDate: string | null; status: ProjectStatus;
  }>();
  @Output() cancel = new EventEmitter<void>();

  readonly statusOptions = Object.values(ProjectStatus);
  readonly statusLabels = PROJECT_STATUS_LABELS;

  form = this.fb.group({
    projectCode: ['', [Validators.required, Validators.maxLength(50)]],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    startDate: ['', [Validators.required]],
    endDate: [''],
    status: [ProjectStatus.NotStarted, [Validators.required]]
  });

  ngOnChanges(): void {
    if (this.project) {
      this.form.patchValue({
        projectCode: this.project.projectCode,
        name: this.project.name,
        startDate: this.project.startDate.substring(0, 10),
        endDate: this.project.endDate ? this.project.endDate.substring(0, 10) : '',
        status: this.project.status
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.save.emit({
      projectCode: raw.projectCode!,
      name: raw.name!,
      startDate: raw.startDate!,
      endDate: raw.endDate ? raw.endDate : null,
      status: raw.status!
    });
  }
}
