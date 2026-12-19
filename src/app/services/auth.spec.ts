import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { Auth } from './auth';

describe('Auth', () => {
  let auth: Auth;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(Auth);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('registers a customer and stores the returned session', () => {
    auth.registrar('Ana Cliente', 'ana@example.com', 'password123').subscribe();

    const request = http.expectOne(`${environment.apiUrl}/auth/registro-cliente`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      nombre: 'Ana Cliente',
      correo: 'ana@example.com',
      password: 'password123',
    });

    request.flush({
      token: 'customer-token',
      expira: '2030-01-01T00:00:00Z',
      usuario: {
        id: 8,
        nombre: 'Ana Cliente',
        correo: 'ana@example.com',
        rol: 'Cliente',
      },
    });

    expect(auth.usuario()?.rol).toBe('Cliente');
    expect(localStorage.getItem('token')).toBe('customer-token');
  });
});
