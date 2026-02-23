import { Component } from '@angular/core';
import { AddEditTaskDialogComponent } from '../../dialogs/add-edit-task-dialog/add-edit-task-dialog.component';
import { MatDialog, MatDialogActions } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-task-parent',
  standalone: true,
  imports: [MatButtonModule],
  templateUrl: './task-parent.component.html',
  styleUrl: './task-parent.component.css',
})
export class TaskParentComponent {
  constructor(private dialog: MatDialog) {}

  //open the create task dialog and get necessary details from the user
  public openCreateTaskDialog(): void {
    const dialogRef = this.dialog.open(AddEditTaskDialogComponent, {
      width: 'auto',
      disableClose: true,
      data: {
        title: 'Enter Details About Your New Task.',
        subtitle: 'Make Sure To Enter All The Details Correctly.',
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      console.log(result);
    });
  }
}
