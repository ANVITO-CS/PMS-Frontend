import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EmployeeCreate, EmployeeListItem, EmployeeUpdate } from '../models/employee.model';
import { PagedResult, PaginationParams } from '../models/paged-result.model';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly baseUrl = `${environment.apiBaseUrl}/employees`;

  constructor(private http: HttpClient) {}

  getPaged(params: PaginationParams, activeOnly?: boolean): Observable<PagedResult<EmployeeListItem>> {
    let httpParams = new HttpParams()
      .set('pageNumber', params.pageNumber)
      .set('pageSize', params.pageSize);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDescending) httpParams = httpParams.set('sortDescending', params.sortDescending);
    if (activeOnly !== undefined) httpParams = httpParams.set('activeOnly', activeOnly);

    return this.http.get<PagedResult<EmployeeListItem>>(this.baseUrl, { params: httpParams });
  }

  // Used by the project employee-assignment typeahead. Cancellation of stale requests
  // is handled by the caller via RxJS switchMap (see project-detail.component.ts).
  search(term: string, max = 20): Observable<EmployeeListItem[]> {
    const params = new HttpParams().set('term', term).set('max', max);
    return this.http.get<EmployeeListItem[]>(`${this.baseUrl}/search`, { params });
  }

  getById(id: number): Observable<EmployeeListItem> {
    return this.http.get<EmployeeListItem>(`${this.baseUrl}/${id}`);
  }

  create(dto: EmployeeCreate): Observable<EmployeeListItem> {
    return this.http.post<EmployeeListItem>(this.baseUrl, dto);
  }

  update(id: number, dto: EmployeeUpdate): Observable<EmployeeListItem> {
    return this.http.put<EmployeeListItem>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
