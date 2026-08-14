import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/user.model';

const TOKEN_KEY = 'pms_token';
const USERNAME_KEY = 'pms_username';
const ROLE_KEY = 'pms_role';
const EXPIRY_KEY = 'pms_expiry';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  // Signal-based auth state so the shell/nav can react without manual subscriptions.
  private readonly usernameSignal = signal<string | null>(localStorage.getItem(USERNAME_KEY));
  private readonly roleSignal = signal<string | null>(localStorage.getItem(ROLE_KEY));

  readonly username = computed(() => this.usernameSignal());
  readonly role = computed(() => this.roleSignal());
  readonly isAuthenticated = computed(() => !!this.getToken());

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, request).pipe(
      tap(response => {
        localStorage.setItem(TOKEN_KEY, response.token);
        localStorage.setItem(USERNAME_KEY, response.username);
        localStorage.setItem(ROLE_KEY, response.role);
        localStorage.setItem(EXPIRY_KEY, response.expiresAtUtc);
        this.usernameSignal.set(response.username);
        this.roleSignal.set(response.role);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(EXPIRY_KEY);
    this.usernameSignal.set(null);
    this.roleSignal.set(null);
  }

  getToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY);
    const expiry = localStorage.getItem(EXPIRY_KEY);
    if (!token || !expiry) return null;
    if (new Date(expiry).getTime() <= Date.now()) {
      this.logout();
      return null;
    }
    return token;
  }
}
