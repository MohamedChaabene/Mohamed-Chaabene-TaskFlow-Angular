import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { UserCard } from '../user-card/user-card';

@Component({
  selector: 'app-user-list',
  imports: [FormsModule, UserCard, EmptyState],
  templateUrl: './user-list.html',
  styleUrl: './user-list.css'
})
export class UserList {
  private readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);

  // Both lists are read from the services' shared signals.
  users = this.userService.users;
  projects = this.projectService.projects;
  searchTerm = signal('');

  // Each service has its own loading / error signals.
  loading = computed(() => this.userService.loading() || this.projectService.loading());
  error = computed(() => this.userService.error() ?? this.projectService.error());

  filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.users().filter(user => user.name.toLowerCase().includes(term));
  });

  constructor() {
    this.userService.getUsers().subscribe();
    this.projectService.getProjects().subscribe();
  }
}