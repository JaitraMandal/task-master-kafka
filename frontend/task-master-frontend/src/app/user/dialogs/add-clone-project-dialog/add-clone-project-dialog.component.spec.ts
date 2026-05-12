import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddCloneProjectDialogComponent } from './add-clone-project-dialog.component';

describe('AddCloneProjectDialogComponent', () => {
  let component: AddCloneProjectDialogComponent;
  let fixture: ComponentFixture<AddCloneProjectDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddCloneProjectDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddCloneProjectDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
