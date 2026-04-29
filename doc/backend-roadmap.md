# Backend Engineering Roadmap
# From Middleware to Principal Engineer Level

---

## Your Starting Point

```
✓ Node.js basics
✓ Express MVC structure
✓ MongoDB basics
✓ Middleware pipeline (in progress — fin-ledger)
✗ Everything below this line
```

---

## How to Use This Roadmap

- Follow phases in order. Do not skip.
- Each phase has a project. Build it. Deploy it. Only then move on.
- Overlapping months are intentional — some things are learned in parallel.
- Concepts without projects = zero real learning.

---

---

# PHASE 1 — Production Grade Single Service
## Month 1 to 6
we
### Goal
Build one complete, production-ready backend service from scratch.
No shortcuts. No skipping validation. No hardcoded values.

---

### 1.1 Middleware Pipeline

The foundation of every Express service. Build each one in order.

```
correlationId     → tag every request with a unique ID
logger            → log every request with method, path, status, duration
rateLimiter       → throttle requests per IP
helmet            → set security HTTP headers automatically
cors              → control which origins can access your API
authenticate      → verify JWT token on protected routes
authorize         → check user role/permission on specific routes
validateInput     → validate request body before it hits controller
errorHandler      → catch all errors, return consistent response
```

What to learn per middleware:

**correlationId**
- What UUID is and how it is generated
- Why req object can carry custom properties
- Why response headers matter
- How x-correlation-id is used in distributed systems

**logger**
- res.on("finish") — why logging happens at end of response
- What timestamp, method, path, status, duration mean
- Log levels — info, warn, error, debug — when to use each
- Why console.log is not enough in production

**rateLimiter**
- What a sliding window is
- What a token bucket is
- Why rate limiting protects your service
- express-rate-limit package — how to configure it

**helmet**
- What HTTP security headers are
- XSS, clickjacking, MIME sniffing — what they are
- Why you do not set these manually

**cors**
- What same-origin policy is
- What a preflight request is
- How to configure allowed origins correctly
- Why wildcard (*) is dangerous in production

**authenticate**
- What JWT is — header, payload, signature
- How jwt.verify works
- Access token vs refresh token — why two tokens
- Where to store tokens on the client (httpOnly cookie vs localStorage)
- Token expiry and rotation

**authorize**
- Role-based access control (RBAC)
- How to attach user roles to JWT payload
- Middleware factory pattern — authorize("admin", "user")

**validateInput**
- Why you never trust req.body
- Zod — define schemas, parse and validate
- Return 400 with clear error messages on invalid input
- Sanitizing inputs — trim, lowercase, escape

**errorHandler**
- Custom AppError class with statusCode and message
- asyncHandler wrapper — catch async errors automatically
- Never send stack traces to client in production
- Error codes — operational errors vs programming errors

---

### 1.2 REST API Design

```
HTTP Methods — use correctly
  GET     → read data, no body, idempotent
  POST    → create new resource
  PUT     → replace entire resource
  PATCH   → update part of resource
  DELETE  → remove resource
 
Status Codes — use precisely
  200  → OK (GET success)
  201  → Created (POST success)
  204  → No Content (DELETE success)
  400  → Bad Request (validation failed)
  401  → Unauthorized (no token / invalid token)
  403  → Forbidden (valid token, wrong role)
  404  → Not Found
  409  → Conflict (duplicate resource)
  422  → Unprocessable Entity (valid syntax, invalid data)
  429  → Too Many Requests (rate limited)
  500  → Internal Server Error

Response Shape — be consistent always
  Success:
  {
    "success": true,
    "message": "Transaction created",
    "data": { ... }
  }

  Error:
  {
    "success": false,
    "message": "Amount is required",
    "correlationId": "abc-123"
  }

  Paginated:
  {
    "success": true,
    "data": [ ... ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }

Pagination
  → page-based: ?page=2&limit=10
  → cursor-based: ?cursor=lastId (better for large datasets)

Filtering and Sorting
  → ?type=credit&category=food
  → ?sortBy=amount&order=desc

API Versioning
  → /api/v1/transactions
  → why versioning matters — never break existing clients
```

---

### 1.3 Authentication System

```
NOTE: Learn authentication AFTER REST API Design.
      You need working routes first to test auth properly.
      authenticate.js and authorize.js are already built —
      they will be tested and wired up in this phase.

Password Security
  → never store plain text passwords
  → bcrypt — what salt rounds mean
  → bcrypt.hash() and bcrypt.compare()

JWT Flow
  1. User logs in with email + password
  2. Server verifies password with bcrypt
  3. Server generates access token (15 min expiry)
  4. Server generates refresh token (7 days expiry)
  5. Client stores tokens
  6. Client sends access token on every request
  7. When access token expires, use refresh token to get new one
  8. When refresh token expires, user logs in again

Token Storage
  → httpOnly cookie — cannot be read by JavaScript (safer)
  → localStorage — easier but XSS vulnerable
  → understand the tradeoff

Routes to build
  POST /api/auth/register
  POST /api/auth/login
  POST /api/auth/logout
  POST /api/auth/refresh-token
  GET  /api/auth/me (protected)

After building auth routes:
  → test authenticate.js with real token from /auth/login
  → test authorize.js with real roles
  → wire authenticate + authorize to transaction routes
  → test protected routes end to end
```

---

### 1.4 Error Handling

```
NOTE: Learn error handling AFTER authentication.
      AppError.js is already built — this phase wires it
      into real controllers and tests it with real errors.

Custom AppError class
  class AppError extends Error {
    constructor(message, statusCode) {
      super(message);
      this.statusCode = statusCode;
      this.isOperational = true;
    }
  }

asyncHandler wrapper
  const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  }

Error types to handle
  → Validation errors (400)
  → Authentication errors (401)
  → Authorization errors (403)
  → Not found errors (404)
  → Duplicate key errors from MongoDB (409)
  → Unhandled errors (500)

What NOT to do
  → never send error.stack to client
  → never send database error messages to client
  → never swallow errors silently
```

---

### 1.5 MongoDB Deeper

```
Indexes
  → what an index is — like a book index
  → without index — full collection scan
  → with index — direct lookup
  → create index on fields you query often
  → compound indexes
  → explain() — see if query uses index

Schema Design
  → embed vs reference — when to use each
  → embed: data accessed together, small, 1-to-few
  → reference: large data, 1-to-many, updated independently

Aggregation Pipeline
  → $match — filter documents
  → $group — group and sum
  → $sort — sort results
  → $lookup — join with another collection
  → $project — shape output fields

Transactions
  → what ACID means
  → when you need transactions (multi-document operations)
  → session-based transactions in Mongoose
```

---

### Phase 1 Project — fin-ledger Complete

```
Build and complete fin-ledger with:
  ✓ All 9 middleware layers
  ✓ User registration and login
  ✓ JWT auth with refresh tokens
  ✓ Protected transaction routes
  ✓ Role-based authorization
  ✓ Zod validation on every route
  ✓ Pagination on list endpoints
  ✓ MongoDB indexes on queried fields
  ✓ Custom error handling throughout
  ✓ Consistent response structure
  ✓ Environment variables for all secrets
  ✓ No sensitive data in logs
```

---
---

# PHASE 2 — Database Mastery
## Month 4 to 8 (overlaps Phase 1)

### Goal
Understand data storage deeply. Know when to use which database and why.

---

### 2.1 PostgreSQL — SQL Fundamentals

