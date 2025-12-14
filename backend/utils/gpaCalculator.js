/**
 * Calculates Grade and Grade Point based on NEB percentage intervals.
 * @param {number} obtainedMarks - Marks obtained by student
 * @param {number} totalMarks - Max marks for that paper
 * @returns {Object} { grade: string, point: number }
 */
const getGradeDetails = (obtainedMarks, totalMarks) => {
  if (!totalMarks || totalMarks === 0) return { grade: "NG", point: 0 };

  // Calculate percentage
  const percentage = (obtainedMarks / totalMarks) * 100;

  if (percentage >= 90) return { grade: "A+", point: 4.0 };
  if (percentage >= 80) return { grade: "A", point: 3.6 };
  if (percentage >= 70) return { grade: "B+", point: 3.2 };
  if (percentage >= 60) return { grade: "B", point: 2.8 };
  if (percentage >= 50) return { grade: "C+", point: 2.4 };
  if (percentage >= 40) return { grade: "C", point: 2.0 };
  if (percentage >= 35) return { grade: "D", point: 1.6 };
  return { grade: "NG", point: 0 };
};

/**
 * Calculates Final GPA for a subject (Theory + Practical combined)
 * Note: Actual NEB calculation is complex; this is a standard weighted average implementation.
 */
const calculateFinalSubjectGrade = (
  theoryObt,
  theoryFull,
  pracObt,
  pracFull
) => {
  const totalObt = (theoryObt || 0) + (pracObt || 0);
  const totalFull = (theoryFull || 0) + (pracFull || 0);

  return getGradeDetails(totalObt, totalFull);
};

module.exports = { getGradeDetails, calculateFinalSubjectGrade };
