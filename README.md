🛍️ Dukey E-Commerce

Dukey is a modern, full-featured e-commerce application built with Angular 17+ (Standalone Components, Signals) and powered by Appwrite as the backend-as-a-service.

It features a complete shopping experience including product browsing, cart management, user authentication, a wishlist system, customer reviews, and a dedicated admin dashboard for managing products and orders.

(Replace this link with a screenshot of your actual homepage)

🚀 Key Features

🛒 Customer Experience

Modern UI/UX: Responsive design with smooth animations (Fade, Slide, Scale).

Product Discovery: Browse products by category, search by keywords, and view detailed product information.

Shopping Cart: Persistent cart management (saved in LocalStorage) with real-time total calculation.

Checkout System: Streamlined checkout process with shipping address and payment method selection.

Wishlist: Save favorite items for later.

Reviews & Ratings: Read and write product reviews.

User Dashboard: Manage profile details and view order history with status tracking.

🔐 Authentication & Security

Secure Auth: User registration, login, and password reset flows powered by Appwrite Auth.

Route Guards: Protects customer and admin routes from unauthorized access.

⚡ Admin Dashboard

Analytics: View total revenue, total orders, and product counts.

Product Management: Create, edit, and delete products (manage stock, prices, images).

Order Management: View all customer orders and update shipping statuses (Pending → Shipped → Delivered).

🛠️ Tech Stack

Frontend: Angular 17+

Standalone Components

Angular Signals (State Management)

Reactive Forms

TypeScript

Backend: Appwrite

Database (NoSQL)

Authentication

Storage (Images)

Styling: Custom CSS (Responsive & Animated)

⚙️ Installation & Setup

1. Clone the repository

git clone [https://github.com/yourusername/dukey-ecommerce.git](https://github.com/yourusername/dukey-ecommerce.git)
cd dukey-ecommerce


2. Install dependencies

npm install


3. Configure Appwrite

Create a project at Appwrite Cloud.

Create a Database and the following Collections:

products

orders

users

categories

reviews

wishlist

Update src/environments/environment.ts with your Project ID, Database ID, and Collection IDs.

4. Run the application

ng serve


Navigate to http://localhost:4200/.

🗄️ Database Schema

If you are setting this up manually in Appwrite, here is the required structure:

Collection

Attributes

Products

name (string), description (string), price (float), category (string), stock (int), images (array), featured (bool)

Orders

userId, items (string/json), total (float), status, shippingAddress (string/json)

Reviews

productId, userId, userName, rating (int), comment

Wishlist

userId, productId

📸 Screenshots

Home Page

Product Detail





Admin Dashboard

Cart





🤝 Contributing

Contributions, issues, and feature requests are welcome!

Fork the Project

Create your Feature Branch (git checkout -b feature/AmazingFeature)

Commit your Changes (git commit -m 'Add some AmazingFeature')

Push to the Branch (git push origin feature/AmazingFeature)

Open a Pull Request

📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

Made with ❤️ by Yasindu Udayanga