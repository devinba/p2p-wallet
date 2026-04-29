# FSD — P2P Wallet API (UPI-like)

## 1. Project Overview

A backend REST API that simulates how UPI works internally.
Users register, get a wallet, and can transfer money to other users.
Admins can freeze accounts. All wallet operations are atomic.

---

## 2. Tech Stack

| Layer | Tool |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) |
| Password Hashing | bcrypt |
| Validation | Zod |
| Config | dotenv |

---

## 3. Folder Structure

```
src/
  config/
    database.js
  controllers/
    auth.controller.js
    wallet.controller.js
    admin.controller.js
  middleware/
    authenticate.js
    authorize.js
    corelationId.js
    logger.js
    rateLimiter.js
    helmet.js
    validateInput.js
  models/
    user.model.js
    transaction.model.js
  routes/
    auth.route.js
    wallet.route.js
    admin.route.js
  services/
    auth.service.js
    wallet.service.js
    admin.service.js
  utils/
    AppError.js
  app.js
server.js
```

---

## 4. Data Models

### User Model

```
Field         Type      Rules
----------    ------    ---------------------------------
name          String    required, trim
email         String    required, unique, lowercase, trim
password      String    required, min 6 chars (store hashed)
role          String    enum: ['user', 'admin'], default: 'user'
balance       Number    default: 1000 (starter balance)
isFrozen      Boolean   default: false
createdAt     Date      auto
```

### Transaction Model

```
Field         Type        Rules
----------    --------    ---------------------------------
senderId      ObjectId    ref: User, required
receiverId    ObjectId    ref: User, required
amount        Number      required, min 1
type          String      enum: ['transfer', 'refund']
note          String      optional, trim
status        String      enum: ['success', 'failed'], default: 'success'
createdAt     Date        auto
```

---

## 5. API Endpoints

Base URL: `/api/v1`

---

### Auth Routes — `/api/v1/auth`

#### POST `/auth/register`

Creates a new user account with a starting balance of ₹1000.

Request body:
```json
{
  "name": "Inba",
  "email": "inba@example.com",
  "password": "secret123"
}
```

Success response `201`:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "_id": "...",
    "name": "Inba",
    "email": "inba@example.com",
    "balance": 1000,
    "role": "user"
  }
}
```

Error cases:
- `400` — missing fields
- `409` — email already registered

---

#### POST `/auth/login`

Validates credentials and returns a JWT.

Request body:
```json
{
  "email": "inba@example.com",
  "password": "secret123"
}
```

Success response `200`:
```json
{
  "success": true,
  "message": "Login successful",
  "token": "<jwt_token>"
}
```

Error cases:
- `400` — missing fields
- `401` — invalid email or password

JWT payload must contain:
```json
{
  "id": "<user _id>",
  "role": "user"
}
```   

---

### Wallet Routes — `/api/v1/wallet`

All wallet routes require `Authorization: Bearer <token>` header.
Wire `authenticate` middleware on all routes in this file.

---

#### GET `/wallet/balance`

Returns the logged-in user's current balance.

Success response `200`:
```json
{
  "success": true,
  "data": {
    "balance": 850
  }
}
```

---

#### POST `/wallet/transfer`

Transfers money from logged-in user to another user.
**This is the hardest endpoint. Read the business rules carefully.**

Request body:
```json
{
  "receiverEmail": "raj@example.com",
  "amount": 200,
  "note": "dinner split"
}
```

Success response `200`:
```json
{
  "success": true,
  "message": "Transfer successful",
  "data": {
    "transferredAmount": 200,
    "newBalance": 800,
    "receiver": "raj@example.com"
  }
}
```

Error cases:
- `400` — amount missing or less than 1
- `400` — receiverEmail missing
- `400` — cannot transfer to yourself
- `402` — insufficient balance
- `403` — your account is frozen
- `403` — receiver account is frozen
- `404` — receiver not found

Business rules (enforce all of these):
1. Sender cannot be the receiver
2. Sender balance must be >= amount before transfer
3. Sender account must not be frozen
4. Receiver account must not be frozen
5. Debit sender and credit receiver must happen atomically using MongoDB session transactions — if credit fails, debit must rollback
6. A transaction record must be saved after successful transfer

---

#### GET `/wallet/transactions`

Returns the logged-in user's transaction history (sent and received).

Query params:
```
page      default: 1
limit     default: 10
type      optional: 'transfer' | 'refund'
sortBy    default: 'createdAt'
order     default: 'desc'
```

Success response `200`:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

Filter logic: fetch transactions where `senderId` OR `receiverId` equals the logged-in user's id.

---

### Admin Routes — `/api/v1/admin`

All admin routes require:
1. `authenticate` middleware
2. `authorize(["admin"])` middleware

Both must be wired on every admin route.

---

#### GET `/admin/users`

Returns all users (without passwords).

Query params:
```
page      default: 1
limit     default: 10
isFrozen  optional: true | false
```

Success response `200`:
```json
{
  "success": true,
  "data": [...],
  "pagination": { ... }
}
```

Never return the `password` field. Use `.select("-password")` in Mongoose.

---

#### PATCH `/admin/users/:id/freeze`

Freezes or unfreezes a user account.

Request body:
```json
{
  "isFrozen": true
}
```

Success response `200`:
```json
{
  "success": true,
  "message": "Account frozen successfully",
  "data": {
    "_id": "...",
    "email": "...",
    "isFrozen": true
  }
}
```

Error cases:
- `404` — user not found
- `400` — isFrozen field missing

---

## 6. Middleware Wiring

```
app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(correlationId)
app.use(logger)
app.use(rateLimiter)

