# Lab 6 — UML, Part 2: Sequence Diagrams (Course Registration)

## Exercise 1

- **(a)** Messages **3**, **5**, and **7** are returns (`C-->>S: true`, `C-->>S: 6`, and `S-->>User: "dropped"`).
- **(b)**
  - `Course` must have `removeStudent(student)` (message **2**) and `getCredits()` (message **4**).
  - `UndergraduateStudent` must have `removeCredits(credits)` (message **6**).
- **(c)** As drawn, `EnrollmentService` still retrieves the course's credits (messages 4–5) and subtracts 6 credits from the student (`removeCredits(6)` in message 6), even though the student was never enrolled. To prevent this, wrap messages **4, 5, and 6** inside an **`opt`** fragment with the guard `[student was enrolled]` (or `[removed == true]`)—or use an **`alt`** fragment where `[removed == true]` runs messages 4–6 and returns `"dropped"`, and `[else]` returns `"not enrolled"`.

---

## Exercise 2

```mermaid
sequenceDiagram
    participant S as service: EnrollmentService
    create participant E as enrollment: Enrollment
    S->>E: new Enrollment(student, course)
    participant P as printer: Printer
    S-)P: printConfirmation(enrollment)
```

- **(a)** The `enrollment` box appears lower because it did not exist at the start of the scenario; it is dynamically created during execution at the moment `new Enrollment(student, course)` is called.
- **(b)** In UML, an asynchronous message (message 2) is drawn with a **solid line** and an **open arrowhead** (`-)` in Mermaid).

---

## Exercise 3

```mermaid
sequenceDiagram
    participant S as service: EnrollmentService
    participant C as course: Course
    participant L as lab: LabSession
    S->>C: hasLab()
    C-->>S: lab?
    opt course has a lab
        S->>L: reserveBench(student)
    end
```

---

## Exercise 4

```mermaid
sequenceDiagram
    actor User
    participant S as service: EnrollmentService
    participant C as course: Course
    participant W as waitlist: Waitlist
    User->>S: enroll(student, course)
    S->>C: hasSeatLeft()
    C-->>S: seatLeft?
    alt seat is left
        S->>C: addStudent(student)
        S-->>User: "enrolled"
    else no seat left
        S->>W: add(student)
        S-->>User: "waitlisted"
    end
```

---

## Exercise 5

```mermaid
sequenceDiagram
    participant T as transcript: Transcript
    participant E as enrollment: Enrollment
    loop for each enrollment
        T->>E: getGrade()
        E-->>T: grade
        T->>E: getCredits()
        E-->>T: credits
    end
```

---

## Exercise 6

```mermaid
sequenceDiagram
    actor User
    participant S as service: EnrollmentService
    participant C as course: Course
    participant St as student: UndergraduateStudent
    User->>S: enroll(student, course)
    S->>C: getPrerequisite()
    C-->>S: prereq
    S->>St: hasPassed(prereq)
    St-->>S: passed?
    break student has not passed prereq
        S-->>User: "missing prerequisite"
    end
    S->>C: isOpen()
    C-->>S: open?
```

---

## Exercise 7

```mermaid
sequenceDiagram
    participant G as grades: GradeService
    participant St as student: Student
    participant A as advisor: Advisor
    par notify student and advisor
        G-)St: notify(grade)
    and
        G-)A: notify(grade)
    end
```

---

## Exercise 8

| Sentence from the requirements | Fragment |
|---|---|
| "For each course in the student's list, …" | `loop` |
| "If the student asked for a printed timetable, also print it." | `opt` |
| "The student pays the fees either by card or by bank transfer." | `alt` |
| "If registration is closed, refuse and stop." | `break` |
| "Email the student and the advisor at the same time." | `par` |

---

## Exercise 9

```mermaid
sequenceDiagram
    actor Registrar
    participant S as service: WaitlistService
    participant C as course: Course
    participant W as waitlist: Waitlist
    Registrar->>S: promote(course, waitlist)
    S->>C: hasSeatLeft()
    C-->>S: seatLeft?
    break no seat left
        S-->>Registrar: undefined
    end
    S->>W: next()
    W-->>S: next
    alt next is undefined
        S-->>Registrar: undefined
    else next is a student
        S->>C: addStudent(next)
        S-->>Registrar: next
    end
```

---

## Exercise 10

```typescript
enrollAll(student: Student, courses: Course[]): number {
  let acceptedCount = 0;
  for (const course of courses) {
    if (course.isOpen()) {
      const credits = course.getCredits();
      if (student.addCredits(credits)) {
        acceptedCount++;
      }
    }
  }
  return acceptedCount;
}
```

---

## Exercise 11

### 1. Mistakes Found

| # | Line of the diagram | What is wrong | Correction |
|---|---|---|---|
| 1 | `create participant E as enrollment: Enrollment` / `S->>E: new Enrollment(student, course)` | The `Enrollment` object is created **before** checking whether the course is open, which wastes an instance when the course is closed. | Move `create participant E as enrollment: Enrollment` and `S->>E: new Enrollment(student, course)` inside the `course is open` branch of the `alt` fragment. |
| 2 | `C->>S: true` | A return message must be drawn with a **dashed** arrow (`-->>`), not a solid synchronous call arrow (`->>`), and should be labeled `open?` since the course could be open or closed. | Replace with `C-->>S: open?`. |
| 3 | `S->>C: seats = seats - 1` | A sequence diagram sends messages (method calls), not direct assignment statements that mutate another object's internal state (breaking encapsulation). | Replace with the method call `S->>C: addStudent(student)`. |

### 2. Corrected Diagram

```mermaid
sequenceDiagram
    actor User
    participant S as service: EnrollmentService
    participant C as course: Course
    User->>S: enroll(student, course)
    S->>C: isOpen()
    C-->>S: open?
    alt course is open
        S->>C: addStudent(student)
        create participant E as enrollment: Enrollment
        S->>E: new Enrollment(student, course)
        S-->>User: enrollment
    else course is closed
        S-->>User: undefined
    end
```