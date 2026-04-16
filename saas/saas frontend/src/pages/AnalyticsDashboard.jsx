import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import API from "../api/apiClient";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function AnalyticsDashboard() {
  const { projectId } = useParams();

  const { data = {}, isLoading } = useQuery({
    queryKey: ["analytics", projectId],
    queryFn: async () => {
      const res = await API.get(`/analytics/${projectId}/`);
      return res.data;
    },
    enabled: !!projectId, // ✅ prevents undefined API call
  });

if (isLoading) {
  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-3 gap-6">
        {[1,2,3].map((i) => (
          <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-xl" />
        ))}
      </div>

      <div className="h-64 bg-gray-200 animate-pulse rounded-xl" />
    </div>
  );
}

  return (
    <div className="p-6 space-y-10">

      {/* 🔥 HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Analytics Dashboard
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Overview of project performance
        </p>
      </div>

      {/* 🔥 KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">Tasks Completed</p>
          <h2 className="text-4xl font-bold text-emerald-600">
            {data.completed_tasks || 0}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">Active Users</p>
          <h2 className="text-4xl font-bold text-blue-600">
            {data.active_users || 0}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition border border-gray-100">
          <p className="text-sm text-gray-500 mb-2">Completion</p>
          <h2 className="text-4xl font-bold text-purple-600">
            {data.completion_percentage || 0}%
          </h2>
        </div>

      </div>

      {/* 🔥 CHART */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800">
            Tasks Completed Over Time
          </h3>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.timeline || []}>
              <CartesianGrid strokeDasharray="4 4" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* EMPTY STATE */}
        {(!data.timeline || data.timeline.length === 0) && (
          <div className="text-center text-gray-400 mt-4 text-sm">
            No activity data available
          </div>
        )}
      </div>

    </div>
  );
}