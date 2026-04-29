# P2P Wallet — Complete Build Reference
# Write this 1000 times. Own it forever.

---

## The Mindset Before You Read

Every decision in this file is a production decision.
Not a tutorial decision. Not a "get it working" decision.
The same patterns that power Razorpay, PhonePe, and Stripe.
Learn the WHY. The HOW follows automatically.

---

## 1. Folder Structure — Why This Shape

```
backend/
  server.js         ← entry point. connects DB, starts server
  .env              ← secrets. never commit this
  src/
    app.js          ← express setup. middleware + routes wired here
    config/
      database.js   ← mongoose connection logic
    models/
      user.model.js
      transaction.model.js
    middleware/
      correlationId.js
      logger.js
      rateLimiter.js
      authenticate.js
      authorize.js
      validateInput.js
    services/
      auth.service.js
      wallet.service.js
      admin.service.js
    controllers/
      auth.controller.js
      wallet.controller.js
      admin.controller.js
    routes/
      auth.route.js
      wallet.route.js
      admin.route.js
    utils/
      AppError.js
```

**Why split server.js and app.js?**
- `app.js` exports the Express app — tests can import it without starting a server
- `server.js` connects to DB and calls `app.listen()` — the real entry point
- Rule: never mix app setup with server startup

**Why services, controllers, routes — three layers?**
- Route → validates input, calls controller
- Controller → calls service, sends response
- Service → all business logic, talks to database
- Rule: controller never touches the database. service never touches req/res.

---

## 2. Package Setup

```bash
npm init -y
npm install express mongoose jsonwebtoken bcrypt zod dotenv cors helmet express-rate-limit uuid
npm install -D nodemon
```

Add to package.json:
```json
"type": "module",
"scripts": {
  "dev": "nodemon server.js",
  "start": "node server.js"
}
```

**Why `"type": "module"`?**
Enables ES Module syntax — `import/export` instead of `require/module.exports`.
Node.js requires this in package.json to treat .js files as ES Modules.

---

## 3. Environment Variables — .env

```
PORT=3500
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_strong_secret
JWT_EXPIRES_IN=7d
ALLOWED_ORIGIN=http://localhost:3000
```

**Why .env?**
Never hardcode secrets in code. If you push to GitHub, anyone can steal your DB credentials.
Different values for dev, staging, production — .env handles all of this.

**Why `import "dotenv/config"` as first line in server.js?**
In ES Modules, imports are hoisted and evaluated before code runs.
`import "dotenv/config"` must be first so env vars are loaded before app.js is imported.
If you use `dotenv.config()` in the module body — it runs too late. app.js is already loaded without env vars.

---

## 4. Database Connection — src/config/database.js

```js
import mongoose from "mongoose";

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
};

export default connectDB;
```

**Why a separate file?**
Single responsibility. If you switch databases tomorrow, you change one file.

---

## 5. Server Entry Point — server.js

```js
import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/database.js";

const PORT = process.env.PORT || 3500;

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
} catch (error) {
  console.log("Connection failed:", error.message);
  process.exit(1);
}
```

**Why connect DB before app.listen()?**
If your DB is down and you start listening, users will get 500 errors on every request.
Connect first. If it fails, exit with error. Never serve traffic without a DB connection.

**Why process.exit(1)?**
Exit code 1 tells the operating system something went wrong.
PM2, Docker, Kubernetes will restart the process automatically on exit code 1.

---

## 6. Express App — src/app.js

```js
import express from "express";
import cors from "cors";
import helmet from "helmet";
import correlationId from "./middleware/correlationId.js";
import logger from "./middleware/logger.js";
import rateLimiter from "./middleware/rateLimiter.js";
import authenticate from "./middleware/authenticate.js";
import authorize from "./middleware/authorize.js";
import authRoutes from "./routes/auth.route.js";
import walletRoutes from "./routes/wallet.route.js";
import adminRoutes from "./routes/admin.route.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGIN }));
app.use(express.json());
app.use(correlationId);
app.use(logger);
app.use(rateLimiter);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/wallet", authenticate, walletRoutes);
app.use("/api/v1/admin", authenticate, authorize(["admin"]), adminRoutes);

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
    correlationId: req.correlationId
  });
});

export default app;
```

**Why is the error handler last?**
Express identifies a function with 4 params `(err, req, res, next)` as an error handler.
It only runs when `next(error)` is called anywhere in the chain.
Must be registered after all routes.

**Why authenticate on wallet and admin at the app level, not inside route files?**
Clarity. Anyone reading app.js sees exactly which routes are protected.
Single place to add/remove protection.

---

## 7. Data Models

### User Model — src/models/user.model.js

```js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ["user", "admin"], default: "user" },
  balance:  { type: Number, default: 1000 },
  isFrozen: { type: Boolean, default: false }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
export default User;
```