```
Why learn SQL even if you use MongoDB
  → Most companies use PostgreSQL for financial/transactional data
  → Joins, foreign keys, ACID — SQL does these better
  → Interviews almost always involve SQL

Core Concepts
  → tables, rows, columns
  → primary key, foreign key
  → one-to-one, one-to-many, many-to-many relationships
  → JOIN types — INNER, LEFT, RIGHT, FULL

Indexes
  → B-tree index (default)
  → how indexes speed up SELECT queries
  → composite indexes
  → EXPLAIN ANALYZE — see query execution plan
  → covering indexes

Transactions
  → BEGIN, COMMIT, ROLLBACK
  → ACID — Atomicity, Consistency, Isolation, Durability
  → isolation levels — read committed, repeatable read, serializable
  → deadlocks — what they are, how to avoid

Query Optimization
  → N+1 problem — what it is, how to fix it
  → eager loading vs lazy loading
  → pagination with OFFSET vs cursor-based
  → connection pooling — why you do not open a new DB connection per request

When to use PostgreSQL vs MongoDB
  → PostgreSQL: financial data, complex relationships, reporting
  → MongoDB: flexible schema, document data, rapid iteration
```

---

### 2.2 Redis — Caching Layer

```
What Redis is
  → in-memory key-value store
  → extremely fast — microsecond reads
  → data lives in RAM, not disk
  → optional persistence to disk

Why Caching Exists
  → database queries take 10-100ms
  → Redis reads take <1ms
  → cache the result of expensive queries
  → reduce database load

Cache-Aside Pattern (most common)
  1. Request comes in
  2. Check Redis first
  3. If found (cache hit) → return immediately
  4. If not found (cache miss) → query DB → store in Redis → return

What to Cache
  → data that is read often, written rarely (user profiles, config)
  → expensive aggregation results
  → session data

What NOT to Cache
  → financial transaction data (must always be fresh)
  → user passwords
  → anything that changes every request

Cache Invalidation
  → TTL (time to live) — auto expire after N seconds
  → manual invalidation — delete cache when data changes
  → hardest problem in computer science — learn the patterns

Other Redis Uses
  → rate limiting (increment counter per IP per minute)
  → session storage
  → pub/sub messaging
  → job queues (BullMQ)

Key Redis Commands
  SET key value EX 3600    → set with 1 hour expiry
  GET key                  → get value
  DEL key                  → delete
  INCR key                 → increment counter (atomic)
  EXISTS key               → check if exists
  TTL key                  → check remaining time
```

---

### 2.3 Database Design Principles

```
Normalization
  → remove duplicate data
  → 1NF, 2NF, 3NF — understand the concept
  → when to denormalize for performance

Connection Pooling
  → never open a new DB connection per HTTP request
  → pool of N connections shared across requests
  → Mongoose and pg both handle this — know how to configure

Migrations
  → never alter production DB manually
  → migration files — versioned, repeatable changes
  → up and down migrations

Backups and Recovery
  → understand that data loss is catastrophic
  → automated daily backups
  → point-in-time recovery
```

---

### Phase 2 Project

```
Add to fin-ledger:
  → PostgreSQL for user accounts and audit logs
  → Redis caching for transaction summaries
  → Compare query time with and without cache
  → Add database indexes, measure improvement with explain()
```

---
---

# PHASE 3 — Ship It (Deploy Single Service)
## Month 6 to 10

### Goal
Take your locally running app and deploy it to the real internet. Automate everything.

---

### 3.1 Linux Basics

```
Why Linux
  → every server in the world runs Linux
  → you SSH into Linux to deploy, debug, monitor
  → non-negotiable for backend developers

Essential Commands
  ls, cd, pwd, mkdir, rm, cp, mv       → file operations
  cat, less, tail -f                   → read files and logs
  grep, find                           → search
  ps aux, kill, top, htop              → process management
  netstat -tulpn, lsof -i :3000        → port and network info
  chmod, chown                         → file permissions
  systemctl start/stop/status          → manage services
  df -h, free -m                       → disk and memory usage
  curl                                 → make HTTP requests from terminal

SSH
  → ssh user@server-ip
  → SSH keys — why passwords are insecure
  → generating and adding SSH keys
  → scp — copy files to/from server

Process Management
  → pm2 — keep your Node.js app running
  → pm2 start, restart, logs, status
  → pm2 ecosystem file

Environment Variables
  → never hardcode secrets in code
  → .env file for local development
  → how to set env vars on the server
  → never commit .env to git
```

---

### 3.2 Docker

```
What Problem Docker Solves
  → "works on my machine" problem
  → consistent environment everywhere
  → easy onboarding for new developers
  → same container runs locally, in CI, in production

Core Concepts
  → Image: blueprint of your app
  → Container: running instance of an image
  → Dockerfile: instructions to build an image
  → docker-compose: run multiple containers together
  → Registry: store and share images (Docker Hub, AWS ECR)

Dockerfile for Express App
  FROM node:20-alpine
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci --only=production
  COPY . .
  EXPOSE 3500
  CMD ["node", "server.js"]

Essential Docker Commands
  docker build -t fin-ledger           → build image
  docker run -p 3500:3500 fin-ledger    → run container
  docker ps                             → list running containers
  docker logs <container-id>            → see logs
  docker exec -it <container-id> sh     → shell inside container
  docker stop <container-id>            → stop container
  docker images                         → list images


docker-compose for Local Dev
  → run Node app + MongoDB + Redis together
  → one command: docker-compose up
  → stop everything: docker-compose down

Important Dockerfile Practices
  → use alpine images (smaller)
  → npm ci not npm install (reproducible)
  → .dockerignore — exclude node_modules, .env
  → non-root user inside container
  → multi-stage builds for production
```

---

### 3.3 CI/CD with GitHub Actions

```
What CI/CD Means
  CI (Continuous Integration)
    → every git push triggers automated checks
    → run tests, linting, type checking
    → catch bugs before they reach production

  CD (Continuous Deployment)
    → every merge to main auto deploys to server
    → no manual SSH and git pull on server
    → fast, reliable, repeatable deploys

GitHub Actions Workflow
  → .github/workflows/deploy.yml
  → triggers on push to main
  → runs: install → test → build Docker image → push to registry → deploy

What to Automate
  → npm test on every pull request
  → lint check on every pull request
  → Docker build and push on merge to main
  → SSH into server and pull new image on merge to main

Secrets Management
  → store AWS keys, JWT secrets in GitHub Secrets
  → never in code, never in logs
  → access in workflow as ${{ secrets.JWT_SECRET }}
```

---

### 3.4 Cloud Basics — AWS

```
Core Services You Need
  EC2
    → virtual server in the cloud
    → where your Docker container runs
    → choose instance type based on load
    → security groups — firewall rules

  S3
    → file storage (images, documents, exports)
    → never store files on EC2 disk
    → pre-signed URLs for secure file access

  RDS
    → managed PostgreSQL or MySQL
    → automatic backups
    → no need to manage DB server yourself

  ElastiCache
    → managed Redis
    → same as RDS but for Redis

  Route53
    → DNS management
    → point your domain to EC2

  ACM + Load Balancer
    → free SSL/TLS certificates
    → HTTPS for your API

  ECR
    → store your Docker images in AWS
    → used by ECS to pull and run images

Basic Deployment Flow
  1. Push code to GitHub
  2. GitHub Actions builds Docker image
  3. Push image to ECR
  4. SSH into EC2 or update ECS service
  5. New container runs with new image
  6. Old container stops

Environment Variables in AWS
  → AWS Parameter Store or Secrets Manager
  → never hardcode in Dockerfile or code
  → inject at container runtime
```

---

### 3.5 Basic Monitoring

