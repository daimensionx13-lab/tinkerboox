import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Book {
    id: string;
    title: string;
    content: Array<string>;
    subject: string;
    contentType: string;
    description: string;
    resourceUrl: string;
    totalPages: bigint;
    standard: string;
}
export interface StudentProfile {
    verified: boolean;
    name: string;
    mobileNumber: string;
    email: string;
    standard: string;
    schoolName: string;
}
export interface ReadingProgress {
    bookId: string;
    currentPage: bigint;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface TeacherProfile {
    verified: boolean;
    name: string;
    mobileNumber: string;
    email: string;
    schoolName: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBook(book: Book): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    generateOTP(mobileNumber: string): Promise<string>;
    getAllBooks(): Promise<Array<Book>>;
    getBook(bookId: string): Promise<Book>;
    getBookPage(bookId: string, pageNumber: bigint): Promise<string>;
    getBooksByStandard(standard: string): Promise<Array<Book>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getReadingProgress(bookId: string): Promise<ReadingProgress>;
    getStudentProfile(): Promise<StudentProfile>;
    getTeacherProfile(): Promise<TeacherProfile>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerStudent(name: string, schoolName: string, standard: string, email: string, mobileNumber: string): Promise<void>;
    registerTeacher(name: string, schoolName: string, email: string, mobileNumber: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    trackReadingProgress(bookId: string, currentPage: bigint): Promise<void>;
    verifyOTP(mobileNumber: string, otp: string): Promise<boolean>;
}
