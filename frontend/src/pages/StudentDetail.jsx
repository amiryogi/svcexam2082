import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Edit, Loader2 } from "lucide-react";

const API_BASE_URL = "http://localhost:5000";

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- Auth Header Helper (same logic as EditStudent) ---
  const getAuthHeaders = () => {
    let token = localStorage.getItem("token");

    if (!token) {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          const userObj = JSON.parse(userStr);
          token = userObj.token || userObj.accessToken;
        } catch (e) {
          console.error("Error parsing user from localStorage", e);
        }
      }
    }

    if (token === "undefined" || token === "null") token = null;
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const safeJson = async (response) => {
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    }
    const text = await response.text();
    return { isError: true, message: text };
  };

  // --- Fetch Student Detail ---
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/students/${id}`, {
          headers: getAuthHeaders(),
        });

        if (!res.ok) {
          const err = await safeJson(res);
          throw new Error(err.message || "Failed to load student");
        }

        const data = await safeJson(res);
        setStudent(data);
      } catch (error) {
        console.error(error);
        toast.error(error.message || "Error loading student details");
        navigate("/students");
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (!student) return null;

  const imageUrl = student.image_url
    ? student.image_url.startsWith("http")
      ? student.image_url
      : `${API_BASE_URL}${student.image_url}`
    : null;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Student Details</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/students/edit/${student.id}`)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Edit size={18} /> Edit
          </button>
          <button
            onClick={() => navigate("/students")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={18} /> Back
          </button>
        </div>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Image */}
          <div className="w-full md:w-48 flex-shrink-0">
            <div className="w-40 h-40 rounded-lg overflow-hidden border bg-gray-50">
              <img
                src={
                  imageUrl || "https://via.placeholder.com/150?text=No+Image"
                }
                alt="Student"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Detail
              label="Full Name"
              value={`${student.first_name} ${student.middle_name || ""} ${
                student.last_name
              }`}
            />
            <Detail label="Gender" value={student.gender} />
            <Detail label="DOB (BS)" value={student.dob_bs} />
            <Detail label="Parent's Name" value={student.parent_name} />
            <Detail label="Contact No" value={student.contact_no || "-"} />
            <Detail label="Address" value={student.address || "-"} />
            <Detail
              label="Enrollment Year"
              value={student.enrollment_year || "-"}
            />
            <Detail
              label="Class / Faculty"
              value={`Class ${student.class_level} (${student.faculty})`}
            />
            <Detail label="Section" value={student.section || "-"} />
            <Detail
              label="Registration No"
              value={student.registration_no || "-"}
            />
            <Detail label="Symbol No" value={student.symbol_no || "-"} />
          </div>
        </div>

        {/* Subjects */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            Enrolled Subjects
          </h3>
          {student.subjects && student.subjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {student.subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 border rounded-lg bg-blue-50 border-blue-200"
                >
                  <div className="font-semibold text-blue-800">
                    {sub.subject_name}
                  </div>
                  <div className="text-xs text-blue-600">
                    Code: {sub.theory_code}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No subjects enrolled.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <div className="text-sm text-gray-500">{label}</div>
    <div className="font-medium text-gray-800">{value}</div>
  </div>
);

export default StudentDetail;