```
What You Need to Monitor
  → Is the app running? (uptime)
  → Are there errors? (error tracking)
  → How fast are responses? (latency)
  → How much memory/CPU? (resource usage)

Structured Logging with Winston
  → replace console.log with Winston
  → output JSON logs in production
  → log levels: error, warn, info, debug
  → include correlationId, userId, duration in every log
  → never log passwords, tokens, card numbers

  Example structured log:
  {
    "level": "info",
    "timestamp": "2026-04-12T10:23:45Z",
    "correlationId": "abc-123",
    "method": "POST",
    "path": "/api/transaction",
    "status": 201,
    "duration": "45ms",
    "userId": "user-456"
  }

Error Tracking with Sentry
  → catches unhandled errors automatically
  → shows stack trace, user info, request details
  → alerts you when new errors appear
  → free tier sufficient for single service

Uptime Monitoring
  → UptimeRobot (free) — pings your API every 5 minutes
  → alerts you via email/Slack if it goes down

Reading Logs on Server
  → docker logs -f <container>
  → tail -f app.log
  → grep "ERROR" app.log | tail -50
```

---

### Phase 3 Project — fin-ledger Deployed

```
  → Dockerfile written and tested locally
  → .github/workflows/deploy.yml created
  → GitHub Actions runs tests on every PR
  → Merge to main triggers auto deploy
  → App running on AWS EC2
  → Domain connected with HTTPS
  → Winston structured logging
  → Sentry error tracking connected
  → UptimeRobot monitoring
  → All secrets in environment variables
```

---
---

# PHASE 4 — System Design Thinking
## Month 8 to 14

### Goal
Design systems before building them. Understand tradeoffs. Communicate architecture clearly.

---

### 4.1 Scaling Fundamentals

```
Vertical Scaling
  → bigger server (more RAM, more CPU)
  → simple, no code changes needed
  → limit: the biggest server still has a limit
  → expensive at scale

Horizontal Scaling
  → more servers running same code
  → requires stateless services
  → stateless: no user data stored in server memory
  → sessions must be in Redis, not in-process memory
  → this is how every large company scales

Load Balancing
  → distributes requests across multiple servers
  → algorithms: round robin, least connections, IP hash
  → health checks — removes unhealthy servers automatically
  → sticky sessions — problem with stateful apps (avoid)

Stateless Services
  → server does not remember previous requests
  → all state lives in database or cache
  → any server can handle any request
  → prerequisite for horizontal scaling
```

---

### 4.2 Caching Strategy

```
Cache Layers (outer to inner)
  1. CDN cache          → static assets, geo-distributed
  2. Application cache  → Redis, frequently read data
  3. Database cache     → query cache, buffer pool

What to Cache
  → expensive DB aggregations
  → rarely changing reference data (categories, config)
  → user session data
  → rate limit counters

What NOT to Cache
  → financial balances (must be real-time)
  → authentication tokens
  → anything with strict consistency requirements

Cache Invalidation Strategies
  → TTL expiry — auto expire after time period
  → write-through — update cache when DB updates
  → cache-aside — read from cache, fallback to DB
  → event-driven — invalidate cache on data change events

Cache Stampede Problem
  → TTL expires → all requests miss → DB gets slammed
  → solution: jitter on TTL, probabilistic early expiration

CDN
  → Cloudflare, Fastly, AWS CloudFront
  → caches responses at edge nodes globally
  → India user hits Mumbai edge, not origin server in US
  → reduces latency from 500ms to 20ms
  → also provides DDoS protection
```

---

### 4.3 Message Queues and Async Processing

```
Why Async Processing Exists
  → user places order → must respond in 200ms
  → sending email takes 2 seconds
  → solution: respond immediately, process email in background

Message Queue Pattern
  Producer → Queue → Consumer

  Producer: your API service (publishes message)
  Queue: RabbitMQ / Kafka (stores messages)
  Consumer: background worker (processes messages)

RabbitMQ
  → good for: task queues, work distribution
  → message acknowledged after processing
  → dead letter queues for failed messages
  → use for: emails, notifications, reports

Kafka
  → good for: event streaming, high throughput
  → messages retained and replayable
  → consumers maintain their own offset
  → use for: audit logs, analytics, microservice events

BullMQ (Redis-based, simpler)
  → good for: job queues in Node.js apps
  → built on Redis
  → retry, delay, priority queues
  → use for: background jobs in single service

Real Examples
  → Order placed → queue → send confirmation email
  → Transaction created → queue → update user balance summary
  → User registered → queue → send welcome email
  → File uploaded → queue → resize and compress image
```

---

### 4.4 API Design Patterns

```
REST Best Practices
  → nouns in URLs, not verbs
    ✓ GET /api/transactions
    ✗ GET /api/getTransactions
  → nested resources for relationships
    GET /api/users/:userId/transactions
  → consistent error responses
  → versioning: /api/v1/, /api/v2/

GraphQL
  → client asks for exactly the data it needs
  → single endpoint /graphql
  → solves over-fetching and under-fetching
  → good for: complex UIs, mobile apps with bandwidth constraints
  → not good for: simple CRUD, file uploads, real-time

gRPC
  → uses Protocol Buffers (binary, faster than JSON)
  → strongly typed contracts
  → excellent for service-to-service communication
  → not for browser clients directly
  → good for: internal microservice communication

WebSockets
  → persistent bidirectional connection
  → server can push data to client without request
  → good for: chat, live notifications, real-time dashboards
  → Socket.io — library that wraps WebSockets

Webhooks
  → your server receives HTTP POST from external service
  → Stripe sends payment events to your /webhooks endpoint
  → always verify webhook signature
  → respond 200 immediately, process async
```

---

### 4.5 Classic System Design Problems

Study and practice designing these from scratch:

```
URL Shortener (bit.ly)
  Concepts: hashing, redirects, caching, analytics
  Key decisions: hash collision handling, custom slugs

Rate Limiter
  Concepts: token bucket, sliding window, Redis atomicity
  Key decisions: per user vs per IP, distributed rate limiting

Notification System
  Concepts: message queues, fan-out, push vs pull
  Key decisions: delivery guarantees, retry strategy

Instagram Feed / Twitter Timeline
  Concepts: fan-out on write vs read, caching feeds
  Key decisions: celebrity problem, eventual consistency

Payment System
  Concepts: idempotency, distributed transactions, audit logs
  Key decisions: exactly-once processing, rollback strategy

Chat System (WhatsApp)
  Concepts: WebSockets, message ordering, offline delivery
  Key decisions: message storage, read receipts

Search Autocomplete (Google)
  Concepts: trie data structure, caching, ranking
  Key decisions: latency requirements, update frequency

Resources
  → System Design Interview Vol 1 and 2 — Alex Xu
  → Designing Data-Intensive Applications — Martin Kleppmann
  → ByteByteGo — YouTube and newsletter
  → Gaurav Sen — YouTube
```

---
---

# PHASE 5 — Microservices
## Month 12 to 20

### Goal
Know when and how to split a system into multiple services. Build and connect them correctly.

---

### 5.1 Monolith First — The Right Starting Point

```
Start with a monolith. Always.

Why not microservices from day one:
  → you do not know your service boundaries yet
  → distributed systems are significantly harder to debug
  → network failures, partial failures, distributed transactions
  → premature splitting creates the wrong boundaries
  → fix: wrong monolith is easy, wrong microservice boundary is painful

When to split from monolith:
  → specific part of the system has very different scaling needs
  → team grows large enough that one codebase causes conflicts
  → specific feature needs a different technology
  → deployment of one feature risks breaking everything else
  → not before this. not earlier.
```

---

### 5.2 Service Boundaries

