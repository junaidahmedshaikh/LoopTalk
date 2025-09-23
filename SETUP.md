# LoopTalk Setup Instructions

## 🚀 Quick Start

### 1. **Start the Server**

```bash
cd server
npm start
```

This will start the server with environment variables configured.

### 2. **Start the Client**

```bash
cd client
npm start
```

### 3. **Access the Application**

- Open your browser to `http://localhost:5173`
- Register a new account or login with existing credentials

## 🔧 Environment Variables

The server now automatically sets these environment variables:

- `JWT_SECRET_KEY`: Used for JWT token signing
- `MONGODB_URI`: MongoDB connection string
- `PORT`: Server port (3000)

## 🐛 Troubleshooting

### 401 Unauthorized Error

If you see `GET http://localhost:3000/conversations 401 (Unauthorized)`:

1. **Check if server is running**: Make sure the server is running on port 3000
2. **Check browser console**: Look for authentication debug logs
3. **Check server console**: Look for auth middleware debug logs
4. **Try logging in again**: The JWT token might be expired

### Debug Information

- **Client logs**: Check browser console for `Chat.jsx -` prefixed logs
- **Server logs**: Check server console for `Auth middleware -` prefixed logs

## 📱 Features Working

✅ **Authentication**

- User registration with auto-login
- User login with JWT tokens
- Proper logout with state clearing

✅ **Chat Features**

- Real-time messaging with Socket.IO
- Message persistence in MongoDB
- User presence and typing indicators
- Private messaging

✅ **Database Integration**

- Messages saved to MongoDB
- User data persistence
- Message history loading

## 🔍 Testing

1. **Register a new user**
2. **Login with credentials**
3. **Select a user from the sidebar**
4. **Send messages**
5. **Refresh the page** - messages should persist
6. **Test logout** - should redirect to login

## 📝 Notes

- The server uses HTTP-only cookies for JWT storage
- Messages are stored in MongoDB with proper indexing
- Socket.IO handles real-time communication
- Redux manages client-side state with persistence
