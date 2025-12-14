import { useState, useEffect } from "react";
import {
  Printer,
  Search,
  FileText,
  Loader2,
  Users,
  Filter,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const Gradesheet = () => {
  // Mode: 'single' or 'batch'
  const [viewMode, setViewMode] = useState("single");

  // Search State (Single Student)
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);

  // Batch Filter State
  const [batchFaculty, setBatchFaculty] = useState("All");
  const [batchYear, setBatchYear] = useState("");

  // Report Data State
  const [reportData, setReportData] = useState(null); // For Single Student
  const [batchData, setBatchData] = useState([]); // For Class Batch
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredStudents([]);
      return;
    }
    const lower = searchTerm.toLowerCase();
    const results = students.filter(
      (s) =>
        s.first_name.toLowerCase().includes(lower) ||
        (s.registration_no && s.registration_no.includes(lower))
    );
    setFilteredStudents(results);
  }, [searchTerm, students]);

  const loadStudents = async () => {
    try {
      const res = await fetch("/api/students");
      if (!res.ok) throw new Error("Failed to fetch students");
      const data = await res.json();
      setStudents(data);
    } catch (error) {
      console.error(error);
    }
  };

  const generateSingleReport = async (student) => {
    setLoading(true);
    setViewMode("single");
    setSearchTerm(""); // Clear search to hide dropdown
    try {
      const res = await fetch(`/api/reports/student/${student.id}`);
      if (!res.ok) throw new Error("Failed to generate report");

      const data = await res.json();
      setReportData(data);
    } catch (error) {
      toast.error("Failed to generate gradesheet");
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const generateBatchReport = async (classLevel) => {
    const confirmMsg =
      `Generate reports for Class ${classLevel} ` +
      (batchFaculty !== "All" ? `(${batchFaculty}) ` : "") +
      (batchYear ? `Year ${batchYear}` : "") +
      `? This might take a moment.`;

    if (!window.confirm(confirmMsg)) return;

    setLoading(true);
    setViewMode("batch");
    setBatchData([]); // Clear previous
    setReportData(null);

    try {
      // Construct Query Params
      const params = new URLSearchParams();
      if (batchFaculty !== "All") params.append("faculty", batchFaculty);
      if (batchYear) params.append("year", batchYear);

      const res = await fetch(
        `/api/reports/class/${classLevel}?${params.toString()}`
      );

      if (!res.ok) throw new Error("Failed to fetch batch reports");

      const data = await res.json();

      if (data.length === 0) {
        toast.error("No students found matching these criteria");
        setBatchData([]);
      } else {
        setBatchData(data);
        toast.success(`Generated ${data.length} reports`);
      }
    } catch (error) {
      toast.error("Failed to fetch batch reports");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // --- REUSABLE GRADESHEET TEMPLATE ---
  const ReportTemplate = ({ data }) => (
    <div
      className="bg-white p-8 mx-auto shadow-lg print:shadow-none print:w-full print:p-0 print:break-after-page mb-10 print:mb-0"
      style={{ maxWidth: "210mm", minHeight: "297mm" }}
    >
      {/* Header */}
      <div className="text-center mb-6 font-serif">
        <h4 className="text-sm font-bold text-gray-600 uppercase tracking-wide">
          Government of Nepal
        </h4>
        <h2 className="text-2xl font-bold text-black uppercase mt-1">
          National Examination Board
        </h2>
        <p className="text-sm font-medium mt-1">Sanothimi, Bhaktapur</p>

        <div className="my-5">
          <span className="border-2 border-black px-8 py-2 text-xl font-bold uppercase tracking-wider inline-block">
            Grade Sheet
          </span>
        </div>

        <p className="font-bold text-lg uppercase">
          The School Leaving Certificate Examination
        </p>
        <p className="font-bold text-md uppercase mt-1">(Class 11 & 12)</p>
      </div>

      {/* Student Info */}
      <div className="mb-6 text-sm font-bold uppercase leading-relaxed font-mono">
        <div className="flex justify-between border-b border-dotted border-gray-400 pb-1 mb-2">
          <span>
            Name:{" "}
            <span className="font-normal ml-2">
              {data.student.first_name} {data.student.last_name}
            </span>
          </span>
          <span>
            Symbol No:{" "}
            <span className="font-normal ml-2">
              {data.student.symbol_no || "-"}
            </span>
          </span>
        </div>
        <div className="flex justify-between border-b border-dotted border-gray-400 pb-1 mb-2">
          <span>
            DOB:{" "}
            <span className="font-normal ml-2">{data.student.dob_bs} (BS)</span>
          </span>
          <span>
            Reg. No:{" "}
            <span className="font-normal ml-2">
              {data.student.registration_no || "-"}
            </span>
          </span>
        </div>
        <div className="flex justify-between border-b border-dotted border-gray-400 pb-1 mb-2">
          <span>
            School:{" "}
            <span className="font-normal ml-2">
              Mt. Everest Model Secondary School
            </span>
          </span>
          <span>
            Year:{" "}
            <span className="font-normal ml-2">
              {data.student.enrollment_year}
            </span>
          </span>
        </div>
      </div>

      {/* Marks Table */}
      <table className="w-full border-collapse border-2 border-black text-center text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th rowSpan="2" className="border border-black p-2 w-16">
              Code
            </th>
            <th rowSpan="2" className="border border-black p-2 text-left">
              Subject Name
            </th>
            <th rowSpan="2" className="border border-black p-2 w-16">
              Cr. Hr
            </th>
            <th colSpan="2" className="border border-black p-2">
              Grade Obtained
            </th>
            <th rowSpan="2" className="border border-black p-2 w-16">
              Final Grade
            </th>
            <th rowSpan="2" className="border border-black p-2 w-16">
              Grade Point
            </th>
          </tr>
          <tr className="bg-gray-100">
            <th className="border border-black p-1 w-12">TH</th>
            <th className="border border-black p-1 w-12">PR</th>
          </tr>
        </thead>
        <tbody>
          {data.subjects.map((sub, index) => (
            <tr key={index}>
              <td className="border border-black p-2">{sub.subject_code}</td>
              <td className="border border-black p-2 text-left font-semibold">
                {sub.subject_name}
              </td>
              <td className="border border-black p-2">
                {sub.total_credit_hour}
              </td>
              <td className="border border-black p-2">
                {sub.theory_obtained ? "P" : "-"}
              </td>
              <td className="border border-black p-2">
                {sub.practical_obtained ? "P" : "-"}
              </td>
              <td className="border border-black p-2 font-bold">
                {sub.final_grade}
              </td>
              <td className="border border-black p-2">{sub.grade_point}</td>
            </tr>
          ))}
          {/* Fill empty rows to maintain A4 look */}
          {[...Array(Math.max(0, 8 - data.subjects.length))].map((_, i) => (
            <tr key={`empty-${i}`}>
              <td className="border border-black p-4">&nbsp;</td>
              <td className="border border-black p-4"></td>
              <td className="border border-black p-4"></td>
              <td className="border border-black p-4"></td>
              <td className="border border-black p-4"></td>
              <td className="border border-black p-4"></td>
              <td className="border border-black p-4"></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-gray-50 font-bold">
            <td
              colSpan="6"
              className="border border-black p-2 text-right uppercase"
            >
              Grade Point Average (GPA):
            </td>
            <td className="border border-black p-2 text-lg">{data.gpa}</td>
          </tr>
        </tfoot>
      </table>

      {/* Footer Signatures */}
      <div className="mt-24 flex justify-between items-end">
        <div className="text-center">
          <p className="mb-2">{new Date().toISOString().split("T")[0]}</p>
          <div className="w-40 border-b-2 border-black"></div>
          <p className="font-bold text-xs mt-1 uppercase">Date of Issue</p>
        </div>
        <div className="text-center">
          <div className="w-40 border-b-2 border-black"></div>
          <p className="font-bold text-xs mt-1 uppercase">School Principal</p>
        </div>
        <div className="text-center">
          <div className="w-40 border-b-2 border-black"></div>
          <p className="font-bold text-xs mt-1 uppercase">
            Controller of Exams
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 print:p-0 print:bg-white">
      {/* --- CONTROLS SECTION (Hidden on Print) --- */}
      <div className="print:hidden max-w-6xl mx-auto space-y-6">
        {/* Header & Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <FileText className="text-blue-600" /> Print Gradesheets
            </h1>
            <p className="text-gray-500 text-sm">
              Generate single or batch reports for printing
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT: Batch Generation Panel */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Users size={16} /> Batch Print (Entire Class)
            </h3>

            <div className="flex flex-wrap gap-3 items-center mb-4">
              {/* Faculty Select */}
              <div className="flex-1 min-w-[140px]">
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  Faculty
                </label>
                <select
                  value={batchFaculty}
                  onChange={(e) => setBatchFaculty(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="All">All Faculties</option>
                  <option value="Science">Science</option>
                  <option value="Management">Management</option>
                  <option value="Humanities">Humanities</option>
                </select>
              </div>

              {/* Year Input */}
              <div className="w-32">
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  Year
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2080"
                  value={batchYear}
                  onChange={(e) => setBatchYear(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => generateBatchReport("11")}
                className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg font-medium hover:bg-blue-100 flex items-center justify-center gap-2 transition"
              >
                Generate Class 11
              </button>
              <button
                onClick={() => generateBatchReport("12")}
                className="flex-1 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg font-medium hover:bg-blue-100 flex items-center justify-center gap-2 transition"
              >
                Generate Class 12
              </button>
            </div>
          </div>

          {/* RIGHT: Single Student Search */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Search size={16} /> Single Student Print
            </h3>

            <div className="relative">
              <div className="relative z-0">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search Name or Reg No..."
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Search Dropdown */}
              {filteredStudents.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 shadow-xl rounded-lg mt-1 z-50 max-h-60 overflow-auto">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => generateSingleReport(student)}
                      className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-0"
                    >
                      <p className="font-bold text-gray-800">
                        {student.first_name} {student.last_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Reg: {student.registration_no || "N/A"} • Class{" "}
                        {student.class_level}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handlePrint}
                disabled={!reportData && batchData.length === 0}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition shadow-sm"
              >
                <Printer size={20} /> Print{" "}
                {batchData.length > 0 ? `All (${batchData.length})` : "Current"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* --- CONTENT SECTION --- */}
      <div className="mt-8">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-600" />
            <p>Generating Reports...</p>
          </div>
        )}

        {/* View Mode: Single */}
        {!loading && viewMode === "single" && reportData && (
          <div className="flex justify-center">
            <ReportTemplate data={reportData} />
          </div>
        )}

        {/* View Mode: Batch */}
        {!loading && viewMode === "batch" && batchData.length > 0 && (
          <div className="print:block">
            {batchData.map((report, idx) => (
              <ReportTemplate key={idx} data={report} />
            ))}
          </div>
        )}

        {!loading && !reportData && batchData.length === 0 && (
          <div className="text-center py-20 text-gray-400 print:hidden bg-white rounded-xl border border-dashed border-gray-300 mx-auto max-w-4xl">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-200" />
            <p className="text-lg font-medium text-gray-500">
              No report generated yet
            </p>
            <p className="text-sm text-gray-400">
              Search for a student or use batch generation above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gradesheet;