```
How to find boundaries — Domain Driven Design basics
  → identify business domains
  → each domain owns its data
  → services communicate via APIs, not shared DB

Good boundaries for a fintech app:
  User Service         → registration, login, profile
  Transaction Service  → create, read, categorize transactions
  Notification Service → email, push, SMS
  Report Service       → monthly summaries, exports
  Auth Service         → JWT generation and validation

Signs of wrong boundaries:
  → services sharing the same database table
  → one user action requires synchronous calls to 5 services
  → changing one service always requires changing another
  → services with almost no code in them
```

---

### 5.3 Service Communication

```
Synchronous — REST
  Service A calls Service B and waits for response
  Use when: you need the response to continue processing
  Risk: if B is slow, A is slow. if B is down, A fails.

  Example:
  Transaction Service calls Auth Service to validate token
  Must wait for auth result before proceeding

Synchronous — gRPC
  Same as REST but uses Protocol Buffers
  Faster, strongly typed, better for internal communication
  Use when: performance matters between internal services

Asynchronous — Message Queue (Kafka/RabbitMQ)
  Service A publishes event, does not wait
  Service B consumes event and processes in background
  Use when: B does not need to respond to A
  Benefit: A and B are fully decoupled

  Example:
  Transaction Service publishes TransactionCreated event
  Notification Service consumes it, sends email
  Transaction Service does not know or care about email

Choosing sync vs async:
  Need the result now?          → sync (REST or gRPC)
  Fire and forget?              → async (Kafka/RabbitMQ)
  Multiple services need event? → async (Kafka fan-out)
```

---

### 5.4 Data Management in Microservices

```
Database Per Service
  → each service owns its database
  → no other service queries it directly
  → enforces loose coupling
  → harder: no joins across services, no distributed transactions

Handling Cross-Service Data
  → API composition: call multiple services, combine results
  → event sourcing: rebuild state from events
  → CQRS: separate read and write models

Distributed Transactions — The Hard Problem
  → you cannot use database transactions across services
  → Saga pattern: sequence of local transactions
  → each step publishes event, next step listens
  → compensating transactions on failure (rollback via events)

  Example Saga: Create Order
  1. Order Service creates order (pending)
  2. Publishes OrderCreated event
  3. Payment Service charges card
  4. Publishes PaymentProcessed event
  5. Order Service marks order confirmed
  6. If payment fails → publishes PaymentFailed
  7. Order Service cancels order (compensating transaction)
```

---

### 5.5 Microservice Patterns

```
API Gateway
  → single entry point for all clients
  → handles: auth, rate limiting, routing, cors
  → clients do not know about individual services
  → tools: Kong, AWS API Gateway, custom Express gateway

Circuit Breaker
  → prevents cascade failures
  → if Service B fails repeatedly → stop calling it temporarily
  → return fallback response instead
  → after timeout → try again (half-open state)
  → tools: opossum (Node.js)

Service Discovery
  → services register themselves when they start
  → other services look them up by name not IP
  → IPs change when containers restart
  → tools: Consul, Kubernetes DNS

Idempotency
  → same request processed multiple times = same result
  → critical for payments and order creation
  → use idempotency keys in request headers
  → check if request was already processed before acting
```

---

### Phase 5 Project — fin-ledger Split

```
Split fin-ledger into microservices:

  User Service (Node.js + PostgreSQL)
    → POST /auth/register
    → POST /auth/login
    → GET  /users/me

  Transaction Service (Node.js + MongoDB)
    → POST /transactions
    → GET  /transactions
    → GET  /transactions/:id

  Notification Service (Node.js)
    → listens to Kafka events
    → sends emails on transaction creation

  API Gateway (Express)
    → routes requests to correct service
    → validates JWT
    → rate limiting

  Infrastructure
    → docker-compose runs all services
    → Kafka connects Transaction and Notification services
    → each service has its own database
```

---
---

# PHASE 6 — Advanced DevOps and Infrastructure
## Month 18 to 24

### Goal
Run multiple services reliably at scale. Full observability. Automated everything.

---

### 6.1 Kubernetes

```
What Kubernetes Solves
  → you have 10 microservices, each needs 3 instances = 30 containers
  → manually managing 30 containers is impossible
  → Kubernetes automates: deployment, scaling, recovery

Core Concepts
  Pod
    → smallest unit in Kubernetes
    → one or more containers running together
    → if pod dies, Kubernetes restarts it automatically

  Deployment
    → defines desired state: "run 3 pods of this image"
    → handles rolling updates with zero downtime
    → rollback if new version fails health checks

  Service
    → stable network address for a set of pods
    → pods come and go, Service IP stays constant
    → types: ClusterIP (internal), NodePort, LoadBalancer

  ConfigMap and Secret
    → ConfigMap: non-sensitive configuration
    → Secret: sensitive data (passwords, API keys)
    → injected into pods as environment variables

  Ingress
    → HTTP routing rules into the cluster
    → host-based routing: api.yourapp.com → API Gateway
    → handles TLS termination

Essential kubectl Commands
  kubectl get pods                          → list pods
  kubectl describe pod <name>               → debug pod
  kubectl logs <pod-name> -f                → stream logs
  kubectl apply -f deployment.yaml          → deploy
  kubectl rollout status deployment/api     → check rollout
  kubectl rollout undo deployment/api       → rollback
  kubectl exec -it <pod> -- sh             → shell in pod
  kubectl scale deployment/api --replicas=5 → scale up

When to use Kubernetes
  → multiple microservices to manage
  → need auto-scaling based on traffic
  → need zero-downtime deployments
  → team has DevOps capacity to manage it
  → not for a single service or small team without ops support
```

---

### 6.2 Advanced Monitoring and Observability

```
The Three Pillars of Observability
  Logs     → what happened (Winston → Loki or Elasticsearch)
  Metrics  → how the system is behaving (Prometheus → Grafana)
  Traces   → where time was spent across services (OpenTelemetry → Jaeger/Tempo)

Prometheus + Grafana (Metrics)
  → Prometheus scrapes metrics from your services
  → metrics: request rate, error rate, response time, CPU, memory
  → Grafana visualizes as dashboards
  → set alerts: "if error rate > 1% for 5 minutes → PagerDuty alert"

ELK Stack or Grafana Loki (Logs)
  ELK: Elasticsearch + Logstash + Kibana
    → powerful search, complex queries
    → expensive at scale
  Loki + Grafana
    → simpler, cheaper, label-based querying
    → pairs with Grafana you already use for metrics

OpenTelemetry (Distributed Tracing)
  → instruments your code automatically
  → tracks a request as it flows through multiple services
  → shows exactly where time is spent
  → Jaeger or Grafana Tempo as the UI
  → this is the industrial-grade version of your correlationId

SLI, SLO, SLA
  SLI (Service Level Indicator)
    → actual measurement: 99.5% requests succeed, 120ms p99 latency
  SLO (Service Level Objective)
    → target you set: 99.9% success rate, <200ms p99
  SLA (Service Level Agreement)
    → contract with customer: "we guarantee 99.9% uptime"
  Error Budget
    → 99.9% uptime = 8.7 hours downtime allowed per year
    → when budget is spent, stop new features, fix reliability

On-Call
  → someone is responsible for production at all times
  → PagerDuty, OpsGenie for alert routing
  → runbooks: written steps for common incidents
  → post-mortems: blameless analysis after incidents
```

---

### 6.3 Infrastructure as Code

```
Why IaC
  → clicking in AWS console is not repeatable
  → IaC: describe infrastructure in code files
  → version controlled, reviewable, reproducible
  → destroy and recreate identical environment anytime

Terraform
  → most widely used IaC tool
  → works with AWS, GCP, Azure and 100+ providers
  → define resources in .tf files
  → terraform plan → see what will change
  → terraform apply → make the changes
  → terraform destroy → tear everything down

What to manage with Terraform
  → EC2 instances and security groups
  → RDS databases
  → S3 buckets
  → Load balancers
  → DNS records
  → everything infrastructure related

Principle: if you cannot recreate your entire infrastructure
from code in under 1 hour, you are not doing IaC properly.
```

