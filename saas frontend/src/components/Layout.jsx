import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { HiViewGrid, HiClipboardList, HiLogout, HiBell } from "react-icons/hi";
import { Button } from "flowbite-react";
import { LayoutGrid, FolderOpen, BarChart3 } from "lucide-react";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const projectId = location.pathname.split("/")[2];

  const menuItems = [
    { name: "Board", icon: <HiViewGrid />, path: "/dashboard" },
    { name: "Backlog", icon: <HiClipboardList />, path: "/backlog" },
    {
      name: "Activity",
      icon: <HiBell />,
      path: `/dashboard/${projectId}/activity`,
    },
  {
    name: "Analytics",
    icon: <BarChart3 
    />,
    path: `/dashboard/${projectId}/analytics`,
  }
  ];

  return (
    <div className="flex min-h-screen bg-[#F1F5F2] text-slate-800 font-sans">
      <aside className="w-64 border-r border-emerald-100 hidden lg:flex flex-col p-6 h-screen sticky top-0 bg-white shadow-sm">
        <div
          className="flex items-center gap-3 mb-10 cursor-pointer group"
          onClick={() => navigate("/")}
        >
          <div className="bg-emerald-600 p-2 rounded-xl shadow-lg shadow-emerald-200 transition-transform group-hover:scale-110">
            <HiViewGrid className="text-white text-xl" />
          </div>
          <span className="font-bold text-xl text-emerald-900 tracking-tighter">
            Misty Board
          </span>
        </div>

        <nav className="space-y-3 flex-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <div
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 font-medium ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-100"
                    : "text-emerald-800/60 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                <span className={isActive ? "text-white" : "text-emerald-400"}>
                  {item.icon}
                </span>
                {item.name}
              </div>
            );
          })}
        </nav>

       
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 border-b border-emerald-100 flex items-center justify-between px-8 bg-white/70 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="text-[10px] text-emerald-800/50 font-black uppercase tracking-widest">
              Project Alpha /{" "}
              <span className="text-emerald-600">Active Sprint</span>
            </div>
          </div>

          <Button
            size="xs"
            className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-red-50 hover:text-red-600 transition-colors"
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
          >
            <HiLogout className="mr-1" /> Logout
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
