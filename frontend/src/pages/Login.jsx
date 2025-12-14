import { useState, useContext } from "react";
// Import the context we created in the previous step
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
// Toast for nice notifications
import toast from "react-hot-toast";

const Login = () => {
  // Local state for the form inputs
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Access the global login function from our AuthContext
  const { login } = useContext(AuthContext);

  // Hook to redirect user after login
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page reload

    // Call the login function from AuthContext
    const result = await login(username, password);

    if (result.success) {
      toast.success("Welcome back!");
      navigate("/"); // Redirect to the Dashboard (Home)
    } else {
      toast.error(result.message); // Show error message from backend
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-slate-100">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl shadow-sm">
            <i className="ph ph-graduation-cap"></i>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            Admin Login
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Sign in to manage the school
          </p>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Username
            </label>
            <div className="relative">
              <i className="ph ph-user absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
              <input
                type="text"
                required
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder-gray-400"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <i className="ph ph-lock-key absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
              <input
                type="password"
                required
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder-gray-400"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-lg shadow-blue-600/20 cursor-pointer"
          >
            Sign In
          </button>
        </form>

        {/* Footer / Hint */}
        <div className="mt-6 text-center text-xs text-gray-400">
          Protected System for Authorized Personnel Only
        </div>
      </div>
    </div>
  );
};

export default Login;