---

### Phase 6 Project

```
Deploy microservices from Phase 5 to AWS EKS:
  → Kubernetes manifests for all services
  → Helm charts for environment-specific config
  → Prometheus + Grafana monitoring
  → Loki for log aggregation
  → OpenTelemetry distributed tracing
  → Terraform for all AWS infrastructure
  → Full CI/CD pipeline: code push → tests → build → deploy to EKS
  → Runbook for common failure scenarios
```

---
---

# PHASE 7 — Security Deep Dive
## Month 10 to 16 (overlaps Phase 4 and 5)

### Goal
Build systems that are hard to break, hard to exploit, and safe to run in production.

---

### 7.1 OWASP Top 10 — Must Know All of These

```
1. Broken Access Control
   → user accesses data they should not
   → example: GET /api/transactions/123 returns another user's data
   → fix: always check req.user.id === resource.userId

2. Cryptographic Failures
   → storing plain text passwords
   → using MD5 or SHA1 for passwords (not enough)
   → transmitting sensitive data over HTTP
   → fix: bcrypt for passwords, HTTPS everywhere, encrypt PII at rest

3. Injection
   → SQL Injection: user input passed directly into DB query
   → NoSQL Injection: malicious MongoDB operators in req.body
   → fix: parameterized queries, Zod validation, sanitize inputs

4. Insecure Design
   → no rate limiting on login → brute force possible
   → no account lockout after failed attempts
   → fix: design security in from the start, threat model first

5. Security Misconfiguration
   → default credentials left on databases
   → stack traces sent to client in production
   → debug mode on in production
   → fix: helmet, proper env config, never expose internals

6. Vulnerable and Outdated Components
   → using packages with known CVEs
   → fix: npm audit regularly, dependabot, keep dependencies updated

7. Identification and Authentication Failures
   → weak JWT secrets
   → no token expiry
   → no refresh token rotation
   → fix: strong secrets, short-lived access tokens, rotate refresh tokens

8. Software and Data Integrity Failures
   → auto-updating dependencies without verification
   → CI/CD pipeline without security checks
   → fix: lock package versions, verify signatures, scan in CI

9. Security Logging and Monitoring Failures
   → no logging of failed login attempts
   → no alerts on unusual activity
   → fix: log security events, alert on anomalies

10. Server-Side Request Forgery (SSRF)
    → attacker makes your server call internal services
    → example: user provides URL, your server fetches it
    → fix: validate and whitelist URLs, block internal IP ranges
```

---

### 7.2 Authentication Security Deep Dive

```
Password Security
  → bcrypt with salt rounds 12 minimum
  → never store plain, MD5, SHA1, or SHA256 passwords
  → timing-safe comparison to prevent timing attacks
  → password strength requirements

JWT Security
  → use strong secret (256-bit minimum)
  → short access token expiry (15 minutes)
  → refresh token rotation — issue new refresh token on every use
  → revoke refresh tokens on logout (store in Redis blacklist)
  → never put sensitive data in JWT payload (it is base64, not encrypted)
  → use RS256 (asymmetric) for distributed systems

OAuth2 and OpenID Connect
  → OAuth2 — authorization framework (allow app to act on your behalf)
  → OpenID Connect — authentication layer on top of OAuth2
  → flows: authorization code, client credentials, implicit (avoid)
  → PKCE — required for public clients (mobile, SPA)
  → Social login: Google, GitHub, Facebook — how it works internally

Session vs JWT
  → sessions: state on server (Redis), stateful
  → JWT: state in token, stateless
  → sessions: easy to revoke, need Redis
  → JWT: hard to revoke before expiry, no server state
  → choose based on your revocation requirements
```

---

### 7.3 API Security

```
Input Validation (Defense in Depth)
  → validate type, format, length, range on every field
  → whitelist allowed values (enum validation)
  → strip unknown fields before processing
  → Zod parseStrict() — rejects unknown keys

HTTPS
  → never run API on HTTP in production
  → HSTS header — force HTTPS even if HTTP requested
  → TLS 1.2 minimum, TLS 1.3 preferred
  → certificate pinning for mobile apps

CORS
  → never use wildcard * in production
  → whitelist exact allowed origins
  → be explicit about allowed methods and headers
  → credentials: true requires explicit origin, not wildcard

API Keys
  → hash API keys before storing (like passwords)
  → prefix keys with your service name (fin_live_abc123)
  → scope keys — read-only vs read-write
  → rotate keys, never embed in client-side code

HMAC Request Signing
  → Stripe, AWS use this pattern
  → sender signs request with shared secret
  → receiver verifies signature before processing
  → prevents request tampering and replay attacks
  → include timestamp in signature to prevent replays

Secrets Management
  → never commit secrets to git (ever)
  → use AWS Secrets Manager or HashiCorp Vault
  → rotate secrets regularly (automated)
  → different secrets per environment (dev, staging, prod)
  → audit who accessed what secret and when
```

---

### 7.4 Common Attack Patterns and Defenses

```
Brute Force
  → attacker tries millions of password combinations
  → defense: rate limit login endpoint, account lockout after N failures
  → CAPTCHA on repeated failures, alert on unusual login activity

Credential Stuffing
  → attacker uses leaked passwords from other breaches
  → defense: rate limiting, anomaly detection, MFA

Cross-Site Scripting (XSS)
  → attacker injects script into your page via user input
  → backend defense: sanitize HTML, Content-Security-Policy header
  → never return user input directly without sanitization
  → helmet sets CSP headers automatically

Cross-Site Request Forgery (CSRF)
  → attacker tricks user's browser into making requests to your API
  → defense: SameSite cookies, CSRF tokens
  → stateless JWT APIs are less vulnerable (no cookies by default)

Mass Assignment
  → user sends extra fields in req.body that get saved to DB
  → example: { "role": "admin" } added to registration payload
  → defense: whitelist allowed fields, never spread req.body directly
  → Zod strip() removes unknown fields before saving

Dependency Vulnerabilities
  → npm packages you use may have known CVEs
  → run: npm audit
  → use: Snyk, Dependabot for automated scanning
  → pin exact versions in package-lock.json
```

---

### Phase 7 Project

```
Security audit of fin-ledger:
  → run npm audit, fix all high severity issues
  → add OWASP checks to every route
  → implement refresh token rotation
  → add login attempt rate limiting and lockout
  → verify no stack traces reach client in production
  → add security headers via helmet
  → write tests for authorization — ensure user A cannot access user B data
  → set up Snyk in GitHub Actions to scan on every PR
```

---
---

# PHASE 8 — Real-Time Systems
## Month 14 to 18

### Goal
Build features where data flows instantly — live updates, notifications, collaborative features.

---

### 8.1 WebSockets

```
What WebSockets Solve
  → HTTP: client asks, server responds, connection closes
  → WebSocket: connection stays open, both sides can send anytime
  → use for: chat, live notifications, real-time dashboards

How It Works
  1. Client sends HTTP upgrade request
  2. Server accepts — switches protocol to WebSocket
  3. Connection stays open indefinitely
  4. Either side sends messages at any time
  5. Either side closes connection when done

Socket.io (WebSocket library for Node.js)
  → handles reconnection automatically
  → rooms — broadcast to a group of connections
  → namespaces — separate channels in one connection
  → falls back to long polling if WebSocket blocked

Horizontal Scaling Problem
  → user A connected to Server 1
  → user B connected to Server 2
  → message from A to B — Server 1 does not know about Server 2
  → fix: Redis pub/sub as message bus between servers
  → Socket.io Redis adapter does this automatically

Real Examples
  → Swiggy: live order tracking map
  → Uber: driver location updates every 5 seconds
  → Slack: message delivered instantly
  → Google Docs: see collaborator cursor moving
```

