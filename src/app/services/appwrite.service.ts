import { Injectable } from '@angular/core';
import { Client, Account, Databases, Storage } from 'appwrite';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AppwriteService {
  private client: Client;
  public account: Account;
  public databases: Databases;
  public storage: Storage;

  // Database and collection IDs - update these after creating in Appwrite Console
  public databaseId = 'dukey-db'; // Create this in Appwrite Console
  public collectionsId = {
    products: 'products',
    orders: 'orders',
    users: 'users',
    categories: 'categories',
    reviews: 'reviews'
  };
  public bucketId = 'product-images'; // Create this in Appwrite Console

  constructor() {
    this.client = new Client();
    this.client
      .setEndpoint(environment.appwriteEndpoint)
      .setProject(environment.appwriteProjectId);

    this.account = new Account(this.client);
    this.databases = new Databases(this.client);
    this.storage = new Storage(this.client);
  }
}