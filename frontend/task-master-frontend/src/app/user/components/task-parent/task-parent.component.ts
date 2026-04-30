import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AddEditTaskDialogComponent } from '../../dialogs/add-edit-task-dialog/add-edit-task-dialog.component';
import { MatDialog, MatDialogActions } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { TaskService } from '../../services/task.service';
import { TaskDTO } from '../../models/TaskDTO';
import { MatCardModule } from '@angular/material/card';
import {
  NgFor,
  NgIf,
  NgClass,
} from '../../../../../node_modules/@angular/common';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { UserDTO } from '../../models/UserDTO';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';
import { WebsocketService } from '../../services/websocket.service';
 
@Component({
  selector: 'app-task-parent',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    NgFor,
    FormsModule,
    MatInputModule,
    MatFormFieldModule,
    NgIf,
    NgClass,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  providers: [TaskService],
  templateUrl: './task-parent.component.html',
  styleUrl: './task-parent.component.css',
})
export class TaskParentComponent implements OnInit, OnDestroy {
  public allTasks: TaskDTO[] = [];
  public allTasksFromWebservice: TaskDTO[] = [];

  public allUsers: UserDTO[] = [];
  public selectedTask: TaskDTO = new TaskDTO();

  public allowUpdate: boolean = false;

  private selectedTaskOld: TaskDTO = new TaskDTO();
  private subscription: Subscription = new Subscription();

  @ViewChild('inputForm') inputForm!: NgForm;

  constructor(
    private dialog: MatDialog,
    private taskService: TaskService,
    private authService: AuthService,
    private webSocketService: WebsocketService,
  ) {}

  ngOnInit(): void {
    this.startWebService();
    this.fetchAllTasks();
    this.fetchAllUsers();
  }

  public ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private startWebService(): void {
    this.subscription = this.webSocketService.getMessages().subscribe((res) => {
      this.allTasksFromWebservice = [];
      this.allTasksFromWebservice.push(res);
      this.updateMainTaskList();
    });
  }

  private updateMainTaskList(): void {
    const idx = this.allTasks.findIndex(
      (task) => task._id === this.allTasksFromWebservice[0]._id,
    );
    this.allTasks[idx] = new TaskDTO(this.allTasksFromWebservice[0]);
  }

  private fetchAllTasks(): void {
    this.allTasks = [];
    this.taskService.getAllTasks().subscribe((res: TaskDTO[]) => {
      res.forEach((element) => {
        this.allTasks.push(new TaskDTO(element));
      });
      this.selectedTask = this.allTasks[0];
    });
  }

  private fetchAllUsers(): void {
    this.allUsers = [];
    this.authService.getAllUsers().subscribe((res: UserDTO[]) => {
      res.forEach((element) => {
        this.allUsers.push(new UserDTO(element));
      });
    });
  }

  //refresh the task data object
  public onClickReloadButton(): void {
    this.fetchAllTasks();
  }

  public onClickEditButton(): void {
    this.allowUpdate = true;
    this.selectedTaskOld = JSON.parse(JSON.stringify(this.selectedTask));
  }

  public onClickSaveButton(): void {
    this.allowUpdate = false;
    this.taskService.modifyTask(this.selectedTask).subscribe((res: TaskDTO) => {
      if (res != undefined && res != null) {
        const idx = this.allTasks.findIndex(
          (task) => task._id === this.selectedTask._id,
        );
        this.allTasks[idx] = new TaskDTO(res);
      }
    });
  }

  public onClickRevertButton(): void {
    this.allowUpdate = false;
    this.selectedTask = JSON.parse(JSON.stringify(this.selectedTaskOld));
    const idx = this.allTasks.findIndex(
      (task) => task._id === this.selectedTask._id,
    );
    this.allTasks[idx] = new TaskDTO(this.selectedTask);
  }

  public onClickDeleteButton(): void {
    this.taskService
      .deleteTaskByTaskId(this.selectedTask._id)
      .subscribe((res: boolean) => {
        if (res) {
          this.fetchAllTasks();
        }
      });
  }

  //handle click events on the card
  public onClickTaskCard(e: any): void {
    if (!this.allowUpdate) this.selectedTask = e;
  }

  //open the create task dialog and get necessary details from the user
  public openCreateTaskDialog(operation: string): void {
    const dialogRef = this.dialog.open(AddEditTaskDialogComponent, {
      width: 'auto',
      disableClose: true,
      data: {
        title: 'Enter Details About Your New Task.',
        subtitle: 'Make Sure To Enter All The Details Correctly.',
        taskToCloneOrAdd:
          operation == 'Clone' ? this.selectedTask : new TaskDTO(),
        allUsers: this.allUsers,
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result != undefined) {
        this.taskService.addTask(result).subscribe((res: TaskDTO) => {
          if (res != undefined && res != null) {
            this.allTasks.push(new TaskDTO(res));
          }
        });
      }
    });
  }

  public convertToLocaleString(date: Date): string {
    return (
      date?.toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }) || 'Invalid Date!'
    );
  }
}