---

### 8.2 Server-Sent Events (SSE)

```
What SSE Is
  → one-way: server pushes to client, client cannot push back
  → simpler than WebSockets
  → built into browsers natively (EventSource API)
  → automatic reconnection built in

When to Use SSE vs WebSocket
  → SSE: server pushes updates, client only reads (notifications, live feeds)
  → WebSocket: both sides send messages (chat, collaborative editing)
  → SSE is simpler to implement and scales better

Implementation in Express
  res.setHeader("Content-Type", "text/event-stream")
  res.setHeader("Cache-Control", "no-cache")
  res.setHeader("Connection", "keep-alive")

  setInterval(() => {
    res.write(`data: ${JSON.stringify({ balance: getBalance() })}\n\n`)
  }, 5000)

Real Examples
  → Live transaction feed on dashboard
  → Stock price updates
  → Build/deploy progress logs streaming
  → Social media notification counter
```

---

### 8.3 Long Polling

```
What It Is
  → client makes HTTP request
  → server holds the request open until data is available
  → server responds, client immediately makes new request
  → simulates real-time over regular HTTP

When to Use
  → environments where WebSockets are blocked (firewalls, proxies)
  → simpler infrastructure requirement
  → Socket.io falls back to this automatically

Problems
  → high server resource usage (holding open connections)
  → latency between events = one full round trip
  → replaced by WebSockets and SSE in most cases
  → understand it for debugging Socket.io fallback behavior
```

---

### Phase 8 Project

```
Add real-time features to fin-ledger:
  → WebSocket connection for live transaction feed
  → SSE for live balance updates on dashboard
  → Rooms — user only receives their own transaction events
  → Scale with Redis adapter (simulate two server instances)
```

---
---

# PHASE 9 — Search Systems
## Month 16 to 20

### Goal
Build fast, relevant search across large datasets. Understand why databases are the wrong tool for search.

---

### 9.1 Why Databases Fail at Search

```
SQL LIKE query problem:
  SELECT * FROM transactions WHERE note LIKE '%food delivery%'

  Problems:
  → full table scan — reads every row
  → no relevance ranking — all matches equal
  → no typo tolerance — "delievry" matches nothing
  → slow on millions of rows
  → cannot search across multiple fields intelligently

What search engines solve:
  → inverted index — fast lookups regardless of dataset size
  → relevance scoring — better matches ranked higher
  → fuzzy matching — "delievry" still finds "delivery"
  → multi-field search — search notes, category, amount simultaneously
  → faceted search — filter by category while searching text
```

---

### 9.2 Elasticsearch Fundamentals

```
Core Concepts
  Index     → equivalent to a database table
  Document  → equivalent to a row (JSON object)
  Field     → equivalent to a column
  Mapping   → schema definition for an index

How Inverted Index Works
  Document 1: "food delivery from Swiggy"
  Document 2: "electricity bill payment"
  Document 3: "food court at mall"

  Inverted index:
  "food"        → [Document 1, Document 3]
  "delivery"    → [Document 1]
  "electricity" → [Document 2]

  Search "food" → instantly returns Doc 1 and Doc 3
  No full scan needed

Key Operations
  → index a document (store it in Elasticsearch)
  → search with query DSL
  → update and delete documents
  → aggregations (count by category, sum by amount)

Query Types
  → match query: full-text search with relevance
  → term query: exact value match (category: "food")
  → range query: amount between 100 and 500
  → bool query: combine multiple queries
  → fuzzy query: typo-tolerant search
  → multi-match: search across multiple fields

Keeping ES in Sync with MongoDB
  → Change Data Capture (CDC) pattern
  → listen to MongoDB change streams
  → on insert/update/delete → sync to Elasticsearch
  → tools: Debezium, custom change stream listener
  → eventual consistency — ES may lag MongoDB by milliseconds

When to Use Elasticsearch
  → full-text search on large datasets
  → log aggregation and analysis (ELK stack)
  → complex filtering with relevance ranking
  → autocomplete and suggestions

When NOT to Use
  → simple filtering on small datasets (DB indexes are fine)
  → primary data store (use as a secondary, read-optimized store)
  → transactional data (no ACID)
```

---

### Phase 9 Project

```
Add search to fin-ledger:
  → Elasticsearch running in Docker
  → Index transactions when created (change stream listener)
  → GET /api/transactions/search?q=food&category=dining
  → Full-text search on transaction notes
  → Filter by category, date range, amount range simultaneously
  → Autocomplete on transaction categories
```

---
---

# PHASE 10 — Performance Engineering
## Month 18 to 22

### Goal
Know why your system is slow. Fix it systematically. Prove it with numbers.

---

### 10.1 Profiling Node.js

```
Why Profiling Matters
  → "my API is slow" is not actionable
  → profiling shows exactly where time is spent
  → fix the right thing, not the first thing you guess

CPU Profiling
  → node --prof server.js          → generate V8 profiler output
  → node --prof-process isolate-*  → process into readable format
  → clinic.js — visual profiler for Node.js
  → 0x — flamegraph generator

Memory Profiling
  → node --inspect → Chrome DevTools memory tab
  → heapdump — snapshot heap at a point in time
  → memwatch-next — detect memory leaks

Common Node.js Performance Issues
  → blocking the event loop with synchronous operations
  → large JSON serialization/deserialization
  → N+1 database queries
  → memory leaks from uncleaned event listeners
  → unoptimized regex in hot paths

Event Loop Monitoring
  → @pm2/io or clinic.js eventloop
  → event loop lag > 100ms = serious problem
  → toobusy-js — reject requests when event loop is lagging
```

---

### 10.2 Load Testing

```
Why Load Test
  → find breaking points before users do
  → know your service's capacity
  → validate that optimizations actually help
  → required before major feature launches at companies

Tools
  k6
    → JavaScript-based load testing
    → define scenarios in code
    → metrics: RPS, latency percentiles, error rate

  Artillery
    → YAML-based, good for HTTP APIs
    → scenarios with think time between requests

  Apache JMeter
    → GUI-based, older but widely used
    → good for complex scenarios

Metrics to Measure
  → RPS (requests per second) — throughput
  → p50, p95, p99 latency — most users experience p95
  → error rate — percentage of failed requests
  → CPU and memory under load

Load Test Scenarios
  → smoke test: 1 user, verify nothing is broken
  → load test: expected production traffic
  → stress test: 2-3x expected traffic, find breaking point
  → spike test: sudden traffic burst
  → soak test: sustained load over hours, find memory leaks
```

---

### 10.3 Database Performance

```
Slow Query Log
  → MongoDB: db.setProfilingLevel(1, { slowms: 100 })
  → PostgreSQL: log_min_duration_statement = 100ms
  → find which queries are slow, then optimize

Query Explain Plans
  → MongoDB: db.collection.find(query).explain("executionStats")
  → PostgreSQL: EXPLAIN ANALYZE SELECT ...
  → look for: COLLSCAN (bad) vs IXSCAN (good)
  → look for: Seq Scan (bad) vs Index Scan (good) in Postgres

Index Strategy
  → index fields used in WHERE, ORDER BY, JOIN
  → compound indexes — field order matters
  → partial indexes — index subset of documents
  → index cardinality — high cardinality fields benefit most

Read Replicas
  → one primary handles writes
  → multiple replicas handle reads
  → read-heavy apps (reports, dashboards) → route to replica
  → reduces load on primary significantly

Connection Pooling Config
  → Mongoose: mongoose.connect(uri, { maxPoolSize: 10 })
  → too few connections → requests queue up
  → too many connections → database gets overwhelmed
  → right size: benchmark under load
```