**Key decisions:**
- `lowercase: true` on email → stores all emails as lowercase, prevents "Inba@" vs "inba@" duplicates
- `unique: true` on email → MongoDB creates an index automatically, enforces uniqueness at DB level
- `default: "user"` on role → never trust client to send role, always default to least privilege
- `default: 1000` on balance → starter balance, no client input needed
- `timestamps: true` → auto adds `createdAt` and `updatedAt` fields

### Transaction Model — src/models/transaction.model.js

```js
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  senderId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount:     { type: Number, required: true },
  type:       { type: String, enum: ["transfer", "refund"] },
  note:       { type: String, trim: true },
  status:     { type: String, enum: ["success", "failed"], default: "success" }
}, { timestamps: true });

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
```

**Key decisions:**
- `mongoose.Schema.Types.ObjectId` → references another document in the User collection
- `ref: "User"` → enables `.populate()` to fetch full user details when needed
- Store sender and receiver as IDs, not emails → data integrity. If email changes, transaction history stays correct.

---

## 8. AppError — src/utils/AppError.js

```js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export default AppError;
```

**Why?**
Instead of writing `res.status(404).json(...)` in every service, throw one object.
The global error handler catches it and sends the response.
`isOperational: true` marks it as an expected error (user not found, frozen account).
Unexpected bugs are not operational — they get a generic "Internal server error" response.

---

## 9. Middleware Stack

### correlationId.js
```js
import { v4 as uuidv4 } from "uuid";

const correlationId = (req, res, next) => {
  const id = req.headers["x-correlation-id"] || uuidv4();
  req.correlationId = id;
  res.setHeader("x-correlation-id", id);
  next();
};

export default correlationId;
```
**Why:** Every request gets a unique ID. Search logs by this ID to trace exactly what happened for one request. In microservices, Service A passes its ID to Service B — same ID traces the full journey.

---

### logger.js
```js
const logger = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 500 ? "[ERROR]"
                : res.statusCode >= 400 ? "[WARN]"
                : "[INFO]";
    console.log(`${level} ${req.correlationId} ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });

  next();
};

export default logger;
```
**Why `res.on("finish")`:** Logs after response is sent, so you get the actual status code. If you log before, you don't know if it was a 200 or 500.

---

### rateLimiter.js
```js
import rateLimit from "express-rate-limit";

const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: "Too many requests, please try again later" }
});

export default rateLimiter;
```
**Why:** Without rate limiting, anyone can send 1 million requests and crash your server. 100 requests per 15 minutes per IP is standard protection.

---

### authenticate.js
```js
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("No token provided", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return next(new AppError("Invalid or expired token", 401));
  }
};

export default authenticate;
```
**Why:** Protects routes. Decodes JWT and attaches `{ id, role }` to `req.user`. Every protected route now knows who is making the request.

---

### authorize.js
```js
import AppError from "../utils/AppError.js";

const authorize = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Access denied", 403));
    }
    next();
  };
};

export default authorize;
```
**Why middleware factory:** Returns a function so you can configure it — `authorize(["admin"])` or `authorize(["admin", "user"])`. One function, multiple uses.
**401 vs 403:** 401 = no valid token. 403 = valid token, wrong role.

---

### validateInput.js
```js
import AppError from "../utils/AppError.js";

const validateInput = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const message = result.error.errors[0].message;
      return next(new AppError(message, 400));
    }

    req.body = result.data;
    next();
  };
};

export default validateInput;
```
**Why `req.body = result.data`:** Zod strips unknown fields automatically. If someone sends `{ "role": "admin" }` with their registration, it gets removed. This prevents mass assignment attacks.

---

## 10. Auth — Register and Login

### The Flow

```
POST /auth/register
  → validateInput (Zod schema)
  → controller calls service
  → service checks email uniqueness (409 if exists)
  → bcrypt.hash(password, 12)
  → User.create(...)
  → return user data (without password)

POST /auth/login
  → validateInput (Zod schema)
  → controller calls service
  → User.findOne({ email })
  → bcrypt.compare(password, user.password)
  → jwt.sign({ id, role }, secret, { expiresIn })
  → return token
