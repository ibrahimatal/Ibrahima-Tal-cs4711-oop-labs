class Course {
  private capacity = 30;
  private enrolledStudents: string[] = [];
  private registrationOpen = true;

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

  getEnrollmentCount(): number {
    return this.enrolledStudents.length;
  }
}

//Tests
const oop = new Course();
const databases = new Course();

oop.enroll("Awa");
oop.enroll("Mamadou");
databases.enroll("Fatou");

console.log("OOP count:", oop.getEnrollmentCount());             
console.log("Databases count:", databases.getEnrollmentCount()); 

console.log(oop.enroll("Awa"));           
console.log(oop.withdraw("Mamadou"));     
console.log(oop.withdraw("Mamadou"));     

oop.closeRegistration();
console.log(oop.enroll("Ousmane"));       