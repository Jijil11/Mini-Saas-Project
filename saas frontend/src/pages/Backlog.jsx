
import React, { useEffect, useState } from "react";
import { HiUsers, HiPlus } from "react-icons/hi";
import API from "../api/apiClient";
import { useParams } from "react-router-dom";

export default function Backlog() {
  const isAdmin = localStorage.getItem("isAdmin") === "true";
  const { projectId } = useParams();
  const PROJECT_ID = projectId || 1;

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newStory, setNewStory] = useState("");
  const [newFlag, setNewFlag] = useState("");
const [newTags, setNewTags] = useState([]);

  const fetchData = async () => {
    setLoading(true)
    try {
      const [taskRes, projectRes, userRes] = await Promise.all([
        API.get(`/tasks/?project=${PROJECT_ID}`),
        API.get(`/projects/${PROJECT_ID}/`),
        API.get("/users/")
      ]);


     const data = Array.isArray(taskRes.data)
  ? taskRes.data
  : taskRes.data.results || [];

     const backlogTasks = data.filter(
  (t) => 
    (t.status || "")
    .toLowerCase().trim() === "backlog"
);

      setTasks(data);
      setMembers(projectRes.data.members_details || []);
      setAllUsers(userRes.data.results || userRes.data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [PROJECT_ID]);

const handleCreate = async () => {
  if (!newTitle.trim()) return;

  try {
    const res = await API.post("/tasks/", {
      title: newTitle,
      description: newStory,
      status: "backlog",
      project: PROJECT_ID,
       priority: "medium",
  assigned_to: null,
  flag: newFlag || null,
  tags: newTags

    });

    console.log("CREATED:", res.data);

    setShowCreate(false);
    setNewTitle("");
    setNewStory([]);

  await fetchData();

  } catch (err) {
    console.error("Create error:", err);
  }
};
const deleteTask = async (taskId) => {
  try {
    await API.delete(`/tasks/${taskId}/`);
    await fetchData();
  } catch (err) {
    console.error("Delete error:", err);
  }
};

  const handleAssign = async (taskId, userId) => {
    try {
      await API.patch(`/tasks/${taskId}/`, {
        assigned_to: userId || null,
        status: userId ? "todo" : "backlog"
      });
setTimeout(() => {
  fetchData();
}, 500);
    } catch (err) {
      console.error("Assign error:", err);
    }
  };

  const addMemberToProject = async (id) => {
    try {
      const ids = members.map((m) => m.id);

      await API.patch(`/projects/${PROJECT_ID}/`, {
        member_ids: [...ids, id]
      });

      fetchData();
    } catch (err) {
      console.error("Add member error:", err);
    }
  };
  const removeMemberFromProject = async (id) => {
  try {
    await API.post(`/projects/${PROJECT_ID}/remove-member/`, {
      user_id: id
    });

    fetchData();
  } catch (err) {
    console.error("Remove member error:", err);
  }
};

  if (loading) {
    return (
      <div className="grid grid-cols-12 items-center gap-4 bg-white/70 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-emerald-100 hover:shadow-lg hover:-translate-y-[2px] transition-all duration-200">

        
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-[#f5fbf8] min-h-screen">

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-green-800">Backlog</h1>

        <div className="flex gap-3">
          <button
            onClick={() => setShowTeamModal(true)}
            className="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-lg hover:bg-green-200"
          >
            <HiUsers /> Team
          </button>

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700"
          >
            <HiPlus /> New Task
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="bg-white p-4 rounded-xl shadow mb-6 space-y-3 border border-green-100">
          <input
            className="w-full border p-2 rounded"
            placeholder="Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <textarea
            className="w-full border p-2 rounded"
            placeholder="Description"
            value={newStory}
            onChange={(e) => setNewStory(e.target.value)}
          />
          <button
            onClick={handleCreate}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Create
          </button>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
          <p className="text-lg">No tasks in backlog</p>
        </div>
      ) : (

        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex justify-between items-center bg-white p-4 rounded-xl shadow border border-green-100 hover:shadow-md transition"
            >
              <div className="font-medium text-gray-800">
                {task.title}
              </div>
          
{isAdmin && (
  <>
    <select
      className="border px-2 py-1 rounded"
      value={task.assigned_to || ""}
      onChange={(e) =>
        handleAssign(task.id, Number(e.target.value))
      }
    >
      <option value="">Assign</option>
      {members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.username}
        </option>
      ))}
    </select>

    <select
      className="border px-2 py-1 rounded text-xs ml-2"
      value={task.priority || "medium"}
      onChange={async (e) => {
        try {
          await API.patch(`/tasks/${task.id}/`, {
            priority: e.target.value
          });
          setTimeout(() => {
      fetchData();
    }, 500);
        } catch (err) {
          console.error("Priority update error:", err);
        }
      }}
    >
      <option value="low">Low</option>
      <option value="medium">Medium</option>
      <option value="high">High</option>
      <option value="critical">Critical</option>
    </select>
  </>
)}
              {isAdmin && (
      <button
        onClick={() => deleteTask(task.id)}
        className="text-red-500 text-xs hover:text-red-700"
      >
        Delete
      </button>
    )}
            </div>
          ))}
        </div>
      )}

      {showTeamModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <div className="bg-white w-[400px] max-h-[80vh] rounded-xl shadow-lg p-5 overflow-y-auto">

            <h2 className="text-xl font-bold text-green-700 mb-4">
              Team Members
            </h2>

            <div className="space-y-2">
             {members.map((m) => (
  <div
    key={m.id}
    className="flex justify-between items-center bg-green-50 px-3 py-2 rounded"
  >
    <span>{m.username}</span>

    <button
      onClick={() => removeMemberFromProject(m.id)}
      className="text-red-500 text-xs hover:text-red-700"
    >
      Remove
    </button>
  </div>
))}
            </div>
            

            <h3 className="mt-5 mb-2 font-semibold text-gray-700">
              Add Users
            </h3>

            <div className="space-y-2">
              {allUsers
                .filter((u) => !members.find((m) => m.id === u.id))
                .map((u) => (
                  <div
                    key={u.id}
                    className="flex justify-between items-center border p-2 rounded"
                  >
                    <span>{u.username}</span>
                    <button
                      onClick={() => addMemberToProject(u.id)}
                      className="bg-green-600 text-white px-2 py-1 rounded text-sm"
                    >
                      Add
                    </button>
                  </div>
                ))}
            </div>

            <button
              onClick={() => setShowTeamModal(false)}
              className="mt-4 w-full bg-gray-200 py-2 rounded hover:bg-gray-300"
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}