```

**Why bcrypt salt rounds 12?**
Higher rounds = more computation = harder to brute force.
12 rounds takes ~300ms per hash. An attacker hashing millions of passwords slows to a crawl.

**Why same error for wrong email AND wrong password?**
Never tell an attacker which one was wrong. "Invalid email or password" gives nothing away.

**JWT payload contains:**
```json
{ "id": "userId", "role": "user" }
```
This is what `req.user` looks like after `authenticate` runs.

---

## 11. Wallet — Balance and Transactions

### getBalance
Find user by `req.user.id`, return `{ balance }`.

### getTransactions
```js
const filter = {
  $or: [{ senderId: userId }, { receiverId: userId }]
};
```
`$or` fetches all transactions where the user is sender OR receiver.
Pagination: `skip = (page - 1) * limit`. Skip goes to MongoDB, never to the client.

**Response shape:**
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

---

## 12. Transfer — The Hard Part

### Business Rules (all 6 must pass)
1. Sender cannot be receiver
2. Sender balance >= amount
3. Sender not frozen
4. Receiver not frozen
5. Debit + credit must be atomic — MongoDB session transaction
6. Save transaction record

### Why MongoDB Session Transactions?
Normal Mongoose calls are separate DB operations.
If server crashes after debit but before credit — money disappears.
With a session transaction — either both happen or neither does. ACID guarantee.

```js
const session = await mongoose.startSession();
session.startTransaction();

try {
  // debit sender
  // credit receiver
  // save transaction record
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();  // rollback everything
  throw error;
} finally {
  session.endSession();  // always clean up
}
```

**Pass `{ session }` to every Mongoose call inside the block.**
Without this, the operation runs outside the transaction — no rollback protection.

**Why `Transaction.create([{...}], { session })` — array syntax?**
Mongoose `create()` with a session requires an array as the first argument.

---

## 13. Admin Routes

### getUsers
```js
User.find(filter).select("-password")
```
`.select("-password")` — the minus sign excludes the field. Never return passwords to any client, even admins.

### freezeUser
```js
User.findByIdAndUpdate(id, { isFrozen }, { new: true }).select("-password")
```
`{ new: true }` — returns the updated document, not the old one.

### RBAC in action
```
Regular user token → GET /admin/users → 403 Access Denied
Admin token        → GET /admin/users → 200 with user list
```

---

## 14. API Design Rules — Non-Negotiable

### Status Codes
```
200 → success (GET, POST that doesn't create)
201 → created (register)
400 → bad request (missing/invalid fields)
401 → no token or invalid token
402 → payment required (insufficient balance)
403 → forbidden (valid token, wrong role or frozen account)
404 → not found
409 → conflict (email already exists)
429 → too many requests
500 → unexpected server error
```

### Response Shape — Always Consistent
```json
// Success
{ "success": true, "message": "...", "data": {} }

// Error
{ "success": false, "message": "...", "correlationId": "..." }

// Paginated
{ "success": true, "data": [], "pagination": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 } }
```

### API Versioning
`/api/v1/` — never break existing clients.
When you change the response shape, create `/api/v2/`.
Old clients stay on v1. New clients use v2.

---

## 15. The Complete Request Lifecycle

```
Client sends request
  ↓
helmet()          → sets security headers
cors()            → checks allowed origin
express.json()    → parses JSON body
correlationId     → tags request with unique ID
logger            → starts timer, logs on finish
rateLimiter       → checks request count per IP
authenticate      → verifies JWT, sets req.user (wallet/admin only)
authorize         → checks req.user.role (admin only)
validateInput     → validates req.body against Zod schema
controller        → calls service
service           → business logic, DB operations
controller        → sends response
logger            → logs method, path, status, duration
  ↓
Client gets response
```

If anything throws → `next(error)` → global error handler → consistent error response

---

## 16. What Makes This Production-Ready

| Decision | Why It Matters at Scale |
|---|---|
| Correlation IDs | Trace one request across millions of logs |
| Rate limiting | Survive traffic spikes and abuse |
| Helmet | Blocks 10+ common attack vectors automatically |
| Zod validation | Never trust client input — strip unknown fields |
| bcrypt rounds 12 | Brute force attacks become computationally impossible |
| JWT with expiry | Compromised tokens expire automatically |
| MongoDB transactions | Financial operations never leave inconsistent state |
| AppError + global handler | Consistent errors, no stack traces to client |
| `.select("-password")` | Password never leaks, even in admin endpoints |
| RBAC | Principle of least privilege — users can't touch admin routes |
| process.exit(1) on DB failure | Orchestrators auto-restart, no zombie processes |

---

## The One Paragraph to Remember

A request enters your system. helmet locks the door. cors checks the guest list. express.json reads the message. correlationId stamps it with a unique ID. logger starts the clock. rateLimiter checks if this IP is abusing the system. authenticate reads the JWT and says "I know who you are." authorize says "you're allowed here." validateInput checks every field and strips anything dangerous. The controller hands off to the service. The service runs business logic — checks balances, validates rules, writes to the database atomically. The controller sends back a clean, consistent response. The logger closes the clock. Every step has one job. Every step can fail independently. Every failure goes to the global error handler and becomes a consistent response with a correlation ID the client can quote when they call support.

That is a production backend.
