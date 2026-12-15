import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { PlatoForm } from './plato-form';

describe('PlatoForm', () => {
  let component: PlatoForm;
  let fixture: ComponentFixture<PlatoForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlatoForm],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PlatoForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
