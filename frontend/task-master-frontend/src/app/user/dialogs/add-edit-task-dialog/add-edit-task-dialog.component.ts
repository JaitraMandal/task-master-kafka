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
  ],
  templateUrl: './add-edit-task-dialog.component.html',
  styleUrl: './add-edit-task-dialog.component.css',
})
export class AddEditTaskDialogComponent {
  public newTask: TaskDTO = new TaskDTO();

  public allUsers: UserDTO[] = [];

  public selectedUserId: number = -1;

  constructor(
    private dialogRef: MatDialogRef<AddEditTaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.newTask = new TaskDTO(this.data.taskToCloneOrAdd);
    this.allUsers = JSON.parse(JSON.stringify(this.data.allUsers));
    this.selectedUserId = this.allUsers[0]._id;
  }

  public canSave(): boolean {
    return this.newTask.name.length == 0;
  }

  public onCancel(): void {
    this.dialogRef.close();
  }

  public onConfirm(): void {    
    this.newTask.user = new UserDTO(this.allUsers.find((user) => user._id == this.selectedUserId));
    this.dialogRef.close(this.newTask);
  }
}
