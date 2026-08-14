import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProjectTask, ProjectTaskCreate, ProjectTaskUpdate } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectTaskService {
  private baseUrl(projectId: number) {
    return `${environment.apiBaseUrl}/projects/${projectId}/tasks`;
  }

  constructor(private http: HttpClient) {}

  getForProject(projectId: number): Observable<ProjectTask[]> {
    return this.http.get<ProjectTask[]>(this.baseUrl(projectId));
  }

  create(projectId: number, dto: ProjectTaskCreate): Observable<ProjectTask> {
    return this.http.post<ProjectTask>(this.baseUrl(projectId), dto);
  }

  update(projectId: number, taskId: number, dto: ProjectTaskUpdate): Observable<ProjectTask> {
    return this.http.put<ProjectTask>(`${this.baseUrl(projectId)}/${taskId}`, dto);
  }

  delete(projectId: number, taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl(projectId)}/${taskId}`);
  }
}
