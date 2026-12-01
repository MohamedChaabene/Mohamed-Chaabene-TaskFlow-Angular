import { Component, computed, input } from '@angular/core';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { Project } from '../../../projects/models/project.model';
import { User, UserRole } from '../../models/user.model';
import { UserProjectGroup } from '../user-project-group/user-project-group';
import { LowerCasePipe, NgClass, NgStyle, TitleCasePipe } from '@angular/common';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';

@Component({
  selector: 'app-user-card',
  imports: [UserProjectGroup, EmptyState, TitleCasePipe, LowerCasePipe, InitialsPipe, NgClass, NgStyle, HighlightDirective], templateUrl: './user-card.html',
  styleUrl: './user-card.css'
})
export class UserCard {
  user = input.required<User>();
  projects = input.required<Project[]>();

  readonly roleColors: Record<UserRole, string> = {
    'Développeur': '#2563eb',
    'Designer': '#db2777',
    'Chef de projet': '#7c3aed',
    'Testeur': '#059669'
  };

  groups = computed(() =>
    this.projects()
      .map(project => ({
        project,
        tasks: project.tasks.filter(task => task.assigneeId === this.user().id)
      }))
      .filter(group => group.tasks.length > 0)
  );

  private readonly allTasks = computed(() => this.groups().flatMap(group => group.tasks));

  todoCount = computed(() => this.allTasks().filter(t => t.status === 'En attente').length);
  inProgressCount = computed(() => this.allTasks().filter(t => t.status === 'En cours').length);
  doneCount = computed(() => this.allTasks().filter(t => t.status === 'Terminé').length);

}