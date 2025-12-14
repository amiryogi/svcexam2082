import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome back, {user?.username} 👋
        </h1>
        <p className="text-gray-500 mt-1">
          Here is what's happening in Grade 11/12 today.
        </p>
      </div>

      {/* Stats Grid (Placeholder for now) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500">
          <p className="text-sm font-medium text-gray-500">Total Students</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">--</h3>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-green-500">
          <p className="text-sm font-medium text-gray-500">Attendance</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">--%</h3>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-purple-500">
          <p className="text-sm font-medium text-gray-500">Upcoming Exams</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">--</h3>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-orange-500">
          <p className="text-sm font-medium text-gray-500">Certificates</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">--</h3>
        </div>
      </div>

      {/* Empty State for Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="ph ph-chart-bar text-2xl text-gray-400"></i>
        </div>
        <h3 className="text-lg font-medium text-gray-800">No Activity Data</h3>
        <p className="text-gray-500 text-sm mt-1">
          We will connect real data in the next step.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
