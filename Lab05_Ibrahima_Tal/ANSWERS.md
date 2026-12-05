# Lab 5 — UML, Part 1: Class Diagrams

## Step 1

```mermaid
classDiagram
    class Restaurant {
        -name: string
        -address: string
        +getName() string
    }
```

---

## Step 4

### Prediction 1

| Line | Will it be underlined in red? Which symbol in the diagrams of Steps 1 and 3 tells you? | The error message |
|---|---|---|
| (a) | **Yes** — `<<abstract>>` on `MenuItem` indicates it cannot be instantiated directly. | `Cannot create an instance of an abstract class. ts(2511)` |
| (b) | **Yes** — `#` before `category() string` in `MenuItem` and `Dish` indicates `protected` visibility, accessible only inside the class and its subclasses. | `Property 'category' is protected and only accessible within class 'Dish' and its subclasses. ts(2445)` |
| (c) | **Yes** — `-` before `name: string` in `Customer` indicates `private` visibility, accessible only inside `Customer`. | `Property 'name' is private and only accessible within class 'Customer'. ts(2341)` |

---

## Step 5

### Question 1

- **(a) Yes** — `0..*`, at the `Order` end (a customer may place zero or many orders).
- **(b) No** — `1`, at the `Customer` end (each order is placed by exactly one customer).
- **(c) Yes** — `0..*`, at the `OrderLine` end (a menu item can be referred to by zero or many order lines).
- **(d) No** — `1`, at the `MenuItem` end (each order line refers to exactly one menu item).

---

## Step 6

### Question 2

If an order simply stored a `MenuItem[]`, ordering two of the same dish would require duplicating the same `MenuItem` reference in the array, which mixes up distinct line items with quantities and provides no dedicated place to store, update, or subtotal the quantity of each item.

---

## Step 7

### Question 3

An `Order` owns its `OrderLine`s (creating them and controlling their lifetime, so lines cannot exist independently without their order), whereas an `OrderLine` merely references a shared `MenuItem` from the catalog that exists independently of any order.

---

## Step 8

### Question 4

- **(a) No, the code is not wrong.** In UML, a plain association (`Customer "1" -- "0..*" Order`) is bidirectional conceptually, and in code it only needs to be navigated in the direction the application uses; having `Order` hold a `customer: Customer` reference satisfies the link without requiring `Customer` to maintain a redundant `orders` array.
- **(b) Neither is strictly wrong, though they represent different moments in an order's lifecycle** (the diagram describes a valid submitted order with at least one line, while the code constructs an empty order before lines are added). To make them agree, either change the multiplicity on the diagram from `1..*` to `0..*` (`Order "1" *-- "0..*" OrderLine`), or require an initial `(item, quantity)` in the `Order` constructor so an order is never created empty.

---

## Part B diagram

```mermaid
classDiagram
    direction TB
    class Trackable {
        <<interface>>
        +location() string
    }
    class Courier {
        -name: string
        -position: string
        +getName() string
        +moveTo(place: string) void
        +location() string
    }
    class DeliveryBike {
        -plate: string
        -gpsFix: string
        +location() string
    }
    class DeliveryZone {
        -name: string
        -couriers: Courier[]
        +getName() string
        +addCourier(courier: Courier) void
        +removeCourier(courier: Courier) boolean
        +firstAvailable() Courier | undefined
    }
    class Dispatcher {
        +assign(orderRef: string, zone: DeliveryZone) string | undefined
    }
    Trackable <|.. Courier
    Trackable <|.. DeliveryBike
    DeliveryZone "0..*" o-- "0..*" Courier : groups
    Dispatcher ..> DeliveryZone : uses
    Dispatcher ..> Courier : uses
```

---

## Step 10

### Prediction 2

```text
Moussa
undefined Moussa Médina
```

### Question 5

The lines `plateau.removeCourier(moussa);` followed by `medina.addCourier(moussa);` prove that composition (a filled diamond) is wrong: `moussa` was created outside any zone, survives being removed from `plateau`, and is added to `medina`, showing that couriers have an independent lifecycle rather than being exclusively owned parts of a zone.

---

## Step 11

### Question 6

