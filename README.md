# Mini CRM - Customer Segmentation & Campaign Management

A full-stack MERN application for customer segmentation, personalized campaigns, and delivery logging with Google OAuth 2.0 authentication.

## Features

- **Customer Management**: Add and manage customer data with spending and visit tracking
- **Order Management**: Track customer orders and automatically update customer statistics
- **Advanced Segmentation**: Visual rule builder for creating customer segments with complex conditions
- **Campaign Management**: Create and send targeted campaigns to specific customer segments
- **Delivery Simulation**: Realistic campaign delivery simulation with success/failure logging
- **Real-time Analytics**: Live delivery statistics and campaign performance metrics
- **Google OAuth**: Secure authentication using Google OAuth 2.0

## Tech Stack

### Backend
- **Node.js** + **Express.js** - Server framework
- **MongoDB** + **Mongoose** - Database and ODM
- **Passport.js** - Google OAuth 2.0 authentication
- **Express Validator** - Input validation
- **JWT** - Token-based authentication

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **React Query** - Data fetching and caching
- **React Router** - Client-side routing
- **Lucide React** - Icon library

## Project Structure

```
mini-crm/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Business logic
│   │   ├── models/         # MongoDB schemas
│   │   ├── routes/         # API endpoints
│   │   └── server.js       # Express server setup
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/           # API client functions
│   │   ├── components/    # Reusable React components
│   │   ├── pages/         # Page components
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # React entry point
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Database Schema

### Collections

- **Users**: Google OAuth user data
- **Customers**: Customer information and statistics
- **Orders**: Order records linked to customers
- **Segments**: Customer segmentation rules (JSON AST)
- **Campaigns**: Marketing campaigns linked to segments
- **CommunicationLogs**: Individual message delivery records

## API Endpoints

### Authentication
- `GET /auth/google` - Initiate Google OAuth
- `GET /auth/google/callback` - Handle OAuth callback
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout user

### Customers
- `POST /api/customers` - Create customer
- `GET /api/customers` - List customers (paginated)
- `GET /api/customers/:id` - Get customer details

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - List orders (paginated)
- `GET /api/orders/customer/:customerId` - Get customer orders

### Segments
- `POST /api/segments` - Create segment
- `POST /api/segments/preview` - Preview segment audience
- `GET /api/segments` - List user segments
- `GET /api/segments/:id` - Get segment details

### Campaigns
- `POST /api/campaigns` - Create and send campaign
- `GET /api/campaigns` - List user campaigns with stats
- `GET /api/campaigns/:id` - Get campaign details and logs

### Delivery
- `POST /api/delivery/receipt` - Handle delivery webhooks
- `GET /api/delivery/stats/:campaignId` - Get delivery statistics
- `POST /api/delivery/retry/:campaignId` - Retry failed deliveries

## Setup Instructions

### Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (local installation or MongoDB Atlas)
- **Google Cloud Console** account for OAuth setup

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd mini-crm

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

**Option A: Local MongoDB**
```bash
# Install MongoDB locally
# Start MongoDB service
mongod --dbpath /path/to/your/db
```

**Option B: MongoDB Atlas**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Set application type to "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:5000/auth/google/callback` (development)
7. Copy Client ID and Client Secret

### 4. Environment Configuration

Create `.env` file in the backend directory:

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your values:

```env
# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/mini-crm
# OR for Atlas: mongodb+srv://username:password@cluster.mongodb.net/mini-crm

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here

# Session Configuration
SESSION_SECRET=your_session_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### 5. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## Usage Guide

### 1. Authentication
- Click "Sign in with Google" on the login page
- Complete Google OAuth flow
- You'll be redirected to the dashboard

### 2. Customer Management
- Navigate to "Customers" tab
- Add new customers with name, email, and phone
- View customer statistics (total spend, visits, last order)

### 3. Order Management
- Navigate to "Orders" tab
- Create orders by selecting customer and amount
- Customer statistics update automatically

### 4. Customer Segmentation
- Navigate to "Segments" tab
- Click "Create Segment"
- Use the visual rule builder to define conditions:
  - **Total Spend**: Customer's lifetime value
  - **Visits**: Number of orders placed
  - **Last Order Date**: Recency of last purchase
  - **Is Active**: Account status
- Combine rules with AND/OR logic
- Preview audience before saving

### 5. Campaign Management
- Navigate to "Campaigns" tab
- Click "Create Campaign"
- Select target segment and write message template
- Campaign automatically sends to all matching customers
- Monitor delivery progress in real-time

### 6. Analytics
- View campaign performance metrics
- Track delivery rates and success/failure statistics
- Monitor individual message delivery status

## Segment Rule Engine

The rule engine supports complex customer segmentation:

### Rule Structure
```json
{
  "op": "AND",
  "children": [
    {
      "type": "condition",
      "field": "totalSpend",
      "operator": ">",
      "value": 1000
    },
    {
      "op": "OR",
      "children": [
        {
          "type": "condition",
          "field": "visits",
          "operator": "<",
          "value": 3
        },
        {
          "type": "condition",
          "field": "lastOrderAt",
          "operator": "before",
          "value": "2025-06-01"
        }
      ]
    }
  ]
}
```

### Supported Operators
- **Numeric fields** (totalSpend, visits): `>`, `<`, `==`, `!=`
- **Date fields** (lastOrderAt): `before`, `after`
- **Boolean fields** (isActive): `==`, `!=`

## Campaign Delivery Simulation

The system simulates realistic campaign delivery:

1. **Campaign Creation**: Creates communication logs for all matching customers
2. **Delivery Simulation**: 90% success rate with random failures
3. **Webhook Simulation**: Updates delivery status via internal API calls
4. **Real-time Updates**: Frontend polls for delivery progress

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

### Production Build
```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

## API Testing

Use tools like Postman or curl to test API endpoints:

```bash
# Health check
curl http://localhost:5000/health

# Get customers (requires authentication)
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     http://localhost:5000/api/customers
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Verify network access for Atlas

2. **Google OAuth Error**
   - Verify Client ID and Secret in `.env`
   - Check authorized redirect URIs in Google Console
   - Ensure correct domain/port configuration

3. **CORS Issues**
   - Verify `FRONTEND_URL` in backend `.env`
   - Check Vite proxy configuration

4. **Authentication Issues**
   - Clear browser cookies and localStorage
   - Verify JWT secret configuration
   - Check token expiration

### Logs and Debugging

- Backend logs appear in terminal running `npm run dev`
- Frontend errors appear in browser console
- MongoDB logs help debug database issues

## Security Considerations

- JWT tokens expire after 7 days
- Google OAuth provides secure authentication
- Input validation on all API endpoints
- CORS configured for frontend domain only
- Session secrets should be strong and unique

## Future Enhancements

- Email/SMS integration for real delivery
- Advanced analytics and reporting
- A/B testing for campaigns
- Customer journey mapping
- Integration with external CRM systems
- Multi-tenant support
- Advanced personalization engine

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check this README for common solutions
2. Review API documentation
3. Check browser console for frontend errors
4. Review server logs for backend issues
