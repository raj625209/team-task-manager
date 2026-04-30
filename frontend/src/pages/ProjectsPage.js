import { useEffect, useState } from "react";
import api from "../api/axios";

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState({ name: "", description: "" });
  const [memberEmails, setMemberEmails] = useState({});
  const [error, setError] = useState("");

  const fetchProjects = async () => {
    const res = await api.get("/projects");
    setProjects(res.data);
  };

  useEffect(() => {
    fetchProjects().catch((err) => setError(err.response?.data?.message || "Failed to fetch projects"));
  }, []);

  const createProject = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/projects", projectForm);
      setProjectForm({ name: "", description: "" });
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    }
  };

  const addMember = async (projectId) => {
    const email = memberEmails[projectId];
    if (!email) return;
    setError("");
    try {
      await api.post(`/projects/${projectId}/members`, { email });
      setMemberEmails((prev) => ({ ...prev, [projectId]: "" }));
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    }
  };

  const removeMember = async (projectId, memberId) => {
    setError("");
    try {
      await api.delete(`/projects/${projectId}/members/${memberId}`);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove member");
    }
  };

  return (
    <div className="container">
      <h2>Project Management (Admin)</h2>
      {error && <p className="error">{error}</p>}
      <form className="card form-inline" onSubmit={createProject}>
        <input
          placeholder="Project name"
          value={projectForm.name}
          onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
          required
        />
        <input
          placeholder="Project description"
          value={projectForm.description}
          onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
        />
        <button type="submit">Create Project</button>
      </form>

      {projects.map((project) => (
        <div className="card" key={project._id}>
          <h3>{project.name}</h3>
          <p>{project.description || "No description"}</p>
          <div className="form-inline">
            <input
              placeholder="Member email"
              value={memberEmails[project._id] || ""}
              onChange={(e) => setMemberEmails((prev) => ({ ...prev, [project._id]: e.target.value }))}
            />
            <button type="button" onClick={() => addMember(project._id)}>
              Add Member
            </button>
          </div>
          <ul>
            {project.members?.map((member) => (
              <li key={member._id} className="member-row">
                {member.name} ({member.email})
                <button type="button" onClick={() => removeMember(project._id, member._id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default ProjectsPage;
