import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardRiderComponent } from './dashboard-rider.component';

describe('DashboardRiderComponent', () => {
  let component: DashboardRiderComponent;
  let fixture: ComponentFixture<DashboardRiderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DashboardRiderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardRiderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
