# Lab 7 — UML, Part 3: From Sequence Diagrams to Code

## Step 1

### Question 1

- **(a)** `User` is not an object in the program; it is an **actor** (an external user or caller initiating the interaction).
- **(b)** Messages **3** (`From-->>S: true`), **5** (`To-->>S: true`), and **8** (`S-->>User: transfer`) are return messages.
- **(c)** `Wallet` must have `withdraw(amount)` (message **2**) and `deposit(amount)` (message **4**).
- **(d)** The `transfer` box sits lower because the `Transfer` object did not exist at the beginning of the scenario—it is dynamically created during execution at message 7 (`new Transfer(from, to, 5000)`).
- **(e)** A transfer coordinates two wallets (`from` and `to`) and creates a `Transfer` record; placing that workflow in `TransferService` keeps `Wallet` focused solely on managing its own balance (Single Responsibility Principle) rather than coupling it to transfer records and orchestration logic.

---

## Step 3

### Prediction 1

```text
Moussa → Awa: 50000 FCFA
65000 8000
```

### Question 2

- **(a)** Awa's extra 50,000 FCFA was created out of thin air because `TransferService.transfer()` ignored the `false` returned by `moussa.withdraw(50000)` and went ahead with `awa.deposit(50000)`.
- **(b)** The **refused withdrawal / insufficient funds** scenario is missing, and the boolean return value of **`withdraw`** (message **2**) decides between completing the transfer and aborting it.

---

## Step 4

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant S as service: TransferService
    participant From as from: Wallet
    participant To as to: Wallet
    User->>S: transfer(from, to, 5000)
    S->>From: withdraw(5000)
    From-->>S: accepted?
    alt withdrawal accepted
        S->>To: deposit(5000)
        To-->>S: true
        create participant T as transfer: Transfer
        S->>T: new Transfer(from, to, 5000)
        S-->>User: transfer
    else withdrawal refused
        S-->>User: undefined
    end
```

### Question 3

- **Error message:**
  > `'t1' is possibly 'undefined'. ts(18048)` (and `'t2' is possibly 'undefined'. ts(18048)`)
- **Reason:** Changing the return type of `transfer()` from `Transfer` to `Transfer | undefined` means `t1` and `t2` can now be `undefined` at runtime, so TypeScript's strict null checks forbid calling `.describe()` without optional chaining (`?.`).

---

## Step 5

### Prediction 2

```text
Awa → Moussa: 5000 FCFA
15000 8000
undefined
65000 8000
```

### Question 4

1. `to.deposit(amount)`
2. `from.withdraw(amount)`
3. `new Transfer(from, to, amount)` (only if both succeeded)

- **Comparison with Step 4:** `to.deposit(amount)` moved **before** `from.withdraw(amount)`. When `from.withdraw(50000)` fails and returns `false`, `to.deposit(50000)` has **already credited Awa's wallet** and is never rolled back—bringing back the exact same bug from Step 3 where Awa gains 50,000 FCFA out of thin air.

---

## Step 6

### Prediction 3

```text
2 1000
Water true
Electricity false
Internet true
```

```mermaid
sequenceDiagram
    actor User
    participant P as payer: BillPayer
    participant W as wallet: Wallet
    participant B as bill: Bill
    User->>P: payAll(wallet, bills)
    loop for each bill in bills
        P->>B: getAmount()
        B-->>P: amount
        P->>W: withdraw(amount)
        W-->>P: accepted?
        opt withdrawal accepted
            P->>B: markPaid()
        end
    end
    P-->>User: count
```

### Question 5

- **(a)** I used **`opt`** because there is only one branch (mark the bill as paid when `withdraw` succeeds) and nothing happens in the `else` case.
- **(b)** **No**, because `markPaid()` has return type `void`—the caller (`BillPayer`) does not receive or use any return value from it.

---

## Step 7

### Question 6

| Diagram | Message | Receiver's class | Method in `transfer.ts`, with its return type |
|---|---|---|---|
| Step 4 | `withdraw(5000)` | `Wallet` | `withdraw(amount: number): boolean` |
| Step 4 | `deposit(5000)` | `Wallet` | `deposit(amount: number): boolean` |
| Step 4 | `new Transfer(from, to, 5000)` | `Transfer` | `constructor(from: Wallet, to: Wallet, amount: number)` |
| Step 6 | `getAmount()` | `Bill` | `getAmount(): number` |
| Step 6 | `withdraw(amount)` | `Wallet` | `withdraw(amount: number): boolean` |
| Step 6 | `markPaid()` | `Bill` | `markPaid(): void` |

```mermaid
classDiagram
    direction TB
    class Wallet {
        -owner: string
        -balance: number
        +withdraw(amount: number) boolean
        +deposit(amount: number) boolean
    }
    class Transfer {
        -from: Wallet
        -to: Wallet
        -amount: number
    }
    class TransferService {
        +transfer(from: Wallet, to: Wallet, amount: number) Transfer | undefined
    }
    class Bill {
        -label: string
        -amount: number
        -paid: boolean
        +getAmount() number
        +markPaid() void
    }
    class BillPayer {
        +payAll(wallet: Wallet, bills: Bill[]) number
    }

    Transfer "0..*" --> "1" Wallet : from
    Transfer "0..*" --> "1" Wallet : to
    TransferService ..> Wallet : uses
    TransferService ..> Transfer : creates
    BillPayer ..> Wallet : uses
    BillPayer ..> Bill : uses
