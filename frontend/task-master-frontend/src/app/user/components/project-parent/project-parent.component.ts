import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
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
import { ProjectService } from '../../services/project.service';
import { ProjectDTO } from '../../models/ProjectDTO';
import { AddCloneProjectDialogComponent } from '../../dialogs/add-clone-project-dialog/add-clone-project-dialog.component';
 
@Component({
  selector: 'app-project-parent',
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
  providers: [],
  templateUrl: './project-parent.component.html',
  styleUrl: './project-parent.component.css'
})
export class ProjectParentComponent implements OnInit, OnDestroy {
  public allProjects: ProjectDTO[] = [];
  public allProjectsFromWebservice: ProjectDTO[] = [];

  public allUsers: UserDTO[] = [];
  public selectedProject: ProjectDTO = new ProjectDTO();

  public allowUpdate: boolean = false;

  private selectedProjectOld: ProjectDTO = new ProjectDTO();

  @ViewChild('inputForm') inputForm!: NgForm;

  constructor(
    private dialog: MatDialog,  
    private authService: AuthService,
    private projectService: ProjectService,
  ) {}

  ngOnInit(): void {    
    this.fetchAllProjects(true);
    this.fetchAllUsers();
  }

  public ngOnDestroy(): void {    
  }  

  private fetchAllProjects(refreshSelected: boolean = false): void {
    this.allProjects = [];
    this.projectService.getAllProjects().subscribe((res: ProjectDTO[]) => {
      res.forEach((element) => {
        this.allProjects.push(new ProjectDTO(element));
      });
      if(refreshSelected) this.selectedProject = this.allProjects[0];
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

  //refresh the Project data object
  public onClickReloadButton(): void {
    this.fetchAllProjects(true);
  }

  public onClickEditButton(): void {
    this.allowUpdate = true;
    this.selectedProjectOld = JSON.parse(JSON.stringify(this.selectedProject));
  }

  public onClickSaveButton(): void {
    this.allowUpdate = false;
    this.projectService.modifyProject(this.selectedProject)
      .subscribe((res: ProjectDTO) => {
        if(res)
          this.fetchAllProjects(false);
      });
  }

  public onClickRevertButton(): void {
    this.allowUpdate = false;
    this.selectedProject = JSON.parse(JSON.stringify(this.selectedProjectOld));
    const idx = this.allProjects.findIndex(
      (Project) => Project._id === this.selectedProject._id,
    );
    this.allProjects[idx] = new ProjectDTO(this.selectedProject);
  }

  public onClickDeleteButton(): void {
    this.projectService
      .deleteProjectByProjectId(this.selectedProject._id)
      .subscribe((res: boolean) => {
        if (res) {
          this.fetchAllProjects(true);
        }
      });
  }

  //handle click events on the card
  public onClickProjectCard(e: any): void {
    if (!this.allowUpdate) this.selectedProject = e;
  }

  //open the create Project dialog and get necessary details from the user
  public openCreateProjectDialog(operation: string): void {
    const dialogRef = this.dialog.open(AddCloneProjectDialogComponent, {
      width: 'auto',
      disableClose: true,
      data: {
        title: 'Enter Details About Your New Project.',
        subtitle: 'Make Sure To Enter All The Details Correctly.',
        projectToCloneOrAdd:
          operation == 'Clone' ? this.selectedProject : new ProjectDTO(),
        allUsers: this.allUsers,
      },
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result != undefined) {
        this.projectService.addProject(result).subscribe((res: ProjectDTO) => {
          this.fetchAllProjects();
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