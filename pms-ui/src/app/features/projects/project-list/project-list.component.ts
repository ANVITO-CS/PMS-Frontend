import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ProjectService } from '../../../core/services/project.service';
import {
  ProjectListItem, ProjectStatus, PROJECT_STATUS_LABELS, PROJECT_STATUS_CSS_CLASS, ProjectCreate
} from '../../../core/models/project.model';
import { PagedResult } from '../../../core/models/paged-result.model';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ProjectFormComponent } from '../project-form/project-form.component';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent, ProjectFormComponent],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.scss'
})
export class ProjectListComponent implements OnInit {
  readonly result = signal<PagedResult<ProjectListItem> | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly showCreateModal = signal(false);
  readonly saving = signal(false);
  readonly createError = signal<string | null>(null);

  readonly statusLabels = PROJECT_STATUS_LABELS;
  readonly statusCssClass = PROJECT_STATUS_CSS_CLASS;

  searchTerm = '';
  pageNumber = 1;
  pageSize = 10;
  sortBy = 'name';
  sortDescending = false;

  private readonly searchInput$ = new Subject<string>();

  constructor(private projectService: ProjectService, private router: Router) {
    // Debounce free-text search so we don't hammer the API on every keystroke.
    this.searchInput$.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe(term => {
      this.searchTerm = term;
      this.pageNumber = 1;
      this.load();
    });
  }

  ngOnInit(): void {
    this.load();
  }

  onSearchChange(term: string): void {
    this.searchInput$.next(term);
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.projectService.getPaged({
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      search: this.searchTerm || undefined,
      sortBy: this.sortBy,
      sortDescending: this.sortDescending
    }).subscribe({
      next: res => {
        this.result.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not load projects.');
        this.loading.set(false);
      }
    });
  }

  sort(column: string): void {
    if (this.sortBy === column) {
      this.sortDescending = !this.sortDescending;
    } else {
      this.sortBy = column;
      this.sortDescending = false;
    }
    this.load();
  }

  goToPage(page: number): void {
    const r = this.result();
    if (!r || page < 1 || page > r.totalPages) return;
    this.pageNumber = page;
    this.load();
  }

  openProject(id: number): void {
    this.router.navigate(['/projects', id]);
  }

  createProject(payload: ProjectCreate): void {
    this.saving.set(true);
    this.createError.set(null);

    this.projectService.create(payload).subscribe({
      next: created => {
        this.saving.set(false);
        this.showCreateModal.set(false);
        this.router.navigate(['/projects', created.id]);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.createError.set(err.error?.detail ?? 'Could not create project.');
      }
    });
  }
}