app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/wallet", authenticate, walletRoutes)
app.use("/api/v1/admin", authenticate, authorize(["admin"]), adminRoutes)

app.use(globalErrorHandler)
```

---

## 7. Environment Variables

```
PORT=3500
MONGO_URI=mongodb://localhost:27017/p2p-wallet
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
ALLOWED_ORIGIN=http://localhost:3000
```

---

## 8. MongoDB Transactions (The Hard Part)

Normal Mongoose calls: `User.findByIdAndUpdate(...)` — each is a separate DB operation.

If your server crashes between debit and credit, money is gone.

MongoDB transactions fix this — either both happen or neither does.

Skeleton to understand the pattern:
```js
const session = await mongoose.startSession();
session.startTransaction();
try {
    // debit sender
    // credit receiver
    // save transaction record
    await session.commitTransaction();
} catch (error) {
    await session.abortTransaction();
    throw error;
} finally {
    session.endSession();
}
```

You must pass `{ session }` to every Mongoose call inside the block.
Figure out the exact implementation yourself — this is the core learning.

Note: MongoDB transactions require a replica set. For local dev, use MongoDB Atlas free tier or run a local replica set.

---

## 9. Error Handling

Use your `AppError` class for all operational errors:
```js
throw new AppError("Insufficient balance", 402);
throw new AppError("Account is frozen", 403);
throw new AppError("User not found", 404);
```

The global error handler in `app.js` will catch these and send the right response.

---

## 10. Build Order

Follow this exact order — each step depends on the previous:

```
1. Project setup
   - server.js, app.js, database.js
   - Copy all middleware from fin-ledger

2. User model

3. Auth service + controller + routes
   - register (hash password with bcrypt before saving)
   - login (compare password, sign JWT)
   - Test in Postman — get a real token

4. Wallet routes — balance + transactions
   - Wire authenticate middleware
   - Test: hit /balance without token → 401
   - Test: hit /balance with token → 200

5. Transfer endpoint
   - Start without MongoDB transactions first
   - Get the logic right (validations, debit, credit)
   - Then wrap in a session transaction
   - Deliberately break it midway and watch money disappear without transactions
   - Fix it with transactions and watch it become atomic

6. Admin routes
   - Wire authenticate + authorize(["admin"])
   - Create an admin user manually in MongoDB Compass
   - Test: hit /admin/users with user token → 403
   - Test: hit /admin/users with admin token → 200

7. Freeze logic in transfer
   - After admin freeze works, add frozen checks to transfer
```

---

## 11. What You Will Learn That fin-ledger Did Not Teach

| Concept | Where |
|---|---|
| Password hashing with bcrypt | register service |
| JWT sign and verify in real routes | login + authenticate middleware |
| RBAC with real 401/403 errors | admin routes |
| MongoDB session transactions | transfer endpoint |
| Atomic debit + credit | transfer service |
| Querying with $or operator | transaction history |
| `.select("-password")` pattern | admin get users |
| Race condition awareness | concurrent transfers |
