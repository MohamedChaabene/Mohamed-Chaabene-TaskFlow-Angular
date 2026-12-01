import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { User } from '../../models/user.model';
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

  users = signal<User[]>([]);
  // Same shared signal as ProjectList: no copy, no synchronisation code.
  projects = this.projectService.projects;
  searchTerm = signal('');

  filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.users().filter(user => user.name.toLowerCase().includes(term));
  });

  constructor() {
    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
    });
    this.projectService.getProjects().subscribe();
  }
}