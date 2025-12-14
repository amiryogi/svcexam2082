import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

const Layout = () => {
  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar is fixed width */}
      <Sidebar />

      {/* Main Content Area */}
      {/* ml-64 pushes the content to the right so it's not hidden behind the sidebar */}
      <main className="ml-64 flex-1 flex flex-col h-full overflow-hidden">
        {/* Header (Optional, for now just a spacer or title bar) */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">
            Academic Management
          </h2>
          {/* Add notification bells or date here later */}
        </header>

        {/* The Page Content goes here */}
        <div className="flex-1 overflow-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
