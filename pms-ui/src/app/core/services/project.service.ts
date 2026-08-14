import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AssignEmployeeRequest, ProjectCreate, ProjectDetail, ProjectListItem, ProjectUpdate
} from '../models/project.model';
import { PagedResult, PaginationParams } from '../models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly baseUrl = `${environment.apiBaseUrl}/projects`;

  constructor(private http: HttpClient) {}

  getPaged(params: PaginationParams): Observable<PagedResult<ProjectListItem>> {
    let httpParams = new HttpParams()
      .set('pageNumber', params.pageNumber)
      .set('pageSize', params.pageSize);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDescending) httpParams = httpParams.set('sortDescending', params.sortDescending);

    return this.http.get<PagedResult<ProjectListItem>>(this.baseUrl, { params: httpParams });
  }

  getById(id: number): Observable<ProjectDetail> {
    return this.http.get<ProjectDetail>(`${this.baseUrl}/${id}`);
  }

  create(dto: ProjectCreate): Observable<ProjectDetail> {
    return this.http.post<ProjectDetail>(this.baseUrl, dto);
  }

  // Sends the RowVersion the client last read. A 409 response means someone else
  // changed the project first - the caller should reload and let the user retry.
  update(id: number, dto: ProjectUpdate): Observable<ProjectDetail> {
    return this.http.put<ProjectDetail>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  assignEmployee(projectId: number, dto: AssignEmployeeRequest): Observable<ProjectDetail> {
    return this.http.post<ProjectDetail>(`${this.baseUrl}/${projectId}/employees`, dto);
  }

  removeEmployee(projectId: number, projectEmployeeId: number): Observable<ProjectDetail> {
    return this.http.delete<ProjectDetail>(`${this.baseUrl}/${projectId}/employees/${projectEmployeeId}`);
  }
}