`Dispatcher` would need a **field** (attribute) holding a `DeliveryZone` reference (for example, `private zone: DeliveryZone;` or `private zones: DeliveryZone[]`), rather than merely receiving `zone` as a temporary parameter in `assign()`.

---

## Step 12

### Question 7

| Relationship | Line number in `dispatch.ts` | That line of code |
|---|---|---|
| `Courier` realizes `Trackable` | 5 | `class Courier implements Trackable {` |
| `DeliveryBike` realizes `Trackable` | 27 | `class DeliveryBike implements Trackable {` |
| `DeliveryZone` aggregates `Courier` | 43 | `private couriers: Courier[] = [];` |
| `Dispatcher` depends on `DeliveryZone` | 70 | `assign(orderRef: string, zone: DeliveryZone): string | undefined {` |
| `Dispatcher` depends on `Courier` | 71 | `const courier = zone.firstAvailable();` |

---

## Step 13

### Prediction 3

```text
6500 6500
26500 6500
```

### Checkpoint 13

Fatou's total changed from `6500` to `26500` because `copy.addExistingLine(order.getLines()[0])` stored a reference to the exact same `OrderLine` object in memory rather than a copy, so mutating that line through Awa's order mutated Fatou's order as well.

---

## Step 14

### Question 8

The claim that **"each order line belongs to exactly one order, which owns it"** is now false because two orders share the same `OrderLine` instance:

- `getLines()` hands internal parts **out** of the order by returning the raw private `lines` array reference, allowing outside code to access and mutate `OrderLine` objects directly.
- `addExistingLine(line)` takes an externally owned `OrderLine` part **in**, allowing another order to attach an `OrderLine` that already belongs to someone else.

---

## Step 16

### Question 9

The **is-a test** fails immediately (and **stability** fails as well): a courier is *not* a kind of customer—they have completely different roles and behaviors in the domain, and sharing two fields (`name` and `phone`) is coincidental attribute overlap, not behavioral subtyping. Instead, keep `Customer` and `Courier` as separate classes (or extract a shared `ContactInfo` value object composed into both, or a `Person` base class/interface only if they genuinely share person-level behavior).

---

## Step 17

### Question 10

```mermaid
classDiagram
    direction LR
    class PromoCalculator
    class Order
    PromoCalculator ..> Order : reads

    class Menu
    class MenuSection
    Menu "1" *-- "1..*" MenuSection : contains

    class MenuItem
    MenuSection "0..*" o-- "0..*" MenuItem : lists

    class Restaurant
    class Courier
    Restaurant "0..*" -- "0..*" Courier : works with
```

| # | Relationship | Reason, in one sentence |
|---|---|---|
| 1 | Dependency (`..>`) | `PromoCalculator` temporarily uses an `Order` parameter inside `apply()` without storing a reference to it. |
| 2 | Composition (`*--`) | `Menu` creates and exclusively owns its `MenuSection` parts, which cannot exist meaningfully outside their menu. |
| 3 | Aggregation (`o--`) | `MenuSection` groups `MenuItem`s in a whole–part relationship, while the same `MenuItem` (such as Bissap) can be shared across multiple sections. |
| 4 | Association (`--`) | `Restaurant` and `Courier` have a peer-to-peer many-to-many relationship where neither is a structural part of the other. |

---

## Part E — first draft

```mermaid
classDiagram
    direction TB
    class Vehicle {
        <<abstract>>
        -plateNumber: string
        -seatingCapacity: number
        +insuranceExpiry() Date
    }
    class Minibus {
    }
    class Taxi {
        -farePerKm: number
    }
    class Route {
        -name: string
    }
    class Stop {
        -name: string
    }
    class Driver {
        -name: string
        -licenceNumber: string
        +insuranceExpiry() Date
    }
    class Trip {
        -date: Date
    }
    class Ticket {
        -number: string
        -price: number
    }
    class Insurable {
        <<interface>>
        +insuranceExpiry() Date
    }
    class FareCalculator {
        +computePrice(route: Route, stopsTravelled: number) number
    }

    Vehicle <|-- Minibus
    Vehicle <|-- Taxi
    Insurable <|.. Vehicle
    Insurable <|.. Driver
    Minibus "0..*" --> "1" Route : serves
    Route "0..*" o-- "1..*" Stop : ordered stops
    Trip "0..*" --> "1" Driver : driven by
    Trip "0..*" --> "1" Vehicle : uses
    Trip "0..*" --> "1" Route : follows
    Trip "1" *-- "0..*" Ticket : sells
    FareCalculator ..> Route : uses
```

