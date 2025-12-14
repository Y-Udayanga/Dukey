import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AppwriteService } from './appwrite.service';
import { User, UserRole, AuthUser } from '../models';
import { Query, ID } from 'appwrite';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Signals for reactive state
  currentUser = signal<User | null>(null);
  authUser = signal<AuthUser | null>(null);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  // Computed properties
  isLoggedIn = computed(() => !!this.authUser());
  isAdmin = computed(() => this.currentUser()?.role === 'admin');
  isCustomer = computed(() => this.currentUser()?.role === 'customer');

  constructor(
    private appwrite: AppwriteService,
    private router: Router
  ) {
    // Check if user is already logged in
    this.checkAuth();
  }

  // Check current authentication status
  async checkAuth(): Promise<void> {
    this.loading.set(true);
    try {
      const session = await this.appwrite.account.get();
      this.authUser.set({
        $id: session.$id,
        email: session.email,
        name: session.name
      });
      
      // Get user profile from database
      await this.loadUserProfile(session.$id);
    } catch (error) {
      // Not logged in
      this.authUser.set(null);
      this.currentUser.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  // Load user profile from database
  async loadUserProfile(userId: string): Promise<void> {
    try {
      const response = await this.appwrite.databases.listDocuments(
        this.appwrite.dbId,
        this.appwrite.collections.users,
        [Query.equal('userId', userId)]
      );

      if (response.documents.length > 0) {
        this.currentUser.set(response.documents[0] as unknown as User);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  }

  // Register new user
  async register(email: string, password: string, name: string): Promise<boolean> {
    this.loading.set(true);
    this.error.set(null);
    
    try {
      // Create account in Appwrite Auth
      const account = await this.appwrite.account.create(
        ID.unique(),
        email,
        password,
        name
      );

      // Log them in
      await this.appwrite.account.createEmailPasswordSession(email, password);

      // Create user profile in database
      const userProfile: User = {
        userId: account.$id,
        email: email,
        name: name,
        role: 'customer', // Default role
        createdAt: new Date().toISOString()
      };

      await this.appwrite.databases.createDocument(
        this.appwrite.dbId,
        this.appwrite.collections.users,
        ID.unique(),
        userProfile
      );

      this.authUser.set({
        $id: account.$id,
        email: email,
        name: name
      });
      this.currentUser.set(userProfile);

      return true;
    } catch (error: any) {
      this.error.set(error.message || 'Registration failed');
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  // Login with email and password
  async login(email: string, password: string): Promise<boolean> {
    this.loading.set(true);
    this.error.set(null);

    try {
      await this.appwrite.account.createEmailPasswordSession(email, password);
      const session = await this.appwrite.account.get();
      
      this.authUser.set({
        $id: session.$id,
        email: session.email,
        name: session.name
      });

      await this.loadUserProfile(session.$id);
      return true;
    } catch (error: any) {
      this.error.set(error.message || 'Login failed');
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      await this.appwrite.account.deleteSession('current');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.authUser.set(null);
      this.currentUser.set(null);
      this.router.navigate(['/login']);
    }
  }

  // Update user profile
  async updateProfile(data: Partial<User>): Promise<boolean> {
    const user = this.currentUser();
    if (!user?.$id) return false;

    try {
      const updated = await this.appwrite.databases.updateDocument(
        this.appwrite.dbId,
        this.appwrite.collections.users,
        user.$id,
        data
      );
      this.currentUser.set(updated as unknown as User);
      return true;
    } catch (error: any) {
      this.error.set(error.message);
      return false;
    }
  }

  // Request password reset
  async requestPasswordReset(email: string): Promise<boolean> {
    try {
      await this.appwrite.account.createRecovery(
        email,
        `${window.location.origin}/reset-password`
      );
      return true;
    } catch (error: any) {
      this.error.set(error.message);
      return false;
    }
  }

  // Complete password reset
  async resetPassword(userId: string, secret: string, password: string): Promise<boolean> {
    try {
      await this.appwrite.account.updateRecovery(userId, secret, password);
      return true;
    } catch (error: any) {
      this.error.set(error.message);
      return false;
    }
  }
}