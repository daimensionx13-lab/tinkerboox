import Int "mo:core/Int";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";



actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type Book = {
    id : Text;
    title : Text;
    subject : Text;
    standard : Text;
    description : Text;
    totalPages : Nat;
    content : [Text];
    contentType : Text;
    resourceUrl : Text;
  };

  public type StudentProfile = {
    name : Text;
    schoolName : Text;
    standard : Text;
    email : Text;
    mobileNumber : Text;
    verified : Bool;
  };

  public type TeacherProfile = {
    name : Text;
    schoolName : Text;
    email : Text;
    mobileNumber : Text;
    verified : Bool;
  };

  public type UserProfile = {
    name : Text;
    role : Text;
  };

  public type OTP = {
    mobileNumber : Text;
    code : Text;
    timestamp : Int;
  };

  public type ReadingProgress = {
    bookId : Text;
    currentPage : Nat;
  };

  let students = Map.empty<Principal, StudentProfile>();
  let teachers = Map.empty<Principal, TeacherProfile>();
  let books = Map.empty<Text, Book>();
  let otps = Map.empty<Text, OTP>();
  let readingProgress = Map.empty<Principal, Map.Map<Text, ReadingProgress>>();

  // Helper function to check if user is verified
  private func isUserVerified(caller : Principal) : Bool {
    switch (students.get(caller)) {
      case (?student) { student.verified };
      case (null) {
        switch (teachers.get(caller)) {
          case (?teacher) { teacher.verified };
          case (null) { false };
        };
      };
    };
  };

  // Helper function to get student standard
  private func getStudentStandard(caller : Principal) : ?Text {
    switch (students.get(caller)) {
      case (?student) { ?student.standard };
      case (null) { null };
    };
  };

  // OTP System - No authentication required for generation, but rate limiting would be ideal
  public shared ({ caller }) func generateOTP(mobileNumber : Text) : async Text {
    let otp = (Int.abs(Time.now()) % 900000 + 100000).toText();
    let otpEntry : OTP = {
      mobileNumber;
      code = otp;
      timestamp = Time.now();
    };
    otps.add(mobileNumber, otpEntry);
    otp;
  };

  public shared ({ caller }) func verifyOTP(mobileNumber : Text, otp : Text) : async Bool {
    switch (otps.get(mobileNumber)) {
      case (null) { false };
      case (?storedOtp) {
        if (storedOtp.code == otp) {
          // Mark user as verified
          switch (students.get(caller)) {
            case (?student) {
              let updatedStudent : StudentProfile = {
                name = student.name;
                schoolName = student.schoolName;
                standard = student.standard;
                email = student.email;
                mobileNumber = student.mobileNumber;
                verified = true;
              };
              students.add(caller, updatedStudent);
            };
            case (null) {
              switch (teachers.get(caller)) {
                case (?teacher) {
                  let updatedTeacher : TeacherProfile = {
                    name = teacher.name;
                    schoolName = teacher.schoolName;
                    email = teacher.email;
                    mobileNumber = teacher.mobileNumber;
                    verified = true;
                  };
                  teachers.add(caller, updatedTeacher);
                };
                case (null) {};
              };
            };
          };
          true;
        } else {
          false;
        };
      };
    };
  };

  // Registration - No auth required for initial registration
  public shared ({ caller }) func registerStudent(name : Text, schoolName : Text, standard : Text, email : Text, mobileNumber : Text) : async () {
    if (students.containsKey(caller) or teachers.containsKey(caller)) {
      Runtime.trap("User already registered.");
    };
    let profile : StudentProfile = {
      name;
      schoolName;
      standard;
      email;
      mobileNumber;
      verified = false;
    };
    students.add(caller, profile);
  };

  public shared ({ caller }) func registerTeacher(name : Text, schoolName : Text, email : Text, mobileNumber : Text) : async () {
    if (students.containsKey(caller) or teachers.containsKey(caller)) {
      Runtime.trap("User already registered.");
    };
    let profile : TeacherProfile = {
      name;
      schoolName;
      email;
      mobileNumber;
      verified = false;
    };
    teachers.add(caller, profile);
  };

  // Book Management - No authorization check (frontend passphrase gate handles access control)
  public shared ({ caller }) func addBook(book : Book) : async () {
    books.add(book.id, book);
  };

  // Get single book - requires verification and standard check for students
  public query ({ caller }) func getBook(bookId : Text) : async Book {
    if (not isUserVerified(caller)) {
      Runtime.trap("Unauthorized: User must verify mobile number first");
    };

    switch (books.get(bookId)) {
      case (null) { Runtime.trap("Book not found") };
      case (?book) {
        // Students can only access books for their standard
        switch (students.get(caller)) {
          case (?student) {
            if (student.standard != book.standard) {
              Runtime.trap("Unauthorized: Students can only access books for their registered standard");
            };
          };
          case (null) {
            // Teachers and admins can access any book
            if (not teachers.containsKey(caller) and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: User not registered");
            };
          };
        };
        book;
      };
    };
  };

  // Get books by standard - requires verification
  public query ({ caller }) func getBooksByStandard(standard : Text) : async [Book] {
    if (not isUserVerified(caller)) {
      Runtime.trap("Unauthorized: User must verify mobile number first");
    };

    // Students can only query their own standard
    switch (students.get(caller)) {
      case (?student) {
        if (student.standard != standard) {
          Runtime.trap("Unauthorized: Students can only access books for their registered standard");
        };
      };
      case (null) {
        // Teachers and admins can query any standard
        if (not teachers.containsKey(caller) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: User not registered");
        };
      };
    };

    books.values().toArray().filter(func(book) { book.standard == standard });
  };

  // Get all books - No authorization check (frontend passphrase gate handles access control)
  public query ({ caller }) func getAllBooks() : async [Book] {
    books.values().toArray();
  };

  // Get book page - requires verification and standard check for students
  public query ({ caller }) func getBookPage(bookId : Text, pageNumber : Nat) : async Text {
    if (not isUserVerified(caller)) {
      Runtime.trap("Unauthorized: User must verify mobile number first");
    };

    switch (books.get(bookId)) {
      case (null) { Runtime.trap("Book not found") };
      case (?book) {
        // Students can only access books for their standard
        switch (students.get(caller)) {
          case (?student) {
            if (student.standard != book.standard) {
              Runtime.trap("Unauthorized: Students can only access books for their registered standard");
            };
          };
          case (null) {
            // Teachers and admins can access any book
            if (not teachers.containsKey(caller) and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: User not registered");
            };
          };
        };

        if (pageNumber == 0 or pageNumber > book.totalPages) {
          Runtime.trap("Invalid page number");
        };

        // Pages are 1-indexed for users, but array is 0-indexed
        book.content[pageNumber - 1];
      };
    };
  };

  // Reading Progress - Students only, requires verification
  public shared ({ caller }) func trackReadingProgress(bookId : Text, currentPage : Nat) : async () {
    switch (students.get(caller)) {
      case (null) { Runtime.trap("Unauthorized: Only students can track reading progress") };
      case (?profile) {
        if (not profile.verified) {
          Runtime.trap("Unauthorized: User must verify mobile number first");
        };

        switch (books.get(bookId)) {
          case (null) { Runtime.trap("Book not found") };
          case (?book) {
            // Verify student can access this book
            if (profile.standard != book.standard) {
              Runtime.trap("Unauthorized: Students can only track progress for books in their standard");
            };

            if (currentPage > book.totalPages) { Runtime.trap("Invalid page number") };

            let progress : ReadingProgress = {
              bookId;
              currentPage;
            };
            let userProgress = switch (readingProgress.get(caller)) {
              case (null) {
                let newProgress = Map.empty<Text, ReadingProgress>();
                newProgress;
              };
              case (?existingProgress) { existingProgress };
            };
            userProgress.add(bookId, progress);
            readingProgress.add(caller, userProgress);
          };
        };
      };
    };
  };

  // Get reading progress - Students only, requires verification
  public query ({ caller }) func getReadingProgress(bookId : Text) : async ReadingProgress {
    switch (students.get(caller)) {
      case (null) { Runtime.trap("Unauthorized: Only students have reading progress") };
      case (?profile) {
        if (not profile.verified) {
          Runtime.trap("Unauthorized: User must verify mobile number first");
        };

        switch (readingProgress.get(caller)) {
          case (null) { Runtime.trap("No reading progress found") };
          case (?userProgress) {
            switch (userProgress.get(bookId)) {
              case (null) { Runtime.trap("No reading progress found for this book") };
              case (?progress) { progress };
            };
          };
        };
      };
    };
  };

  // Profile Functions - Own profile access
  public query ({ caller }) func getStudentProfile() : async StudentProfile {
    switch (students.get(caller)) {
      case (null) { Runtime.trap("Student profile not found") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getTeacherProfile() : async TeacherProfile {
    switch (teachers.get(caller)) {
      case (null) { Runtime.trap("Teacher profile not found") };
      case (?profile) { profile };
    };
  };

  // Generic profile functions required by frontend
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    switch (students.get(caller)) {
      case (?student) {
        ?{
          name = student.name;
          role = "Student";
        };
      };
      case (null) {
        switch (teachers.get(caller)) {
          case (?teacher) {
            ?{
              name = teacher.name;
              role = "Teacher";
            };
          };
          case (null) { null };
        };
      };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    // Only admins can view other users' profiles
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };

    switch (students.get(user)) {
      case (?student) {
        ?{
          name = student.name;
          role = "Student";
        };
      };
      case (null) {
        switch (teachers.get(user)) {
          case (?teacher) {
            ?{
              name = teacher.name;
              role = "Teacher";
            };
          };
          case (null) { null };
        };
      };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    // Users can update their own profile name
    switch (students.get(caller)) {
      case (?student) {
        let updatedStudent : StudentProfile = {
          name = profile.name;
          schoolName = student.schoolName;
          standard = student.standard;
          email = student.email;
          mobileNumber = student.mobileNumber;
          verified = student.verified;
        };
        students.add(caller, updatedStudent);
      };
      case (null) {
        switch (teachers.get(caller)) {
          case (?teacher) {
            let updatedTeacher : TeacherProfile = {
              name = profile.name;
              schoolName = teacher.schoolName;
              email = teacher.email;
              mobileNumber = teacher.mobileNumber;
              verified = teacher.verified;
            };
            teachers.add(caller, updatedTeacher);
          };
          case (null) {
            Runtime.trap("User profile not found");
          };
        };
      };
    };
  };

  // System functions
  system func preupgrade() {};
  system func postupgrade() {};
};
