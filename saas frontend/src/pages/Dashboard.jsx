import React, { useEffect, useState } from "react";
import { Avatar, Badge, Button, Spinner, TextInput } from "flowbite-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { createPortal } from "react-dom";
import API from "../api/apiClient";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";


export default function Dashboard() {
  const { projectId } = useParams();

  const [selectedTask, setSelectedTask] = useState(null);
  const [commentInput, setCommentInput] = useState({});
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");
  const [openSubtasks, setOpenSubtasks] = useState({});
  const [addingSubtask, setAddingSubtask] = useState(false);

  const isAdmin = localStorage.getItem("isAdmin") === "true";
  const [currentUser, setCurrentUser] = useState(
    Number(localStorage.getItem("userId")),
  );
  const [openFlagMenu, setOpenFlagMenu] = useState(null);

  const [fileInput, setFileInput] = useState({});

const { data: tasksData = [], isLoading: tasksLoading } = useQuery({
  queryKey: ["tasks", projectId],
  queryFn: async () => {
    const res = await API.get(`/tasks/?project=${projectId}`);
    return res.data.results || res.data;
  },
});

  const queryClient = useQueryClient();
  const { data: commentsData = [] } = useQuery({
  queryKey: ["comments", selectedTask?.id],
  queryFn: async () => {
    const res = await API.get(`/comments/?task=${selectedTask.id}`);
    return res.data.results || res.data;
  },
  enabled: !!selectedTask,
});

  const toggleSubtask = async (id, value) => {
    try {
      await API.patch(`/subtasks/${id}/`, {
        is_done: value,
      });
    queryClient.invalidateQueries({
  queryKey: ["tasks", projectId],
});
    } catch (err) {
      console.error(err);
    }
  };

  const addSubtask = async (taskId, text) => {
    if (!text.trim() || !taskId) return; 

    try {
      await API.post("/subtasks/", {
        task: Number(taskId), 
        title: text,
      });

      queryClient.invalidateQueries({
  queryKey: ["tasks", projectId],
});
    } catch (err) {
      console.error("Subtask error:", err);
    }
  };
const { data: attachmentsData = [] } = useQuery({
  queryKey: ["attachments", selectedTask?.id],
  queryFn: async () => {
    const res = await API.get(`/attachments/?task=${selectedTask.id}`);
    return res.data.results || res.data;
  },
  enabled: !!selectedTask,
});
 

   
  const updateComment = (commentId) => {
  updateCommentMutation.mutate({
    id: commentId,
    content: editText,
  });
};
const updateCommentMutation = useMutation({
  mutationFn: ({ id, content }) =>
    API.patch(`/comments/${id}/`, { content }),
  onSuccess: () => {
    setEditingCommentId(null);
    setEditText("");
    queryClient.invalidateQueries({
      queryKey: ["comments", selectedTask.id],
    });
  },
});
 

   
  
  const addCommentMutation = useMutation({
  mutationFn: (data) => API.post("/comments/", data),
  onSuccess: () => {
    queryClient.invalidateQueries({
  queryKey: ["comments", selectedTask.id],
});
  },
});
  const addComment = (taskId) => {
  if (!commentInput[taskId]) return;

  addCommentMutation.mutate({
    task: taskId,
    content: commentInput[taskId],
  });

  setCommentInput((prev) => ({
    ...prev,
    [taskId]: "",
  }));
};
const deleteCommentMutation = useMutation({
  mutationFn: (id) => API.delete(`/comments/${id}/`),
  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["comments", selectedTask.id],
    });
  },
});
const deleteComment = (commentId) => {
  deleteCommentMutation.mutate(commentId);
};
  
const uploadMutation = useMutation({
  mutationFn: (formData) =>
    API.post("/attachments/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["attachments", selectedTask.id],
    });
  },
});
  const uploadFile = (taskId) => {
  const file = fileInput[taskId];
  if (!file) return;

  const formData = new FormData();
  formData.append("task", taskId);
  formData.append("file", file);

  uploadMutation.mutate(formData);

  setFileInput((prev) => ({ ...prev, [taskId]: null }));
};