---

## Part E — final

```mermaid
classDiagram
    direction TB
    class Insurable {
        <<interface>>
        +insuranceExpiry() Date
    }
    class Vehicle {
        <<abstract>>
        -plateNumber: string
        -seatingCapacity: number
        +insuranceExpiry() Date
    }
    class Minibus {
    }
    class Taxi {
        -farePerKm: number
    }
    class Route {
        -name: string
    }
    class Stop {
        -name: string
    }
    class Driver {
        -name: string
        -licenceNumber: string
        +insuranceExpiry() Date
    }
    class Trip {
        -date: Date
    }
    class Ticket {
        -number: string
        -price: number
    }
    class FareCalculator {
        +computePrice(route: Route, stopsTravelled: number) number
    }

    Vehicle <|-- Minibus
    Vehicle <|-- Taxi
    Insurable <|.. Vehicle
    Insurable <|.. Driver
    Minibus "0..*" --> "1" Route : serves
    Route "0..*" o-- "1..*" Stop : ordered stops
    Driver "1" -- "0..*" Trip : makes
    Vehicle "1" -- "0..*" Trip : makes
    Trip "0..*" --> "1" Route : follows
    Trip "1" *-- "0..*" Ticket : sells
    FareCalculator ..> Route : uses
```

---

## Step 22

### Question 11

| Classes | Relationship | Requirement sentence that justifies it |
|---|---|---|
| `Minibus`, `Vehicle` | Generalization | "Each vehicle is either a minibus … or a taxi. There is no such thing as a plain vehicle." |
| `Taxi`, `Vehicle` | Generalization | "Each vehicle is either a minibus … or a taxi. There is no such thing as a plain vehicle." |
| `Vehicle`, `Insurable` | Realization | "Vehicles and drivers must both be able to report `insuranceExpiry(): Date`. They are not the same kind of thing." |
| `Driver`, `Insurable` | Realization | "Vehicles and drivers must both be able to report `insuranceExpiry(): Date`. They are not the same kind of thing." |
| `Minibus`, `Route` | Association | "a minibus (which serves one fixed route)" |
| `Route`, `Stop` | Aggregation | "A route has a name and an ordered list of stops. The same stop, for example Colobane, is used by several routes." |
| `Driver`, `Trip` | Association | "A trip records a date, the driver, the vehicle and the route. A driver makes many trips" |
| `Vehicle`, `Trip` | Association | "A trip records a date, the driver, the vehicle and the route. … and so does a vehicle." |
| `Trip`, `Route` | Association | "A trip records a date, the driver, the vehicle and the route." |
| `Trip`, `Ticket` | Composition | "During a trip, tickets are sold. A ticket has a number and a price, belongs to exactly one trip, and means nothing without it." |
| `FareCalculator`, `Route` | Dependency | "A fare calculator computes a ticket price from a route and a number of stops travelled. It keeps nothing." |

- **(a) Hardest relationship to choose:** Choosing between **aggregation** and **composition** for `Route` and `Stop` was the trickiest decision; the explicit rule *"The same stop, for example Colobane, is used by several routes"* ruled out composition (which requires single ownership) and confirmed aggregation (`o--`).
- **(b) Comparison between first draft and final diagram:**
  1. Changed `Trip --> Driver` and `Trip --> Vehicle` from one-way directed arrows to bidirectional associations (`Driver "1" -- "0..*" Trip` and `Vehicle "1" -- "0..*" Trip`) to directly reflect *"A driver makes many trips, and so does a vehicle"*.
  2. Verified every attribute (`plateNumber`, `seatingCapacity`, `farePerKm`, `name`, `licenceNumber`, `date`, `number`, `price`) appears in exactly one of the nine domain boxes and that `Ticket` is the sole composition (`*--`) while `FareCalculator` is the sole dependency (`..>`).