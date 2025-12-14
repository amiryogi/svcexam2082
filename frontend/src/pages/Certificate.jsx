import { useState, useEffect } from "react";
import { getAllStudents } from "../services/studentService";
import { getCertificate } from "../services/reportService";
import toast from "react-hot-toast";

const Certificate = () => {
  // 1. Search State
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);

  // 2. Report State
  const [reportData, setReportData] = useState(null);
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
        s.registration_no?.includes(lower)
    );
    setFilteredStudents(results);
  }, [searchTerm, students]);

  const loadStudents = async () => {
    try {
      const data = await getAllStudents();
      setStudents(data);
    } catch (error) {
      console.error(error);
    }
  };

  const generateCertificate = async (studentId) => {
    setLoading(true);
    setSearchTerm("");
    try {
      const data = await getCertificate(studentId);
      setReportData(data);
    } catch (error) {
      toast.error("Failed to generate certificate");
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* --- No Print Section: Search Bar --- */}
      <div className="print:hidden space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">
          Character Certificate
        </h1>

        <div className="relative max-w-xl">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search by Name or Reg No..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {reportData && (
              <button
                onClick={handlePrint}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 flex items-center gap-2"
              >
                <i className="ph ph-printer"></i> Print
              </button>
            )}
          </div>

          {filteredStudents.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 shadow-xl rounded-lg mt-1 z-10 max-h-60 overflow-auto">
              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  onClick={() => generateCertificate(student.id)}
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
      </div>

      {/* --- The Certificate Layout --- */}
      {loading && <p className="text-center py-10">Fetching Details...</p>}

      {!loading && reportData && (
        <div
          className="bg-white mx-auto shadow-lg print:shadow-none print:w-full"
          style={{ maxWidth: "297mm", minHeight: "210mm" }}
        >
          <div className="h-full p-8 relative">
            {/* Decorative Border */}
            <div className="border-8 border-double border-blue-900 h-full p-8 relative flex flex-col items-center text-center">
              {/* Corner Decorations */}
              <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-blue-900 m-2"></div>
              <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-blue-900 m-2"></div>
              <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-blue-900 m-2"></div>
              <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-blue-900 m-2"></div>

              {/* Header */}
              <div className="w-full flex justify-between items-center mb-10 px-8 mt-4">
                <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center border border-gray-300">
                  <span className="text-xs text-gray-400">School Logo</span>
                </div>
                <div className="flex-1 px-4">
                  <h1 className="text-5xl font-bold text-red-700 font-serif uppercase tracking-wider mb-2">
                    Mt. Everest Model School
                  </h1>
                  <p className="text-xl font-semibold text-gray-600">
                    Kathmandu, Nepal
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Est. 2045 BS</p>
                </div>
                <div className="w-32 h-40 bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden">
                  {reportData.image ? (
                    <img
                      src={`http://localhost:5000${reportData.image}`}
                      className="w-full h-full object-cover"
                      alt="Student"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">Photo</span>
                  )}
                </div>
              </div>

              {/* Title */}
              <div className="mb-12">
                <span className="bg-blue-900 text-white px-12 py-3 text-2xl font-bold rounded-full uppercase tracking-[0.2em] shadow-lg">
                  Character Certificate
                </span>
              </div>

              {/* Body Content */}
              <div className="w-full px-16 text-left space-y-8 text-xl leading-loose font-serif text-gray-800">
                <p>
                  This is to certify that
                  <span className="font-bold border-b-2 border-dotted border-gray-400 px-4 mx-2 text-2xl text-blue-900">
                    {reportData.name}
                  </span>
                  , son/daughter of
                  <span className="font-bold border-b-2 border-dotted border-gray-400 px-4 mx-2">
                    {reportData.parentName}
                  </span>
                  , a bonafide student of this school has successfully completed
                  the Grade 12 examination conducted by the National Examination
                  Board (NEB).
                </p>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-x-12 gap-y-6 my-8 bg-blue-50 p-8 rounded-xl border border-blue-100 text-lg">
                  <div>
                    <span className="text-gray-500 block text-sm font-sans uppercase font-bold">
                      Date of Birth (B.S.)
                    </span>
                    <span className="font-bold text-xl">
                      {reportData.dobBS}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-sm font-sans uppercase font-bold">
                      Date of Birth (A.D.)
                    </span>
                    <span className="font-bold text-xl">
                      {reportData.dobAD}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-sm font-sans uppercase font-bold">
                      NEB Registration No.
                    </span>
                    <span className="font-mono text-xl">
                      {reportData.regNo || "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-sm font-sans uppercase font-bold">
                      Symbol No.
                    </span>
                    <span className="font-mono text-xl">
                      {reportData.symbolNo || "-"}
                    </span>
                  </div>
                  <div className="col-span-2 border-t border-blue-200 pt-4 mt-2 flex justify-between items-center">
                    <span className="text-gray-500 font-sans uppercase font-bold">
                      Academic Performance (GPA)
                    </span>
                    <span className="font-bold text-3xl text-blue-800">
                      {reportData.gpa}
                    </span>
                  </div>
                </div>

                <p>
                  During their stay in the school, their character was found to
                  be
                  <span className="font-bold text-2xl px-4 italic text-blue-900">
                    "{reportData.character}"
                  </span>
                  .
                </p>

                <p>We wish them all the best for their future endeavors.</p>
              </div>

              {/* Footer */}
              <div className="w-full mt-auto px-16 pb-8 pt-24 flex justify-between items-end">
                <div className="text-center">
                  <p className="mb-2 font-mono text-lg">
                    {new Date().toISOString().split("T")[0]}
                  </p>
                  <div className="w-64 border-b-2 border-gray-800 mb-2"></div>
                  <p className="font-bold text-lg">Date of Issue</p>
                </div>
                <div className="text-center">
                  <div className="w-64 border-b-2 border-gray-800 mb-2"></div>
                  <p className="font-bold text-lg">Principal</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Certificate;
