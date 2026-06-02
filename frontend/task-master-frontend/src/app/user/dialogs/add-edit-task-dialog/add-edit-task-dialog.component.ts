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
import { TaskDTO } from '../../models/TaskDTO';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { UserDTO } from '../../models/UserDTO';
import { ProjectDTO } from '../../models/ProjectDTO';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-add-edit-task-dialog',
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
    MatButtonModule,
  ],
  templateUrl: './add-edit-task-dialog.component.html',
  styleUrl: './add-edit-task-dialog.component.css',
})
export class AddEditTaskDialogComponent {
  public newTask: TaskDTO = new TaskDTO();

  public allUsers: UserDTO[] = [];

  public allProjects: ProjectDTO[] = [];

  public selectedUserId: number = -1;

  public selectedProjectId: number = -1;

  public operation: string = 'Add';

  public selectedDate: string = '';

  constructor(
    private dialogRef: MatDialogRef<AddEditTaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.newTask = new TaskDTO(this.data.taskToCloneOrAdd);
    this.allUsers = JSON.parse(JSON.stringify(this.data.allUsers));
    this.allProjects = JSON.parse(JSON.stringify(this.data.allProjects));
    this.operation = JSON.parse(JSON.stringify(this.data.operation));
    if (this.operation == 'Add') {
      this.selectedUserId = this.allUsers[0]._id;
      this.selectedProjectId = this.allProjects[0]._id;
    } else {
      this.selectedUserId = this.newTask.user._id;
      this.selectedProjectId = this.newTask.project._id;
    }
    if (this.newTask.deadline) {
      this.newTask.deadline = new Date(this.newTask.deadline);
    }

    console.log(this.newTask.deadline);
    console.log(this.newTask.deadline instanceof Date);
  }

  public canSave(): boolean {
    return this.newTask.name.length == 0;
  }

  public onCancel(): void {
    this.dialogRef.close();
  }

  public onConfirm(): void {
    this.newTask.user = new UserDTO(
      this.allUsers.find((user) => user._id == this.selectedUserId),
    );
    this.newTask.project = new ProjectDTO(
      this.allProjects.find((project) => project._id == this.selectedProjectId),
    );
    this.dialogRef.close(this.newTask);
  }
}
