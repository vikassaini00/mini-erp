//src/lib/actions/students/index.ts
// This file serves as the single entry point for ALL server actions.

// Student-Related Actions
export * from './student-admin-actions';
export * from './student-teacher-actions';
export * from './hpc-actions';

// Other Actions

export { getStudentProfileForTeacher } from './student-teacher-actions'
export { saveStudentHpcObservationAction } from './hpc-actions'
export { getStudentRosterForClass } from './student-admin-actions';
// ... export from any other action files you have