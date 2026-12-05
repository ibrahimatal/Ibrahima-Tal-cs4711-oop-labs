class Course {
  capacity = 30;
  enrolledStudents: string[] = [];
  registrationOpen = true;

  enroll(student: string): boolean {
    if (!this.registrationOpen) {
      return false;
    }
    if (this.enrolledStudents.length >= this.capacity) {
      return false;
    }
    if (this.enrolledStudents.includes(student)) {
      return false;
    }
    this.enrolledStudents.push(student);
    return true;
  }

  closeRegistration(): void {
    this.registrationOpen = false;
  }

  withdraw(student: string): boolean {
    const index = this.enrolledStudents.indexOf(student);
    if (index === -1) {
      return false;
    }
    this.enrolledStudents.splice(index, 1);
    return true;
  }
}

//Usage & Tests
const oop = new Course();
const databases = new Course();

console.log(oop.capacity, databases.capacity);

oop.enroll("Awa");
oop.enroll("Mamadou");
databases.enroll("Fatou");

console.log(oop.enrolledStudents);        
console.log(databases.enrolledStudents);  

console.log(oop.enroll("Awa"));           

console.log(oop.withdraw("Mamadou"));    
console.log(oop.withdraw("Mamadou"));     

oop.closeRegistration();
console.log(oop.enroll("Ousmane"));      