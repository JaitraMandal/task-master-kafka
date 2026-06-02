import { NgFor, NgIf, NgClass } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogActions,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { UserDTO } from '../../models/UserDTO';
import { ProjectDTO } from '../../models/ProjectDTO';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-add-clone-project-dialog',
  standalone: true,
  imports: [
    MatDialogTitle,
    MatDialogActions,
    MatCardModule,
    NgFor,
    FormsModule,
    MatInputModule,
    MatFormFieldModule,
    NgIf,
    NgClass,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatButtonModule
  ],   
  templateUrl: './add-clone-project-dialog.component.html',
  styleUrl: './add-clone-project-dialog.component.css'
})
export class AddCloneProjectDialogComponent {
  public newProject: ProjectDTO = new ProjectDTO();

  public allUsers: UserDTO[] = [];

  public selectedUserId: number = -1;

  constructor(
    private dialogRef: MatDialogRef<AddCloneProjectDialogComponent >,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.newProject = new ProjectDTO(this.data.projectToCloneOrAdd);
    this.allUsers = JSON.parse(JSON.stringify(this.data.allUsers));
    this.selectedUserId = this.allUsers[0]._id;
  }

  public canSave(): boolean {
    return this.newProject.projectName.length == 0;
  }

  public onCancel(): void {
    this.dialogRef.close();
  }

  public onConfirm(): void {    
   
    this.dialogRef.close(this.newProject);
  }
}
