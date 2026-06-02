import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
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
import { MatNativeDateModule, MatOption } from '@angular/material/core';
import { UserDTO } from '../../models/UserDTO';
import { AuthService } from '../../services/auth.service';
import { forkJoin, Subscription } from 'rxjs';
import { WebsocketService } from '../../services/websocket.service';
import { ProjectDTO } from '../../models/ProjectDTO';
import { ProjectService } from '../../services/project.service';
import { MatSelectModule } from '@angular/material/select';
 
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
    MatSelectModule,
    NgIf,
    NgClass,
    MatDatepickerModule,
    MatNativeDateModule,
    MatOption,
  ],
  providers: [TaskService],
  templateUrl: './task-parent.component.html',
  styleUrl: './task-parent.component.css',
})
export class TaskParentComponent implements OnInit, OnDestroy {
  public allTasks: TaskDTO[] = [];
  public allTasksFromWebservice: TaskDTO[] = [];
  public filteredTasks: TaskDTO[] = [];

  public allProjects: ProjectDTO[] = [];
  public selectedProject: ProjectDTO = new ProjectDTO();
  public selectedProjectId: number = -1;

  // Project selector dropdown state
  public projectDropdownOpen: boolean = false;
  public projectSearchQuery: string = '';
  public filteredProjectOptions: ProjectDTO[] = [];

  @ViewChild('projectSearchInput') projectSearchInput!: ElementRef<HTMLInputElement>;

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
    private projectService: ProjectService,
  ) {}

  ngOnInit(): void {
    this.startWebService();
    this.fetchAllTasksAndProjects();   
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

  public onProjectOptionSelected(e: any): void {
    this.filterTasksBySelectedProject();
  }

  // --- Custom project selector methods ---

  public toggleProjectDropdown(): void {
    this.projectDropdownOpen = !this.projectDropdownOpen;
    if (this.projectDropdownOpen) {
      this.filteredProjectOptions = [...this.allProjects];
      this.projectSearchQuery = '';
      setTimeout(() => this.projectSearchInput?.nativeElement?.focus(), 50);
    }
  }

  public closeProjectDropdown(): void {
    this.projectDropdownOpen = false;
    this.projectSearchQuery = '';
  }

  public selectProject(project: ProjectDTO): void {
    this.selectedProject = project;
    this.selectedProjectId = project._id;
    this.projectDropdownOpen = false;
    this.projectSearchQuery = '';
    this.filterTasksBySelectedProject();
  }

  public onProjectSearchInput(): void {
    const q = this.projectSearchQuery.toLowerCase();
    this.filteredProjectOptions = this.allProjects.filter((p) =>
      p.projectName.toLowerCase().includes(q)
    );
  }

  public clearProjectSearch(): void {
    this.projectSearchQuery = '';
    this.filteredProjectOptions = [...this.allProjects];
    this.projectSearchInput?.nativeElement?.focus();
  }

  public getTaskCountForProject(projectId: number): number {
    return this.allTasks.filter((t) => t.project._id === projectId).length;
  }

  public onProjectSelectorKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.closeProjectDropdown();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.custom-project-select')) {
      this.closeProjectDropdown();
    }
  }

  private filterTasksBySelectedProject(): void {
    this.filteredTasks = [];
    this.filteredTasks = this.allTasks.filter((task) => task.project._id == this.selectedProjectId);
    this.selectedTask = this.filteredTasks[0];
  }

  private updateMainTaskList(): void {
    const idx = this.allTasks.findIndex(
      (task) => task._id === this.allTasksFromWebservice[0]._id,
    );
    if (this.allTasksFromWebservice[0].description === 'deleteThisOne')
      this.allTasks.splice(idx, 1); // delete task
    else {
      if (idx === -1)
        this.allTasks.push(new TaskDTO(this.allTasksFromWebservice[0])); // new task
      else this.allTasks[idx] = new TaskDTO(this.allTasksFromWebservice[0]); // modified task
    }

    this.filterTasksBySelectedProject();
  }

  private fetchAllTasksAndProjects(): void {
    this.allTasks = [];
    this.allProjects = [];
    forkJoin([
      this.taskService.getAllTasks(),
      this.projectService.getAllProjects(),
    ]).subscribe({
      next: (res: any) => {
        res[0].forEach((element: any) => {
          this.allTasks.push(new TaskDTO(element));
        });        

        res[1].forEach((element: any) => {
          this.allProjects.push(new ProjectDTO(element));
        });

        this.selectedProject = this.allProjects[0];
        this.selectedProjectId = this.selectedProject._id;
        this.filteredProjectOptions = [...this.allProjects];

        this.filterTasksBySelectedProject();
      },
      error: (err) => {
        console.error('forkJoin failed:', err); // ← tells you which call broke
      },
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
    this.fetchAllTasksAndProjects();
  }

  public onClickEditButton(): void {
    this.allowUpdate = true;
    this.selectedTaskOld = JSON.parse(JSON.stringify(this.selectedTask));
  }

  public onClickSaveButton(): void {
    this.allowUpdate = false;
    this.taskService
      .modifyTask(this.selectedTask)
      .subscribe((res: TaskDTO) => {});
  }

  public onClickRevertButton(): void {
    this.allowUpdate = false;
    this.selectedTask = JSON.parse(JSON.stringify(this.selectedTaskOld));
    const idx = this.allTasks.findIndex(
      (task) => task._id === this.selectedTask._id,
    );
    this.allTasks[idx] = new TaskDTO(this.selectedTask);
    this.filterTasksBySelectedProject();
  }

  public onClickDeleteButton(): void {
    this.taskService
      .deleteTaskByTaskId(this.selectedTask._id)
      .subscribe((res: boolean) => {
        // if (res) {
        //   this.fetchAllTasks();
        // }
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
        operation: operation,
        taskToCloneOrAdd:
          operation == 'Clone' ? this.selectedTask : new TaskDTO(),
        allUsers: this.allUsers,
        allProjects: this.allProjects,
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result != undefined) {
        this.taskService.addTask(result).subscribe((res: TaskDTO) => {});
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