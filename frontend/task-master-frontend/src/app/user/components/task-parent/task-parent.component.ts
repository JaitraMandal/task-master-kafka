import { Component, OnInit } from '@angular/core';
import { AddEditTaskDialogComponent } from '../../dialogs/add-edit-task-dialog/add-edit-task-dialog.component';
import { MatDialog, MatDialogActions } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { TaskService } from '../../services/task.service';
import { TaskDTO } from '../../models/TaskDTO';
import { MatCardModule } from '@angular/material/card';
import { NgFor, NgIf, NgClass } from "../../../../../node_modules/@angular/common";
import { FormsModule } from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';

@Component({
  selector: 'app-task-parent',
  standalone: true,
  imports: [MatButtonModule, MatCardModule, NgFor, FormsModule, MatInputModule, MatFormFieldModule, NgIf, NgClass],
  providers: [TaskService],
  templateUrl: './task-parent.component.html',
  styleUrl: './task-parent.component.css',
})
export class TaskParentComponent implements OnInit{
  public allTasks: TaskDTO[] = [];
  public selectedTask: TaskDTO = new TaskDTO();

  public allowUpdate: boolean= false;

  constructor(
    private dialog: MatDialog,
    private taskService: TaskService,
  ) {}

  ngOnInit(): void {
    this.fetchAllTasks();
  }

  private fetchAllTasks(): void {
    this.allTasks = [];
    this.taskService.getAllTasks().subscribe((res: TaskDTO[]) => {
      res.forEach(element => {
        this.allTasks.push(new TaskDTO(element));
      });
      this.selectedTask = this.allTasks[0];
    });
  } 

  //refresh the task data object
  public onClickReloadButton(): void {
    this.fetchAllTasks();
  }

  public onClickEditButton(): void {
    this.allowUpdate = true;
  }

  public onClickSaveButton(): void {
    this.allowUpdate = false;
  }

  public onClickRevertButton(): void {
    this.allowUpdate = false;
  }

  public onClickDeleteButton(): void {
    this.taskService.deleteTaskByTaskId(this.selectedTask.id).subscribe((res: boolean) => {
      if(res){
        this.fetchAllTasks();
      }
    });
  }

  //handle click events on the card
  public onClickTaskCard(e: any): void{
    this.selectedTask = e;
  }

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