---

### 10.4 Network and Response Performance

```
Response Compression
  → gzip or brotli compresses response body
  → reduces payload size by 60-80%
  → compression middleware in Express
  → do not compress already-compressed formats (images, video)

HTTP/2
  → multiplexing — multiple requests over one connection
  → eliminates head-of-line blocking
  → server push — send resources before client asks
  → requires HTTPS

Payload Optimization
  → return only fields the client needs
  → avoid sending large nested objects
  → pagination — never return all records
  → sparse fieldsets: ?fields=id,amount,type

CDN for Static Assets
  → images, PDFs, JS bundles — serve from CDN, not your server
  → CDN node near user = fast delivery
  → your server freed up for API requests only

Caching HTTP Responses
  → Cache-Control headers — browser and CDN caching
  → ETag — conditional requests, 304 Not Modified
  → for API: cache GET responses for data that rarely changes
```

---

### Phase 10 Project

```
Performance audit of fin-ledger:
  → load test with k6: find RPS at which p99 > 500ms
  → profile with clinic.js: find top CPU consumers
  → add explain() to all MongoDB queries: verify index usage
  → add compression middleware
  → measure before and after each optimization
  → document results: "before: 200 RPS at p99 450ms, after: 800 RPS at p99 180ms"
```

---
---

# PHASE 11 — Platform Engineering and Developer Experience
## Month 22 to 28 (Staff / Principal Level)

### Goal
Build the systems that other engineers use to build their systems.

---

### 11.1 Shared Libraries and Standards

```
What Platform Engineering Is
  → instead of building one service, you build the foundation
  → other teams use your foundation to build their services
  → you own: logging library, auth middleware, error handling, service template

Why It Matters
  → without it: every team reinvents logging differently
  → with it: consistent logs across 50 services = searchable in Kibana

Internal npm Packages
  → @yourcompany/logger     → standardized Winston wrapper
  → @yourcompany/auth       → JWT middleware for all services
  → @yourcompany/errors     → AppError classes, error codes
  → @yourcompany/health     → /health endpoint standard
  → published to private npm registry (GitHub Packages, Verdaccio)

Service Template
  → new service = clone template = already has:
    → correct folder structure
    → logging configured
    → health check endpoint
    → Dockerfile
    → CI/CD workflow
    → Sentry connected
    → environment variable validation on startup

API Standards
  → company-wide API design guidelines
  → consistent error response shapes
  → consistent pagination format
  → versioning strategy
  → documentation standard (OpenAPI/Swagger)
```

---

### 11.2 Architecture Decision Records (ADRs)

```
What ADRs Are
  → written record of significant technical decisions
  → why was this decision made, what was considered, what was rejected
  → stored in git alongside code
  → future engineers understand why things are the way they are

ADR Format
  Title: Use PostgreSQL instead of MongoDB for user accounts
  Status: Accepted
  Context: User data has complex relationships and requires ACID transactions
  Decision: PostgreSQL for all relational data, MongoDB only for document data
  Consequences: Need to manage two database types, but data integrity guaranteed

Why They Matter at Senior Level
  → decisions made without documentation get forgotten
  → new engineers repeat the same debates
  → ADRs prevent re-litigating settled decisions
  → shows technical leadership and communication
```

---

### 11.3 Technical Communication

```
RFC Process (Request for Comments)
  → propose significant changes before building
  → write a document: problem, proposed solution, alternatives, tradeoffs
  → team reviews and comments
  → decision made with full context
  → used at Google, Facebook, Stripe, Notion

Architecture Diagrams
  → C4 Model: Context, Container, Component, Code
  → tools: Excalidraw, draw.io, Miro, Lucidchart
  → diagrams as code: Mermaid, PlantUML (versioned in git)
  → keep diagrams up to date — stale diagrams mislead

Incident Post-Mortems
  → blameless — never blame individuals
  → timeline of what happened
  → root cause analysis — 5 Whys technique
  → action items to prevent recurrence
  → shared with entire team, learnings distributed

Runbooks
  → step-by-step guides for common operational tasks
  → "how to restart the payment service"
  → "what to do when DB connections are exhausted"
  → "how to roll back a deployment"
  → saves hours during a 3am incident
```

---

### Phase 11 Project

```
Build internal platform for fin-ledger:
  → extract logger into reusable package
  → extract auth middleware into reusable package
  → create service template with all standards baked in
  → write 3 ADRs for major decisions made in fin-ledger
  → write a runbook for: deployment, rollback, DB connection issues
  → create OpenAPI/Swagger documentation for all endpoints
```

---
---

# PHASE 12 — Data Engineering Boundary
## Month 20 to 24 (awareness level, not mastery)

### Goal
Know where backend ends and data engineering begins. Know enough to collaborate and design systems that feed data pipelines.

---

### 12.1 OLTP vs OLAP

```
OLTP — Online Transaction Processing (your backend)
  → individual transactions, user requests
  → reads and writes single records
  → millisecond response time
  → optimized for writes
  → examples: create transaction, get user profile

OLAP — Online Analytical Processing (data engineering)
  → aggregate queries across millions of records
  → "total revenue per category last 6 months"
  → runs in seconds to minutes, not milliseconds
  → optimized for reads on large datasets
  → runs on separate infrastructure from production DB

Why They Must Be Separate
  → running analytics queries on production DB
    → slows down user-facing queries
    → locks tables
    → causes incidents
  → solution: copy data to analytics warehouse, run reports there
```

---

### 12.2 Data Pipeline Basics

```
ETL — Extract, Transform, Load
  Extract   → read data from source (your MongoDB/PostgreSQL)
  Transform → clean, reshape, enrich the data
  Load      → write to data warehouse

Data Warehouse
  → Snowflake, BigQuery (Google), Redshift (AWS)
  → optimized for analytical queries
  → columnar storage — fast aggregations
  → separate from production database

Event Streaming Pipeline
  Your backend publishes events to Kafka
    TransactionCreated { userId, amount, category, timestamp }
    ↓
  Kafka Streams or Flink processes events
    ↓
  Data warehouse (BigQuery/Redshift)
    ↓
  Analytics dashboard (Metabase, Looker, Tableau)
    "Show me all transactions above 10,000 INR in March"

Change Data Capture (CDC)
  → capture every insert/update/delete from your DB
  → stream those changes to data pipeline
  → tools: Debezium (works with MongoDB, PostgreSQL)
  → used for: Elasticsearch sync, data warehouse sync, audit logs

Your Responsibility as Backend Engineer
  → design events with enough data for analytics
  → publish events to Kafka when things happen
  → do NOT run analytics queries on production DB
  → work with data team on event schema design
```

---

### Phase 12 Project

```
Data pipeline for fin-ledger:
  → publish TransactionCreated events to Kafka
  → Kafka consumer writes to a separate analytics collection
  → analytics endpoint reads from analytics collection, not main DB
  → observe: main DB performance unaffected by analytics queries
```

---
---

# The Complete Timeline — Updated

```
Month 1-6      Phase 1     Production grade single service
Month 4-8      Phase 2     Database mastery
Month 6-10     Phase 3     Docker, CI/CD, cloud deploy
Month 8-14     Phase 4     System design thinking
Month 10-16    Phase 7     Security deep dive
Month 12-20    Phase 5     Microservices
Month 14-18    Phase 8     Real-time systems
Month 16-20    Phase 9     Search systems (Elasticsearch)
Month 18-22    Phase 10    Performance engineering
Month 18-24    Phase 6     Kubernetes, advanced infra, observability
Month 20-24    Phase 12    Data engineering boundary
Month 22-28    Phase 11    Platform engineering (Staff/Principal level)
Month 24-30    Phase 13    AI Systems Engineering (Fintech focus)
```

