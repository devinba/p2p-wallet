# How To Fill The Blank
# The mental framework that turns any FSD into code

---

## The Problem

You read an FSD. Your mind goes blank.
You see the solution written — "yes, this makes sense."
You rewrite p2p-wallet 10 times — still blank on a new FSD.

This is not a knowledge problem.
This is a translation problem.

You don't yet have the automatic reflex that converts
requirements → models → routes → middleware → code.

This file builds that reflex.

---

## Why Rewrites Alone Don't Fix It

Rewriting p2p-wallet 10 times makes you an expert at p2p-wallet.
A new FSD still feels blank because you memorized the solution,
not the thinking process that created the solution.

Memorizing answers ≠ learning to think.
You need the questions. The same questions. Every time.

---

## The 5 Questions — Use These On Every FSD Forever

```
1. What are the THINGS in this system?
   → Those become models (database collections)

2. What can users DO in this system?
   → Those become routes (API endpoints)

3. Who is allowed to do what?
   → That becomes middleware (authenticate, authorize)

4. What can go wrong?
   → Those become error cases, validations, status codes

5. What operations must never be half-done?
   → Those become database transactions (atomic operations)
```

These 5 questions work for any system.
Payment system. Chat app. Food delivery. Social media.
The questions never change. Only the answers change.

---

## Watch It Work — Apply To P2P Wallet

**FSD says:** "Users register, login, transfer money, admins can freeze accounts"

**Question 1 — What are the THINGS?**
```
Users     → user.model.js
Transfers → transaction.model.js
```

**Question 2 — What can users DO?**
```
Register          → POST /auth/register
Login             → POST /auth/login
Check balance     → GET  /wallet/balance
Transfer money    → POST /wallet/transfer
See history       → GET  /wallet/transactions
Admin: get users  → GET  /admin/users
Admin: freeze     → PATCH /admin/users/:id/freeze
```

**Question 3 — Who is allowed?**
```
Anyone            → /auth routes      (no middleware)
Logged in users   → /wallet routes    (authenticate)
Admins only       → /admin routes     (authenticate + authorize)
```

**Question 4 — What can go wrong?**
```
Register  → email already exists (409)
Login     → wrong password (401)
Transfer  → receiver not found (404)
Transfer  → frozen account (403)
Transfer  → insufficient balance (402)
Transfer  → transfer to yourself (400)
Any route → no token (401), wrong role (403)
```

**Question 5 — What must never be half-done?**
```
Transfer → debit sender + credit receiver + save record
         → must all succeed or all rollback
         → MongoDB session transaction
```

That is the entire system. Built from 5 questions.
Before writing a single line of code.

---

## The 3 Steps To Build The Reflex

**Step 1 — After every rewrite, close the code**
Open a blank paper.
Write the 5 questions.
Answer them for that project from memory.
Not code — just words.
This trains your brain to extract the structure, not the syntax.

**Step 2 — Find a new FSD you've never seen**
Any simple API spec — a todo app, a booking system, anything.
Apply the 5 questions on paper. No code.
Map it to models, routes, middleware.
See if the shape appears.

**Step 3 — Build it**
Then build it. Compare what you designed on paper to what the code needed.
The gap between paper and code shrinks every time you do this.

---

## The Feeling You're Chasing

Right now:
```
FSD → blank → ask Claude → "oh yes this makes sense"
```

After 5-10 projects with this framework:
```
FSD → 5 questions → mental map → code
```

That mental map appearing automatically —
that is the system design interview skill.
That is the "how did he design that so fast" skill.
That is what 10 years of experience looks like compressed.

---

## How This Maps To System Design Rounds

Interviewer: "Design a payment system like UPI."

Without this framework:
→ blank → guess → generic answer → rejected

With this framework:
```
Things?     → User, Wallet, Transaction, Bank Account
Actions?    → register, add money, transfer, check balance
Who?        → authenticated users only, admins for fraud review
Errors?     → insufficient funds, frozen, invalid receiver, network failure
Atomic?     → debit + credit → distributed transaction (Saga pattern)
```

You answer in 60 seconds. Structured. Complete. Confident.
The interviewer sees a senior engineer.

---

## The Projects In Your Roadmap Are Not Just Projects

```
fin-ledger      → learned the middleware pipeline
p2p-wallet      → learned auth, RBAC, atomic transactions
Next project    → new concepts, same 5 questions
...
```

Every project is a rep.
Every rep makes the 5 questions faster.
Every rep shrinks the blank.

By project 5 or 6 — the blank is gone.
A new FSD feels like a familiar problem in a new outfit.

---

## The One Thing To Remember

The blank is not a sign that you don't know enough.
The blank is a sign that you haven't asked the right questions yet.

Ask the 5 questions.
The blank fills itself.
