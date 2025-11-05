# Brownie Website - FA Project

A full-stack brownie e-commerce website built with HTML, CSS, JavaScript, Node.js, and MongoDB.

## Features

- 🍫 Browse delicious brownies
- 🛒 Shopping cart functionality
- 📦 Order placement and tracking
- 👨‍💼 Admin panel for managing products and orders
- 💾 MongoDB database for data persistence

## Technologies Used

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Other:** dotenv for environment variables, CORS

## Project Structure

```
Project/
├── models/              # MongoDB schemas
│   ├── Brownie.js      # Brownie product model
│   └── Order.js        # Order model
├── routes/             # Express routes
│   ├── brownieRoutes.js
│   └── orderRoutes.js
├── public/             # Frontend files
│   ├── index.html      # Main store page
│   ├── admin.html      # Admin dashboard
│   ├── styles.css      # Styling
│   ├── main.js         # Client-side logic
│   └── admin.js        # Admin panel logic
├── server.js           # Express server
├── package.json        # Dependencies
└── .env               # Environment variables
```

## Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)

### Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   
   The `.env` file is already created with default values:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/brownie_db
   ```
   
   If using MongoDB Atlas, update `MONGODB_URI` with your connection string.

3. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   mongod
   ```
   
   Or use MongoDB Atlas cloud database.

4. **Run the Application**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

5. **Access the Website**
   
   - **Store:** http://localhost:3000
   - **Admin Panel:** http://localhost:3000/admin

## Usage

### Customer Features

1. Browse available brownies on the home page
2. Add brownies to cart
3. View and modify cart
4. Proceed to checkout
5. Fill in delivery details
6. Place order

### Admin Features

1. Navigate to `/admin` page
2. **Manage Brownies:**
   - Add new brownie products
   - Edit existing brownies
   - Delete brownies
   - Toggle availability
3. **View Orders:**
   - See all customer orders
   - Update order status (pending/confirmed/delivered/cancelled)
   - Delete orders

## API Endpoints

### Brownies
- `GET /api/brownies` - Get all brownies
- `GET /api/brownies/:id` - Get single brownie
- `POST /api/brownies` - Create new brownie
- `PUT /api/brownies/:id` - Update brownie
- `DELETE /api/brownies/:id` - Delete brownie

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id/status` - Update order status
- `DELETE /api/orders/:id` - Delete order

## Database Schema

### Brownie Model
```javascript
{
  name: String,
  description: String,
  price: Number,
  image: String,
  ingredients: [String],
  available: Boolean,
  timestamps: true
}
```

### Order Model
```javascript
{
  customerName: String,
  email: String,
  phone: String,
  address: String,
  items: [{
    brownieId: ObjectId,
    name: String,
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: String,
  orderDate: Date,
  timestamps: true
}
```

## Development

- The application uses localStorage for cart persistence
- CORS is enabled for API access
- Express serves static files from the `public` folder
- MongoDB connection is established on server start

## Future Enhancements

- User authentication
- Payment gateway integration
- Image upload functionality
- Email notifications
- Order history for customers
- Reviews and ratings

## License

ISC

## Author

Created for FA Project - 2025
