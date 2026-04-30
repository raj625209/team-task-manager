import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatsCards from "../components/StatsCards";

const DashboardPage = () => {
  const [stats, setStats] = useState({});
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, projectsRes, tasksRes] = await Promise.all([
          api.get("/dashboard"),
          api.get("/projects"),
          api.get(user.role === "admin" ? "/tasks/assigned-by-me" : "/tasks/my")
        ]);
        setStats(statsRes.data);
        setProjects(projectsRes.data);
        setTasks(tasksRes.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      }
    };
    fetchData();
  }, [user.role]);

  return (
    <div className="container">
      <h2>Dashboard</h2>
      {error && <p className="error">{error}</p>}
      <StatsCards stats={stats} />

      <div className="grid-two">
        <section className="card">
          <h3>Projects</h3>
          {projects.length === 0 ? (
            <p>No projects yet.</p>
          ) : (
            <ul>
              {projects.map((project) => (
                <li key={project._id}>
                  <strong>{project.name}</strong> - {project.members?.length || 0} members
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card">
          <h3>{user.role === "admin" ? "Assigned Tasks" : "My Tasks"}</h3>
          {tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <ul>
              {tasks.map((task) => (
                <li key={task._id}>
                  <strong>{task.title}</strong> - {task.status} (Due: {new Date(task.dueDate).toLocaleDateString()})
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;
