import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectParentComponent } from './project-parent.component';

describe('ProjectParentComponent', () => {
  let component: ProjectParentComponent;
  let fixture: ComponentFixture<ProjectParentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectParentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectParentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
