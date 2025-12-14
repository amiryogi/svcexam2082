const db = require("../config/db");

// Helper: NEB Grading Logic
const calculateSubjectGrade = (
  theoryObt,
  practicalObt,
  theoryFull,
  practicalFull
) => {
  const thObt = parseFloat(theoryObt || 0);
  const prObt = parseFloat(practicalObt || 0);
  const thFull = parseFloat(theoryFull || 75);
  const prFull = parseFloat(practicalFull || 25);

  const totalObtained = thObt + prObt;
  const totalFull = thFull + prFull;

  if (totalFull === 0) return { final_grade: "-", grade_point: 0 };

  const percentage = (totalObtained / totalFull) * 100;

  if (percentage >= 90) return { final_grade: "A+", grade_point: 4.0 };
  if (percentage >= 80) return { final_grade: "A", grade_point: 3.6 };
  if (percentage >= 70) return { final_grade: "B+", grade_point: 3.2 };
  if (percentage >= 60) return { final_grade: "B", grade_point: 2.8 };
  if (percentage >= 50) return { final_grade: "C+", grade_point: 2.4 };
  if (percentage >= 40) return { final_grade: "C", grade_point: 2.0 };
  if (percentage >= 35) return { final_grade: "D", grade_point: 1.6 };
  return { final_grade: "NG", grade_point: 0 };
};

// Helper: GPA Calculation
const calculateGPA = (subjects) => {
  let totalCreditHours = 0;
  let totalWeightedPoints = 0;

  subjects.forEach((sub) => {
    const credit = parseFloat(sub.total_credit_hour || 0);
    const point = parseFloat(sub.grade_point || 0);

    if (credit > 0) {
      totalCreditHours += credit;
      totalWeightedPoints += point * credit;
    }
  });

  if (totalCreditHours === 0) return "0.00";
  return (totalWeightedPoints / totalCreditHours).toFixed(2);
};

// @desc    Get Single Student Gradesheet with Exam Filter
// @route   GET /api/reports/student/:id?exam_id=1
const getStudentGradesheet = async (req, res) => {
  try {
    const studentId = req.params.id;
    const examId = req.query.exam_id;

    if (!examId) {
      return res.status(400).json({ message: "exam_id is required" });
    }

    // 1. Fetch Student Details
    const [students] = await db.query(`SELECT * FROM students WHERE id = ?`, [
      studentId,
    ]);
    if (students.length === 0)
      return res.status(404).json({ message: "Student not found" });
    const student = students[0];

    // 2. Fetch Marks for SPECIFIC EXAM
    const [results] = await db.query(
      `SELECT 
          s.id as subject_id, s.subject_name, s.theory_code, 
          s.theory_credit_hour, s.practical_credit_hour,
          s.theory_full_marks, s.practical_full_marks, 
          m.theory_obtained, m.practical_obtained
       FROM student_subjects ss
       JOIN subjects s ON ss.subject_id = s.id
       LEFT JOIN marks m ON s.id = m.subject_id 
           AND m.student_id = ? 
           AND m.exam_id = ?
       WHERE ss.student_id = ?
       ORDER BY s.subject_name`,
      [studentId, examId, studentId]
    );

    // 3. Process & Calculate Grades
    const formattedSubjects = results.map((row) => {
      const totalCredit =
        parseFloat(row.theory_credit_hour || 0) +
        parseFloat(row.practical_credit_hour || 0);

      const { final_grade, grade_point } = calculateSubjectGrade(
        row.theory_obtained,
        row.practical_obtained,
        row.theory_full_marks,
        row.practical_full_marks
      );

      return {
        subject_code: row.theory_code,
        subject_name: row.subject_name,
        total_credit_hour: totalCredit.toFixed(1),
        theory_obtained: row.theory_obtained,
        practical_obtained: row.practical_obtained,
        final_grade,
        grade_point,
      };
    });

    // 4. Calculate Final GPA
    const gpa = calculateGPA(formattedSubjects);

    res.json({ student, subjects: formattedSubjects, gpa });
  } catch (error) {
    console.error("Report Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Batch Gradesheets with Filters
// @route   GET /api/reports/class/:class_level?exam_id=1&faculty=Science&year=2080
const getClassGradesheets = async (req, res) => {
  try {
    const { class_level } = req.params;
    const { faculty, year, exam_id } = req.query;

    if (!exam_id) {
      return res.status(400).json({ message: "exam_id is required" });
    }

    // 1. Build Query for Students
    let sql = `SELECT id FROM students WHERE class_level = ?`;
    const params = [class_level];

    if (faculty && faculty !== "All") {
      sql += ` AND faculty = ?`;
      params.push(faculty);
    }

    if (year) {
      sql += ` AND enrollment_year = ?`;
      params.push(year);
    }

    sql += ` ORDER BY registration_no ASC`;

    const [students] = await db.query(sql, params);

    if (students.length === 0) {
      return res.json([]);
    }

    const reports = [];

    // 2. Generate Report for Each Student
    for (const st of students) {
      const [studentRows] = await db.query(
        `SELECT * FROM students WHERE id = ?`,
        [st.id]
      );
      const student = studentRows[0];

      const [results] = await db.query(
        `SELECT 
            s.subject_name, s.theory_code, 
            s.theory_credit_hour, s.practical_credit_hour,
            s.theory_full_marks, s.practical_full_marks,
            m.theory_obtained, m.practical_obtained
         FROM student_subjects ss
         JOIN subjects s ON ss.subject_id = s.id
         LEFT JOIN marks m ON s.id = m.subject_id 
             AND m.student_id = ? 
             AND m.exam_id = ?
         WHERE ss.student_id = ?
         ORDER BY s.subject_name`,
        [st.id, exam_id, st.id]
      );

      const subjects = results.map((row) => {
        const totalCredit =
          parseFloat(row.theory_credit_hour || 0) +
          parseFloat(row.practical_credit_hour || 0);
        const { final_grade, grade_point } = calculateSubjectGrade(
          row.theory_obtained,
          row.practical_obtained,
          row.theory_full_marks,
          row.practical_full_marks
        );
        return {
          subject_code: row.theory_code,
          subject_name: row.subject_name,
          total_credit_hour: totalCredit.toFixed(1),
          theory_obtained: row.theory_obtained,
          practical_obtained: row.practical_obtained,
          final_grade,
          grade_point,
        };
      });

      const gpa = calculateGPA(subjects);
      reports.push({ student, subjects, gpa });
    }

    res.json(reports);
  } catch (error) {
    console.error("Bulk Report Error:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudentGradesheet, getClassGradesheets };
