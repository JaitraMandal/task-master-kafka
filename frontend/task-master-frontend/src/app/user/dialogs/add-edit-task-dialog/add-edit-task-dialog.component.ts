import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogActions } from '@angular/material/dialog';

@Component({
  selector: 'app-add-edit-task-dialog',
  standalone: true,
  imports: [MatDialogTitle, MatDialogActions],
  templateUrl: './add-edit-task-dialog.component.html',
  styleUrl: './add-edit-task-dialog.component.css'
})
export class AddEditTaskDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<AddEditTaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ){
    
  }

  public onCancel(): void {
    this.dialogRef.close();
  }

  public onConfirm(): void {
    this.dialogRef.close(true);
  }
}