---

```
Month 1-6      Phase 1    Production grade single service
Month 4-8      Phase 2    Database mastery
Month 6-10     Phase 3    Docker, CI/CD, cloud deploy
Month 8-14     Phase 4    System design thinking
Month 12-20    Phase 5    Microservices
Month 18-24    Phase 6    Kubernetes, advanced infra, observability
```

---

# Job Readiness by Phase

```
After Phase 1 + 2
  → Junior Backend Developer
  → Can build and maintain features in an existing service
  → Understands the full request lifecycle

After Phase 1 + 2 + 3
  → Mid-Level Backend Developer
  → Can take a feature from code to production independently
  → Understands deployment, monitoring, debugging in production

After Phase 1 through 4
  → Senior Backend Developer
  → Can design a new service from scratch
  → Makes database and architecture decisions
  → Leads technical discussions

After Phase 1 through 5
  → Senior / Staff Backend Developer
  → Can design and build a multi-service system
  → Understands distributed systems tradeoffs
  → Can lead a team building microservices

After all 6 phases
  → Staff / Principal Backend Engineer
  → Designs large-scale systems end to end
  → Owns reliability, scalability, observability
  → Technical leadership across teams

After Phase 13
  → Backend + Distributed + AI Systems Engineer (Fintech)
  → Builds AI-powered fraud detection pipelines
  → Designs real-time ML decision systems (<100ms)
  → Integrates LLMs into production backend systems
  → Target: Razorpay, Cred, Groww, PhonePe, Stripe
  → Salary range: ₹80-200 LPA
```

---

# The Non-Negotiable Rules

```
Rule 1 — Projects over tutorials
  Watching a video is not learning.
  Building is learning.
  Each phase has a project. Build it completely.

Rule 2 — Do not skip phases
  Microservices before mastering a single service = disaster.
  Kubernetes before Docker = confusion.
  System design before REST API basics = no foundation.

Rule 3 — Deploy everything
  Code that only runs on your laptop does not count.
  Every project must be deployed and accessible on the internet.

Rule 4 — Read errors completely
  Never copy-paste errors into Stack Overflow immediately.
  Read the full error. Understand it. Then search if needed.

Rule 5 — Understand before moving on
  "It works but I do not know why" is not done.
  You must be able to explain every line you write.
```

---

# PHASE 13 — AI Systems Engineering (Fintech Focus)
## Month 24 to 30

### Goal
Build AI-powered systems that make real-time decisions at scale. Fraud detection, risk scoring, intelligent automation — on top of the distributed backend foundation you already built.

---

### 13.1 ML Pipelines for Fraud Detection

```
What fraud detection looks like in production
  → Transaction comes in → score it in <100ms → allow or block
  → Model trained on historical transaction patterns
  → Features: amount, location, time, merchant, user history
  → Output: fraud probability score 0.0 to 1.0

The pipeline
  Transaction Service receives POST /transaction
          ↓
  Publishes event to Kafka
          ↓
  Feature Store lookup (Redis) — user's recent behavior
          ↓
  ML Model inference (Python service or ONNX runtime)
          ↓
  Score returned → allow, flag, or block
          ↓
  Decision logged for model retraining

What to learn
  → Feature engineering — what signals matter for fraud
  → Feature stores — Feast, Redis for real-time features
  → Model serving — FastAPI + ONNX, Triton Inference Server
  → A/B testing models — shadow mode, gradual rollout
  → Model monitoring — data drift, performance degradation
```

---

### 13.2 Vector Databases

```
What problem they solve
  → Traditional DB: exact match queries
  → Vector DB: similarity search
  → "Find transactions similar to this fraud pattern"
  → "Find users with similar spending behavior"

How they work
  → Convert data to embeddings (numerical vectors)
  → Store vectors in specialized index (HNSW, IVF)
  → Query: "find 10 most similar vectors to this one"
  → Returns nearest neighbors in vector space

Tools
  → pgvector   — PostgreSQL extension, simple, good for start
  → Pinecone   — managed, production-grade
  → Weaviate   — open source, self-hosted option
  → Qdrant     — open source, high performance

Use cases in fintech
  → Fraud pattern matching
  → Similar transaction clustering
  → Customer segmentation
  → Anomaly detection
```

---

### 13.3 LLM Integration in Backend Systems

```
What this means in production
  → Not chatbots — intelligent automation in your pipeline
  → Transaction categorization at scale
  → Dispute resolution assistance
  → Intelligent alert summarization for on-call engineers
  → Natural language query interface for analytics

Architecture pattern
  User query: "show me all suspicious transactions last week"
          ↓
  LLM converts to structured query (text → MongoDB query)
          ↓
  Backend executes query
          ↓
  LLM formats results into readable summary

What to learn
  → Anthropic Claude API / OpenAI API integration
  → Prompt engineering for structured outputs
  → RAG — Retrieval Augmented Generation
    (give LLM access to your transaction data)
  → LLM output validation — never trust raw LLM output
  → Cost management — token usage at scale
  → Caching LLM responses — same query, cached result

Tools
  → Anthropic SDK / OpenAI SDK
  → LangChain (orchestration)
  → LlamaIndex (RAG pipelines)
```

---

### 13.4 Real-Time Feature Stores

```
What a feature store is
  → Central repository of ML features
  → Same features used in training AND serving
  → Prevents training/serving skew

Two layers
  Online store  → Redis — low latency, real-time serving
  Offline store → S3 / BigQuery — historical, training data

Example for fraud detection
  Features computed and stored:
    user_txn_count_last_1h    → 3
    user_avg_amount_last_7d   → 2400
    merchant_fraud_rate       → 0.02
    user_new_device           → true

  At inference time:
    Look up these features in Redis (<1ms)
    Pass to model
    Get fraud score
    Make decision
    All in <100ms total

Tools
  → Feast (open source feature store)
  → Redis for online serving
  → Apache Kafka for feature computation pipeline
```

---

### 13.5 Kafka → ML Model → Decision in <100ms

```
The complete real-time decision pipeline

POST /api/transaction arrives
          ↓
Validate, authenticate (your middleware pipeline)
          ↓
Publish TransactionCreated event to Kafka
          ↓
Fraud Detection Consumer reads event
          ↓
Fetch real-time features from Redis feature store (<1ms)
          ↓
Call ML model inference service (<10ms)
          ↓
Score: 0.87 (high fraud probability)
          ↓
Publish FraudDetected event to Kafka
          ↓
Transaction Service consumes → blocks transaction
Notification Service consumes → alerts user
Risk Service consumes → updates user risk profile
          ↓
Total time: <100ms
User never noticed the fraud check happened
```

---

### Phase 13 Project

```
Add AI fraud detection to fin-ledger:
  → Train simple fraud detection model (Python, scikit-learn)   
  → Serve model via FastAPI inference endpoint
  → Integrate into transaction pipeline via Kafka
  → Build Redis feature store for user behavior features
  → Add pgvector for similar transaction pattern search
  → LLM-powered transaction categorization via Claude API
  → Shadow mode — run fraud model, log results, don't block yet
  → Gradual rollout — block 1% of flagged transactions, monitor
  → Dashboard showing fraud detection metrics
```

---

# Your Next Action Right Now

```
Open fin-ledger.
Create src/middleware/logger.js.
Build the console.log based logger.
Register it in app.js after correlationId.
Test it with Postman.
See the logs in your terminal.

That is it. One step.
Everything in this roadmap is built on top of that one step.
```