```

---

## Part C — first draft

```mermaid
sequenceDiagram
    actor User
    participant S as service: CashOutService
    participant A as agent: Agent
    participant F as fees: FeePolicy
    participant C as customer: Wallet
    participant N as notifier: Notifier
    User->>S: cashOut(customer, agent, amount)
    S->>A: isOpen()
    A-->>S: open?
    break agent is closed
        S-->>User: undefined
    end
    S->>F: calculateFee(amount)
    F-->>S: fee
    S->>C: withdraw(amount + fee)
    C-->>S: accepted?
    break insufficient balance
        S-->>User: undefined
    end
    S->>A: receiveFloat(amount)
    create participant R as receipt: Receipt
    S->>R: new Receipt(customer, agent, amount, fee)
    opt amount >= 100000
        S->>C: getOwner()
        C-->>S: owner
        S-)N: sendSms(owner, amount)
    end
    S-->>User: receipt
```

---

## Part C — final

```mermaid
sequenceDiagram
    actor User
    participant S as service: CashOutService
    participant A as agent: Agent
    participant F as fees: FeePolicy
    participant C as customer: Wallet
    participant N as notifier: Notifier
    User->>S: cashOut(customer, agent, amount)
    S->>A: isOpen()
    A-->>S: open?
    break agent is closed
        S-->>User: undefined
    end
    S->>F: calculateFee(amount)
    F-->>S: fee
    S->>C: withdraw(amount + fee)
    C-->>S: accepted?
    break insufficient balance
        S-->>User: undefined
    end
    S->>A: receiveFloat(amount)
    create participant R as receipt: Receipt
    S->>R: new Receipt(customer, agent, amount, fee)
    opt amount >= 100000
        S->>C: getOwner()
        C-->>S: owner
        S-)N: sendSms(owner, amount)
    end
    S-->>User: receipt
```

---

## Step 10

### Question 7

- **(a) Comparison between first draft and final diagram:**
  1. Checked that `S->>C: getOwner()` is explicitly included inside the `opt amount >= 100000` block before `S-)N: sendSms(owner, amount)`, because `Notifier.sendSms` needs the owner's name string (`"Awa"`) rather than the whole `Wallet` object.
  2. Verified that `create participant R as receipt: Receipt` and `new Receipt(...)` happen **only after** both `break` guards pass, ensuring no receipt is ever created when the agent is closed or the wallet has insufficient funds.

- **(b) Class diagram of `cashout.ts`:**

```mermaid
classDiagram
    direction TB
    class Wallet {
        -owner: string
        -balance: number
        +getOwner() string
        +withdraw(amount: number) boolean
    }
    class Agent {
        -name: string
        -open: boolean
        -float: number
        +isOpen() boolean
        +receiveFloat(amount: number) void
    }
    class FeePolicy {
        +calculateFee(amount: number) number
    }
    class Notifier {
        +sendSms(owner: string, amount: number) void
    }
    class Receipt {
        -customer: Wallet
        -agent: Agent
        -amount: number
        -fee: number
        +describe() string
    }
    class CashOutService {
        -fees: FeePolicy
        -notifier: Notifier
        +cashOut(customer: Wallet, agent: Agent, amount: number) Receipt | undefined
    }

    CashOutService "0..*" --> "1" FeePolicy : fees
    CashOutService "0..*" --> "1" Notifier : notifier
    CashOutService ..> Wallet : uses
    CashOutService ..> Agent : uses
    CashOutService ..> Receipt : creates
    Receipt "0..*" --> "1" Wallet : customer
    Receipt "0..*" --> "1" Agent : agent
```

- **(c) Fourth test line refusal:** On `service.cashOut(awa, kiosk, 50000)` (when Awa only has 28,300 FCFA left), the last message sent before the refusal is **`withdraw(50500)`** (`withdraw(amount + fee)`) sent to `customer: Wallet`, and its return value is **`false`**.