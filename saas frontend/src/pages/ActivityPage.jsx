import React, { useEffect, useState } from "react";
import API from "../api/apiClient";
import { useParams } from "react-router-dom";
import {
  FiCheckCircle,
  FiUser,
  FiMessageCircle,
  FiPaperclip,
} from "react-icons/fi";

export default function ActivityPage() {
  const { projectId } = useParams();

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userFilter, setUserFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  
const fetchActivities = async () => {
  if (!projectId) return;

  try {
    const res = await API.get(`/activities/?project=${projectId}`);
    let data = res.data.results || res.data;

    if (!Array.isArray(data)) return;

    data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    if (userFilter.trim()) {
      data = data.filter((a) =>
        a.user_name?.toLowerCase().includes(userFilter.toLowerCase())
      );
    }

    if (dateFilter) {
      data = data.filter((a) => {
        const activityDate = new Date(a.created_at);
        const selectedDate = new Date(dateFilter);

        return (
          activityDate.getFullYear() === selectedDate.getFullYear() &&
          activityDate.getMonth() === selectedDate.getMonth() &&
          activityDate.getDate() === selectedDate.getDate()
        );
      });
    }

    if (userFilter || dateFilter) {
      setActivities(data);
    } else {
      setActivities((prev) => (data.length ? data : prev));
    }

  } catch (err) {
    console.error("Activity fetch error:", err);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    if (!projectId) return; 

    fetchActivities();

    const interval = setInterval(() => {
      fetchActivities();
    }, 5000);

    return () => clearInterval(interval);
  }, [projectId, userFilter, dateFilter]);
  const getIcon = (action) => {
    switch (action) {
      case "status_changed":
        return <FiCheckCircle className="text-green-500" />;
      case "assignment_changed":
        return <FiUser className="text-blue-500" />;
      case "comment_added":
        return <FiMessageCircle className="text-purple-500" />;
      case "file_uploaded":
        return <FiPaperclip className="text-yellow-500" />;
      default:
        return <FiCheckCircle />;
    }
  };

  const grouped = activities.reduce((acc, item) => {
    const date = new Date(item.created_at).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});

  if (loading) {
    return <div className="p-6 text-emerald-700">Loading activity...</div>;
  }

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <h1 className="text-2xl font-bold text-emerald-800 mb-6">
        Activity Timeline
      </h1>

      <div className="flex gap-3 mb-6">
        <input
          placeholder="Filter by user..."
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          className="px-3 py-1 border rounded text-sm"
        />

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-1 border rounded text-sm"
        />
      </div>

      <div className="relative border-l-2 border-emerald-200 ml-4">
        {Object.keys(grouped).length > 0
          ? Object.entries(grouped).map(([date, items]) => (
              <div key={date} className="mb-6">
                {/* DATE */}
                <div className="ml-2 mb-3 text-xs text-gray-500 font-medium">
                  {date}
                </div>

                {items.map((a) => (
                  <div key={a.id} className="relative mb-4 ml-4">
                    {/* ICON DOT */}
                    <div className="absolute -left-6 top-1 bg-white border-2 border-emerald-400 rounded-full p-1">
                      {getIcon(a.action)}
                    </div>

                    <div className="bg-white p-3 rounded-xl shadow-sm border border-emerald-100 hover:shadow-md transition">
                      <div className="text-sm text-gray-700">
                        <b className="text-emerald-700">{a.user_name}</b>{" "}
                        {a.description}
                      </div>

                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(a.created_at).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))
          : !loading && (
              <div className="text-gray-400 text-sm ml-2">
                No activity found
              </div>
            )}
      </div>
    </div>
  );
}