const deleteAttachmentMutation = useMutation({
  mutationFn: (id) => API.delete(`/attachments/${id}/`),
  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["attachments", selectedTask.id],
    });
  },
});
const deleteAttachment = (id) => {
  deleteAttachmentMutation.mutate(id);
};
 
   



  useEffect(() => {
    const closeMenu = () => setOpenFlagMenu(null);
    window.addEventListener("click", closeMenu);

    return () => window.removeEventListener("click", closeMenu);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await API.get("/users/me/");
        setCurrentUser(res.data.id);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUser();
  }, []);
  const updateFlag = async (taskId, value) => {
    try {
      await API.patch(`/tasks/${taskId}/`, {
        flag: value || null,
      });
      setOpenFlagMenu(null);
    queryClient.invalidateQueries({
  queryKey: ["tasks", projectId],
});
    } catch (err) {
      console.error(err);
    }
  };
  const onDragEnd = async (result) => {
    if (!result.destination) return;

    try {
      await API.patch(`/tasks/${result.draggableId}/`, {
        status: result.destination.droppableId,
      });
      queryClient.invalidateQueries({
  queryKey: ["tasks", projectId],
});
    } catch (err) {
      console.error(err);
    }
  };

  if (tasksLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-green-50 via-emerald-50 to-green-100">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-emerald-800 tracking-tight">
          Project #{projectId}
        </h1>

        {isAdmin && (
          <Button
            onClick={async () => {
              const res = await API.get(`/projects/${projectId}/invite_link/`);
              await navigator.clipboard.writeText(res.data.invite_link);
              alert("Invite link copied!");
            }}
            className="p-5 bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50"
          >
            Invite
          </Button>
        )}
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { key: "todo", label: "To Do" },
            { key: "in_progress", label: "In Progress" },
            { key: "done", label: "Done" },
          ].map((col) => {
           const colTasks = tasksData.filter((t) => t.status === col.key);

            return (
              <Droppable droppableId={col.key} key={col.key}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="bg-white/70 backdrop-blur-xl p-4 rounded-2xl shadow-lg border border-emerald-100 min-h-[400px]"
                  >
                    <h3 className="font-semibold mb-3 text-emerald-800">
                      {col.label} ({colTasks.length})
                    </h3>

                    {colTasks.map((task, i) => {
                      const canComment =
                        isAdmin || task.assigned_to === currentUser;

                      return (
                        <Draggable
                          key={task.id}
                          draggableId={task.id.toString()}
                          index={i}
                        >
                          {(provided, snapshot) => {
                            const child = (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={provided.draggableProps.style}
                                className={`mb-3 transition-all duration-200 ${
                                  snapshot.isDragging
                                    ? "scale-105 shadow-2xl rotate-1 z-50"
                                    : ""
                                }`}
                              >
                                <div
                                  onClick={(e) => {
                                    if (e.target.tagName === "INPUT") return;
                                    setSelectedTask(task);
                                  }}
                                >
                                  <h4 className="font-semibold text-gray-800">
                                    {task.title}
                                  </h4>
                                  <div className="flex items-center gap gap-2 mt-1">
                                    <div className="relative">
                                      <span
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (
                                            isAdmin ||
                                            task.assigned_to === currentUser
                                          ) {
                                            setOpenFlagMenu(
                                              openFlagMenu === task.id
                                                ? null
                                                : task.id,
                                            );
                                          }
                                        }}
                                        className={`text-[10px] px-2 py-1 rounded cursor-pointer capitalize transition
hover:scale-105 hover:shadow-sm
      ${
        task.flag === "urgent"
          ? "bg-red-100 text-red-600"
          : task.flag === "blocked"
            ? "bg-gray-200 text-gray-700"
            : task.flag === "review"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-500"
      }`}
                                      >
                                        {task.flag || "no flag"}
                                      </span>

                                      {openFlagMenu === task.id && (
                                        <div className="absolute left-0 top-full z-50 mt-1 w-32 bg-white border rounded-lg shadow-lg text-xs">
                                          <div
                                            onClick={() =>
                                              updateFlag(task.id, "")
                                            }
                                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                          >
                                            No Flag
                                          </div>

                                          <div
                                            onClick={() =>
                                              updateFlag(task.id, "urgent")
                                            }
                                            className="px-3 py-2 hover:bg-red-50 cursor-pointer"
                                          >
                                            Urgent
                                          </div>

                                          <div
                                            onClick={() =>
                                              updateFlag(task.id, "blocked")
                                            }
                                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                          >
                                             Blocked
                                          </div>

                                          <div
                                            onClick={() =>
                                              updateFlag(task.id, "review")
                                            }
                                            className="px-3 py-2 hover:bg-yellow-50 cursor-pointer"
                                          >
                                             Review
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                    {task.tags?.map((tag, i) => (
                                      <span
                                        key={i}
                                        className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full shadow-sm"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="mt-3">
                                    <div
                                      onClick={() =>
                                        setOpenSubtasks((prev) => ({
                                          ...prev,
                                          [task.id]: !prev[task.id],
                                        }))
                                      }
                                      className="flex justify-between items-center cursor-pointer text-xs text-emerald-700 font-medium"
                                    >
                                      <span>
                                        {openSubtasks[task.id] ? "▼" : "▶"}{" "}
                                        Subtasks ({task.subtasks?.length || 0})
                                      </span>

                                      <span className="text-[10px] text-emerald-500">
                                        {task.completion || 0}%
                                      </span>
                                    </div>

                                    <div className="w-full bg-emerald-100 h-1 rounded mt-1">
                                      <div
                                        className={`h-1 rounded transition-all ${
                                          task.completion === 100
                                            ? "bg-green-600"
                                            : task.completion > 50
                                              ? "bg-emerald-500"
                                              : "bg-yellow-400"
                                        }`}
                                        style={{
                                          width: `${task.completion || 0}%`,
                                        }}
                                      />
                                    </div>

                                    {openSubtasks[task.id] && (
                                      <div className="mt-2 space-y-1">
                                        {task.subtasks?.map((sub) => (
                                          <div
                                            key={sub.id}
                                            className="flex items-center gap-2 text-xs bg-emerald-50 px-2 py-1 rounded"
                                          >
                                            <input
                                              type="checkbox"
                                              checked={sub.is_done}
                                              onChange={() =>
                                                toggleSubtask(
                                                  sub.id,
                                                  !sub.is_done,
                                                )
                                              }
                                              className="accent-emerald-500 cursor-pointer"
                                            />

                                            <span
                                              className={`flex-1 ${
                                                sub.is_done
                                                  ? "line-through text-gray-400"
                                                  : ""
                                              }`}
                                            >
                                              {sub.title}
                                            </span>
                                          </div>
                                        ))}

                                        <input
                                          placeholder="+ Add subtask..."
                                          onKeyDown={async (e) => {
                                            if (
                                              e.key === "Enter" &&
                                              !addingSubtask
                                            ) {
                                              setAddingSubtask(true);

                                              await addSubtask(
                                                task.id,
                                                e.target.value,
                                              );
                                              e.target.value = "";

                                              setAddingSubtask(false);
                                            }
                                          }}
                                          className="w-full text-xs border border-emerald-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                                        />
                                      </div>
                                    )}
                                  </div>

                                  <div className="text-xs text-gray-500 mt-1">
                                    {" "}
                                    {task.assigned_to_username || "Unassigned"}
                                  </div>

                                  <div className="mt-2">
                                    <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 shadow-sm">
                                      {task.priority}
                                    </span>
                                  </div>

                                  <div className="flex justify-between mt-3 items-center">
                                    <Badge>TSK-{task.id}</Badge>
                                    <Avatar size="xs" rounded />
                                  </div>

                                </div>
                              </div>
                            );

                            return snapshot.isDragging
                              ? createPortal(child, document.body)
                              : child;
                          }}
                        </Draggable>
                      );
                    })}

                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
      {selectedTask && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[650px] max-h-[85vh] overflow-y-auto rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-emerald-800 mb-2">
              {selectedTask.title}
            </h2>

            <p className="text-sm text-gray-500 mb-4">
              {selectedTask.description}
            </p>

            <div className="mb-4">
              <h3 className="font-semibold text-emerald-700 mb-2">Subtasks</h3>

              {selectedTask.subtasks?.map((s) => (
                <div key={s.id} className="flex gap-2 text-sm">
                  <input type="checkbox" checked={s.is_done} readOnly />
                  <span>{s.title}</span>
                </div>
              ))}
            </div>

            <div className="mb-4">
              <h3 className="font-semibold text-emerald-700 mb-2">Comments</h3>

              <div className="flex gap-2 mt-2">
                <input
                  value={commentInput[selectedTask.id] || ""}
                  onChange={(e) =>
                    setCommentInput((prev) => ({
                      ...prev,
                      [selectedTask.id]: e.target.value,
                    }))
                  }
                  placeholder="Add comment..."
                  className="text-sm border rounded px-2 py-1 w-full"
                />

                <button
                  onClick={() => addComment(selectedTask.id)}
                  className="bg-emerald-500 text-white px-3 rounded"
                >
                  Post
                </button>
              </div>

             {commentsData.map((c) => (
  <div
    key={c.id}
    className="text-sm bg-gray-50 p-2 rounded mb-1"
  >
    {editingCommentId === c.id ? (
      <div className="flex gap-2">
        <input
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          className="border px-2 py-1 text-sm w-full"
        />

        <button
          onClick={() => updateComment(c.id)}
          className="text-green-600 text-xs"
        >
          Save
        </button>

        <button
          onClick={() => setEditingCommentId(null)}
          className="text-gray-500 text-xs"
        >
          Cancel
        </button>
      </div>
    ) : (
      <div className="flex justify-between items-center">
        <div>
          <b>{c.author_name}</b>: {c.content}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditingCommentId(c.id);
              setEditText(c.content);
            }}
            className="text-blue-500 text-xs"
          >
            Edit
          </button>

          <button
            onClick={() => deleteComment(c.id)}
            className="text-red-500 text-xs"
          >
            Delete
          </button>
        </div>
      </div>
    )}
  </div>
))}
  
            </div>

           <div>
  <h3 className="font-semibold text-emerald-700 mb-2">Attachments</h3>

  <div className="flex gap-2 mb-3">
    <input
      type="file"
      onChange={(e) =>
        setFileInput((prev) => ({
          ...prev,
          [selectedTask.id]: e.target.files[0],
        }))
      }
      className="text-sm"
    />

    <button
      onClick={() => uploadFile(selectedTask.id)}
      className="bg-emerald-500 text-white px-3 rounded"
    >
      Upload
    </button>
  </div>

  {attachmentsData.map((file) => (
    <div key={file.id} className="flex justify-between items-center text-sm mb-1">
      <a
        href={file.file}
        target="_blank"
        rel="noreferrer"
        className="text-blue-600 underline"
      >
        {file.file.split("/").pop()}
      </a>

      <button
        onClick={() => deleteAttachment(file.id)}
        className="text-red-500 text-xs"
      >
        Delete
      </button>
    </div>
  ))}
</div>


            <button
              onClick={() => setSelectedTask(null)}
              className="mt-5 w-full bg-gray-200 py-2 rounded hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

