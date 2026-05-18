/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Class {
  id: string;
  name: string;
  division: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  classId: string;
  division: string;
  email?: string;
  phone?: string;
}

export interface Subject {
  id: string;
  name: string;
  maxMarks: number;
  examId: string;
}

export interface Mark {
  subjectId: string;
  marksObtained: number;
}

export interface Exam {
  id: string;
  name: string;
  date: string;
}

export interface Result {
  id: string;
  studentId: string;
  classId: string;
  examId: string;
  academicTerm: string;
  marks: Record<string, number>; // subjectId -> marks
  totalMarks: number;
  maxTotalMarks: number;
  percentage: number;
  rank?: number;
  updatedAt: number;
}
