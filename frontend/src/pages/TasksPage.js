import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const TasksPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    projectId: "",
    assignedTo: "",
    dueDate: ""
  });
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    const res = await api.get(user.role === "admin" ? "/tasks/assigned-by-me" : "/tasks/my");
    setTasks(res.data);
  };

  useEffect(() => {
    const init = async () => {
      try {
        await fetchTasks();
        if (user.role === "admin") {
          const projectsRes = await api.get("/projects");
          setProjects(projectsRes.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch tasks");
      }
    };
    init();
  }, [user.role]);

  const createTask = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/tasks", taskForm);
      setTaskForm({ title: "", description: "", projectId: "", assignedTo: "", dueDate: "" });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    }
  };

  const updateStatus = async (taskId, status) => {
    setError("");
    try {
      await api.patch(`/tasks/${taskId}/status`, { status });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div className="container">
      <h2>Task Management</h2>
      {error && <p className="error">{error}</p>}

      {user.role === "admin" && (
        <form className="card task-form" onSubmit={createTask}>
          <h3>Create Task</h3>
          <input
            placeholder="Task title"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Description"
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
          />
          <select
            value={taskForm.projectId}
            onChange={(e) => setTaskForm({ ...taskForm, projectId: e.target.value, assignedTo: "" })}
            required
          >
            <option value="">Select Project</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            value={taskForm.assignedTo}
            onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
            required
          >
            <option value="">Assign To Member</option>
            {projects
              .find((p) => p._id === taskForm.projectId)
              ?.members?.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} ({member.email})
                </option>
              ))}
          </select>
          <input
            type="date"
            value={taskForm.dueDate}
            onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
            required
          />
          <button type="submit">Assign Task</button>
        </form>
      )}

      <div className="card">
        <h3>{user.role === "admin" ? "Tasks Assigned By You" : "Your Assigned Tasks"}</h3>
        <ul>
          {tasks.map((task) => (
            <li key={task._id} className="task-row">
              <div>
                <strong>{task.title}</strong> - {task.status}
                <br />
                <small>
                  Project: {task.project?.name} | Due: {new Date(task.dueDate).toLocaleDateString()}
                </small>
              </div>
              {user.role === "member" && (
                <select value={task.status} onChange={(e) => updateStatus(task._id, e.target.value)}>
                  <option value="pending">pending</option>
                  <option value="in-progress">in-progress</option>
                  <option value="completed">completed</option>
                </select>
              )}
            </li>
          ))}
          {tasks.length === 0 && <p>No tasks found.</p>}
        </ul>
      </div>
    </div>
  );
};

export default TasksPage;
