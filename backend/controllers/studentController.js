const db = require("../config/db");
const NepaliDate = require("nepali-date-converter");

// Helper: Convert BS to AD
const convertBStoAD = (bsDate) => {
  try {
    if (!bsDate) return null;
    const formattedDate = bsDate.replace(/\//g, "-");
    const DateConverter = NepaliDate.default || NepaliDate;
    const nepaliDateObj = new DateConverter(formattedDate);
    const adDate = nepaliDateObj.toJsDate();
    if (isNaN(adDate.getTime())) return null;
    return adDate;
  } catch (error) {
    console.error(`BS to AD Conversion Error:`, error.message);
    return null;
  }
};

const createStudent = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const {
      first_name,
      middle_name,
      last_name,
      registration_no,
      symbol_no,
      gender,
      dob_bs,
      parent_name,
      enrollment_year,
      class_level,
      faculty,
      section,
      address,
      contact_no,
      subject_ids,
    } = req.body;

    const dob_ad = convertBStoAD(dob_bs);
    if (!dob_ad) throw new Error("Invalid BS Date");
    const image_url = req.file
      ? `/uploads/students/${req.file.filename}`
      : null;

    const [result] = await connection.execute(
      `INSERT INTO students (first_name, middle_name, last_name, registration_no, symbol_no, gender, dob_bs, dob_ad, parent_name, enrollment_year, class_level, faculty, section, address, contact_no, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        first_name,
        middle_name,
        last_name,
        registration_no,
        symbol_no,
        gender,
        dob_bs,
        dob_ad,
        parent_name,
        enrollment_year,
        class_level,
        faculty,
        section,
        address,
        contact_no,
        image_url,
      ]
    );

    const newStudentId = result.insertId;

    // Subjects
    if (subject_ids) {
      let subjects = [];
      try {
        subjects =
          typeof subject_ids === "string"
            ? JSON.parse(subject_ids)
            : subject_ids;
      } catch (e) {}
      if (subjects.length > 0) {
        const values = subjects.map((sid) => [
          newStudentId,
          sid,
          enrollment_year,
        ]);
        await connection.query(
          `INSERT INTO student_subjects (student_id, subject_id, academic_year) VALUES ?`,
          [values]
        );
      }
    }

    await connection.commit();
    res
      .status(201)
      .json({ message: "Student created", studentId: newStudentId });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: error.message });
  } finally {
    connection.release();
  }
};

// NOTE: Please ensure you have your full updateStudent code here.
// I am keeping the placeholder structure you provided to avoid overwriting your work.
const updateStudent = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const studentId = req.params.id;

    const {
      first_name,
      middle_name,
      last_name,
      registration_no,
      symbol_no,
      gender,
      dob_bs,
      parent_name,
      enrollment_year,
      class_level,
      faculty,
      section,
      address,
      contact_no,
      subject_ids,
    } = req.body;

    // 1. Calculate AD Date if BS date is provided
    let dob_ad = null;
    if (dob_bs) {
      dob_ad = convertBStoAD(dob_bs);
      if (!dob_ad) throw new Error("Invalid BS Date format");
    }

    // 2. Prepare Update Query
    let updateQuery = `UPDATE students SET 
            first_name=?, middle_name=?, last_name=?, 
            registration_no=?, symbol_no=?, 
            gender=?, dob_bs=?, dob_ad=?, 
            parent_name=?, enrollment_year=?, class_level=?, faculty=?, section=?, 
            address=?, contact_no=?`;

    const params = [
      first_name,
      middle_name,
      last_name,
      registration_no,
      symbol_no,
      gender,
      dob_bs,
      dob_ad,
      parent_name,
      enrollment_year,
      class_level,
      faculty,
      section,
      address,
      contact_no,
    ];

    // Handle Image Update (only if new file uploaded)
    if (req.file) {
      updateQuery += `, image_url=?`;
      params.push(`/uploads/students/${req.file.filename}`);
    }

    updateQuery += ` WHERE id=?`;
    params.push(studentId);

    await connection.execute(updateQuery, params);

    // 3. Update Subjects (Delete old, Insert new)
    // Only update subjects if subject_ids is provided
    if (subject_ids) {
      let subjectsToEnroll = [];
      if (typeof subject_ids === "string") {
        try {
          subjectsToEnroll = JSON.parse(subject_ids);
        } catch (e) {}
      } else if (Array.isArray(subject_ids)) {
        subjectsToEnroll = subject_ids;
      }

      // Remove existing subjects
      await connection.execute(
        `DELETE FROM student_subjects WHERE student_id = ?`,
        [studentId]
      );

      // Add new subjects
      if (subjectsToEnroll.length > 0) {
        const enrollmentValues = subjectsToEnroll.map((subId) => [
          studentId,
          subId,
          enrollment_year,
        ]);
        await connection.query(
          `INSERT INTO student_subjects (student_id, subject_id, academic_year) VALUES ?`,
          [enrollmentValues]
        );
      }
    }

    await connection.commit();
    res.json({ message: "Student updated successfully" });
  } catch (error) {
    await connection.rollback();
    console.error("Update Student Error:", error);
    res.status(500).json({ message: error.message });
  } finally {
    connection.release();
  }
};

const getAllStudents = async (req, res) => {
  try {
    const { class_level, faculty, search } = req.query;
    let sql = `SELECT * FROM students WHERE 1=1`;
    const params = [];
    if (class_level) {
      sql += ` AND class_level = ?`;
      params.push(class_level);
    }
    if (faculty) {
      sql += ` AND faculty = ?`;
      params.push(faculty);
    }
    if (search) {
      sql += ` AND first_name LIKE ?`;
      params.push(`%${search}%`);
    }
    sql += ` ORDER BY created_at DESC`;
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudentById = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM students WHERE id = ?`, [
      req.params.id,
    ]);
    if (rows.length === 0)
      return res.status(404).json({ message: "Student not found" });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- ROBUST DELETE HANDLER ---
const deleteStudent = async (req, res) => {
  const connection = await db.getConnection();
  const studentId = req.params.id;

  console.log(`[BACKEND] Attempting to delete Student ID: ${studentId}`);

  if (!studentId || studentId === "undefined") {
    connection.release();
    return res.status(400).json({ message: "Invalid Student ID provided" });
  }

  try {
    await connection.beginTransaction();

    // 1. Manually clean up dependencies (in case ON DELETE CASCADE is missing)
    // We wrap these in try-catch to ignore errors if the table doesn't exist

    // Delete Subjects
    await connection.execute(
      `DELETE FROM student_subjects WHERE student_id = ?`,
      [studentId]
    );

    // Delete Attendance (If table exists)
    try {
      await connection.execute(`DELETE FROM attendance WHERE student_id = ?`, [
        studentId,
      ]);
    } catch (err) {
      /* Ignore table not found */
    }

    // Delete Marks/Results (If table exists)
    try {
      await connection.execute(`DELETE FROM marks WHERE student_id = ?`, [
        studentId,
      ]);
    } catch (err) {
      /* Ignore table not found */
    }

    // 2. Delete the Student
    const [result] = await connection.execute(
      `DELETE FROM students WHERE id = ?`,
      [studentId]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      console.log(`[BACKEND] Student ID ${studentId} not found in DB.`);
      return res.status(404).json({ message: "Student not found" });
    }

    await connection.commit();
    console.log(`[BACKEND] Successfully deleted Student ID: ${studentId}`);
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    await connection.rollback();
    console.error(`[BACKEND] Delete Transaction Failed:`, error);

    // Check for Foreign Key Constraint failure
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "Cannot delete: Student has related records (e.g., fees, results) that must be deleted first.",
      });
    }

    res.status(500).json({ message: "Database Error: " + error.message });
  } finally {
    connection.release();
  }
};

module.exports = {
  createStudent,
  updateStudent,
  getAllStudents,
  getStudentById,
  deleteStudent,
};
