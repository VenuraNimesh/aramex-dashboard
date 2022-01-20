import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateRidersComponent } from './update-riders.component';

describe('UpdateRidersComponent', () => {
  let component: UpdateRidersComponent;
  let fixture: ComponentFixture<UpdateRidersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UpdateRidersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateRidersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
