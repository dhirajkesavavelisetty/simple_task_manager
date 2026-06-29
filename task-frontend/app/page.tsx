"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [tasks, setTasks] = useState<
    {
      id: number;
      title: string;
      due_date: string;
      due_time: string;
      completed: boolean;
      createdAt: string;
      userId: string | null;
    }[]
  >([]);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    title: "",
    dueDate: "",
    dueTime: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [authChecked, setAuthChecked] = useState(false);

  const router = useRouter();

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const addTask = async () => {
    if (!title.trim() || !dueDate || !dueTime) {
      setError("Please fill all fields");
      return;
    }

    setError("");

    const token = localStorage.getItem("token");

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title,
        dueDate,
        dueTime,
      }),
    });

    if (response.status === 401) {
      handleUnauthorized();
      return;
    }

    await response.json();

    fetchTasks();

    setTitle("");
    setDueDate("");
    setDueTime("");
  };

  // Local Storage Version (Reference)
  // const addTask = () => {
  //   const newTask = {
  //     id: Date.now(),
  //     title,
  //     dueDate,
  //     dueTime,
  //     completed: false,
  //     createdAt: new Date().toISOString(),
  //     userId: null,
  //   };
  //
  //   const updatedTasks = [...tasks, newTask];
  //   setTasks(updatedTasks);
  //   localStorage.setItem("tasks", JSON.stringify(updatedTasks));
  // };
  const fetchTasks = async () => {
    const token = localStorage.getItem("token");
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch {
      setError("Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  // Local Storage Version (Reference)
  // const fetchTasks = () => {
  //   const savedTasks = localStorage.getItem("tasks");
  //
  //   if (savedTasks) {
  //     setTasks(JSON.parse(savedTasks));
  //   }
  // };

  const deleteTask = async (id: number) => {
    const token = localStorage.getItem("token");
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tasks/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      handleUnauthorized();
      return;
    }

    fetchTasks();
  };

  // Local Storage Version (Reference)
  // const deleteTask = (id: number) => {
  //   const updatedTasks = tasks.filter((task) => task.id !== id);
  //   setTasks(updatedTasks);
  //   localStorage.setItem("tasks", JSON.stringify(updatedTasks));
  // };

  const toggleTask = async (id: number, completed: boolean) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            completed,
          }),
        },
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      setTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, completed } : task,
        ),
      );
    } catch {
      setError("Could not update task");
    }
  };

  // Local Storage Version (Reference)
  // const toggleTask = (id: number) => {
  //   const updatedTasks = tasks.map((task) =>
  //     task.id === id
  //       ? { ...task, completed: !task.completed }
  //       : task,
  //   );
  //
  //   setTasks(updatedTasks);
  //   localStorage.setItem("tasks", JSON.stringify(updatedTasks));
  // };

  const saveUpdate = async (id: number) => {
    if (
      !editForm.title.trim() ||
      !editForm.dueDate ||
      !editForm.dueTime
    ) {
      setError("Please fill all fields");
      return;
    }

    setError("");

    const token = localStorage.getItem("token");

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/tasks/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      },
    );

    if (response.status === 401) {
      handleUnauthorized();
      return;
    }

    await response.json();

    fetchTasks();
    setEditingTaskId(null);
  };

  const startEditing = (task: {
    id: number;
    title: string;
    due_date: string;
    due_time: string;
    completed: boolean;
    createdAt: string;
    userId: string | null;
  }) => {
    setEditingTaskId(task.id);
    setEditForm({
      title: task.title,
      dueDate: task.due_date,
      dueTime: task.due_time,
    });
  };

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      await fetchTasks();
      setAuthChecked(true);
    };

    load();
  }, [router]);


  return (
    <main className="min-h-screen bg-slate-100 py-12 px-6">
      {(!authChecked) && (
        <main className="min-h-screen bg-slate-100 flex items-center justify-center">
          <p className="text-slate-600">Loading...</p>
        </main>
      )}
      {authChecked && (
      <div className="mx-auto w-full max-w-5xl">
        <p className="mb-2 text-sm uppercase tracking-[0.3em] text-slate-500">
          Basic Task Manager
        </p>

        <h1 className="mb-8 text-5xl font-bold text-slate-900">My Tasks</h1>
        <div className="mb-6 flex justify-end">
          <button
            onClick={logout}
            className="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
          >
            Logout
          </button>
        </div>

        {loading && (
          <p className="mb-4 text-slate-600">Loading tasks...</p>
        )}

        {error && (
          <p className="mb-4 text-red-600">{error}</p>
        )}

        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
            <input
              type="text"
              placeholder="Enter a task..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full md:flex-1 rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-slate-500"
            />

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full md:w-auto rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-slate-500"
            />

            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full md:w-auto rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:ring-2 focus:ring-slate-500"
            />

            <button
              onClick={addTask}
              className="w-full md:w-auto rounded-xl bg-slate-900 px-5 py-3 font-medium text-white transition hover:scale-[1.02]"
            >
              Add Task
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-2xl font-semibold text-slate-900">Task List</h2>
          </div>
          <div>
            {!loading && tasks.length === 0 && (
              <p className="p-6 text-slate-500">No tasks yet. Add your first task 🚀</p>
            )}
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-4 border-b border-slate-200 p-6 text-slate-900 last:border-b-0 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  {editingTaskId === task.id ? (
                    <div className="flex flex-col gap-2">
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm({ ...editForm, title: e.target.value })
                        }
                        className="rounded border px-2 py-1"
                      />

                      <input
                        type="date"
                        value={editForm.dueDate}
                        onChange={(e) =>
                          setEditForm({ ...editForm, dueDate: e.target.value })
                        }
                        className="rounded border px-2 py-1"
                      />

                      <input
                        type="time"
                        value={editForm.dueTime}
                        onChange={(e) =>
                          setEditForm({ ...editForm, dueTime: e.target.value })
                        }
                        className="rounded border px-2 py-1"
                      />
                    </div>
                  ) : (
                    <>
                      <p
                        className={`text-xl font-medium ${
                          task.completed
                            ? "line-through text-slate-400"
                            : "text-slate-900"
                        }`}
                      >
                        {task.title}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Due {task.due_date ? task.due_date.split("T")[0] : "No date"}
                        {task.due_time && ` at ${task.due_time.slice(0, 5)}`}
                      </p>
                    </>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 md:mt-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {
                      toggleTask(task.id, !task.completed);
                    }}
                    className="h-5 w-5 cursor-pointer accent-slate-700"
                  />

                  {editingTaskId === task.id ? (
                    <>
                      <button
                        onClick={() => saveUpdate(task.id)}
                        className="rounded-lg border border-green-200 px-3 py-1 text-sm text-green-600 hover:bg-green-50"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingTaskId(null)}
                        className="rounded-lg border border-gray-200 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => startEditing(task)}
                      className="rounded-lg border border-blue-200 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50"
                    >
                      Update
                    </button>
                  )}
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </main>
  );
}
