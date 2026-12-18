import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/authContext';
import apiClient from '../api/apiClient';
import './dashboard.css';

const getDateInputValue = (date) => {
  if (!date) {
    return '';
  }
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toISOString().slice(0, 10);
};

export default function Dashboard() {
  const { logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [createForm, setCreateForm] = useState({ title: '', description: '', dueDate: '' });
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    isCompleted: false,
  });
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    apiClient.get('/tasks')
      .then(({ data }) => active && setTasks(data))
      .catch((error) => {
        console.error('Failed to load tasks:', error);
        if (active) {
          setErrorMessage(error.response?.data?.message || 'Could not load tasks.');
        }
      })
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const startEditing = (task) => {
    setIsCreateFormOpen(false);
    setEditingTask(task);
    setEditForm({
      title: task.title,
      description: task.description || '',
      dueDate: getDateInputValue(task.dueDate),
      isCompleted: task.isCompleted,
    });
    setErrorMessage('');
    setNotice('');
  };

  const cancelEditing = () => {
    setEditingTask(null);
    setErrorMessage('');
  };

  const updateForm = (event, setForm) => {
    const { name, value, checked, type } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleEditChange = (event) => {
    updateForm(event, setEditForm);
  };

  const handleCreateChange = (event) => {
    updateForm(event, setCreateForm);
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setIsCreating(true);
    setErrorMessage('');
    setNotice('');
    try {
      const response = await apiClient.post('/tasks', {
        ...createForm,
        dueDate: createForm.dueDate || null,
      });
      setTasks((currentTasks) => [response.data, ...currentTasks]);
      setCreateForm({ title: '', description: '', dueDate: '' });
      setIsCreateFormOpen(false);
      setNotice('Task created successfully.');
    } catch (error) {
      console.error('Failed to create task:', error);
      setErrorMessage(error.response?.data?.message || 'Could not create the task. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    setNotice('');
    try {
      const response = await apiClient.put(`/tasks/${editingTask._id}`, {
        ...editForm,
        dueDate: editForm.dueDate || null,
      });
      setTasks((currentTasks) => currentTasks.map((task) => (
        task._id === response.data._id ? response.data : task
      )));
      setEditingTask(null);
      setNotice('Task updated successfully.');
    } catch (error) {
      console.error('Failed to update task:', error);
      setErrorMessage(error.response?.data?.message || 'Could not update the task. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingTaskId(task._id);
    setErrorMessage('');
    setNotice('');
    try {
      await apiClient.delete(`/tasks/${task._id}`);
      setTasks((currentTasks) => currentTasks.filter((currentTask) => currentTask._id !== task._id));
      setNotice('Task deleted successfully.');
      if (editingTask?._id === task._id) {
        setEditingTask(null);
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
      setErrorMessage(error.response?.data?.message || 'Could not delete the task. Please try again.');
    } finally {
      setDeletingTaskId(null);
    }
  };

  return (
    <main className="dashboard-page">
      <div className="dashboard-shell">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">TASKFLOW WORKSPACE</p>
            <h1 className="dashboard-title">Dashboard</h1>
            <p className="dashboard-message">Keep your tasks clear and moving forward.</p>
          </div>
          <button className="dashboard-logout" type="button" onClick={logout}>Logout</button>
        </header>

        <section className="task-section" aria-labelledby="tasks-title">
          <div className="task-section-heading">
            <div>
              <h2 id="tasks-title">Your tasks</h2>
              <p>Review and manage your task list.</p>
            </div>
            <div className="task-section-actions">
              <span className="task-count">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
              <button
                className="task-button primary-button"
                type="button"
                onClick={() => {
                  setIsCreateFormOpen((isOpen) => !isOpen);
                  setEditingTask(null);
                  setErrorMessage('');
                  setNotice('');
                }}
              >
                {isCreateFormOpen ? 'Close' : 'Add task'}
              </button>
            </div>
          </div>

          {errorMessage && <p className="dashboard-feedback is-error" role="alert">{errorMessage}</p>}
          {notice && <p className="dashboard-feedback is-success" role="status">{notice}</p>}

          {isCreateFormOpen && (
            <form className="task-edit-form" onSubmit={handleCreateTask}>
              <div className="edit-form-heading">
                <h3>Create task</h3>
                <p>Add a task to your list.</p>
              </div>
              <label className="task-field">
                Title
                <input
                  name="title"
                  type="text"
                  maxLength="100"
                  value={createForm.title}
                  onChange={handleCreateChange}
                  required
                />
              </label>
              <label className="task-field">
                Description
                <textarea
                  name="description"
                  rows="3"
                  value={createForm.description}
                  onChange={handleCreateChange}
                />
              </label>
              <label className="task-field">
                Due date
                <input
                  name="dueDate"
                  type="date"
                  value={createForm.dueDate}
                  onChange={handleCreateChange}
                />
              </label>
              <div className="edit-form-actions">
                <button
                  className="task-button secondary-button"
                  type="button"
                  onClick={() => setIsCreateFormOpen(false)}
                  disabled={isCreating}
                >
                  Cancel
                </button>
                <button className="task-button primary-button" type="submit" disabled={isCreating}>
                  {isCreating ? 'Creating...' : 'Create task'}
                </button>
              </div>
            </form>
          )}

          {editingTask && (
            <form className="task-edit-form" onSubmit={handleSaveEdit}>
              <div className="edit-form-heading">
                <h3>Edit task</h3>
                <p>Update the task details and save your changes.</p>
              </div>
              <label className="task-field">
                Title
                <input
                  name="title"
                  type="text"
                  maxLength="100"
                  value={editForm.title}
                  onChange={handleEditChange}
                  required
                />
              </label>
              <label className="task-field">
                Description
                <textarea
                  name="description"
                  rows="3"
                  value={editForm.description}
                  onChange={handleEditChange}
                />
              </label>
              <label className="task-field">
                Due date
                <input
                  name="dueDate"
                  type="date"
                  value={editForm.dueDate}
                  onChange={handleEditChange}
                />
              </label>
              <label className="task-completed-field">
                <input
                  name="isCompleted"
                  type="checkbox"
                  checked={editForm.isCompleted}
                  onChange={handleEditChange}
                />
                Mark as completed
              </label>
              <div className="edit-form-actions">
                <button className="task-button secondary-button" type="button" onClick={cancelEditing} disabled={isSaving}>
                  Cancel
                </button>
                <button className="task-button primary-button" type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}

          {isLoading && <p className="task-empty-state" role="status">Loading tasks...</p>}
          {!isLoading && !errorMessage && tasks.length === 0 && (
            <p className="task-empty-state">No tasks yet.</p>
          )}
          {!isLoading && tasks.length > 0 && (
            <div className="task-table-wrap">
              <table className="task-table">
                <thead>
                  <tr>
                    <th scope="col">Task</th>
                    <th scope="col">Description</th>
                    <th scope="col">Status</th>
                    <th scope="col">Due date</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task._id}>
                      <td className="task-title-cell">{task.title}</td>
                      <td className="task-description-cell">{task.description || '-'}</td>
                      <td>
                        <span className={`task-status ${task.isCompleted ? 'completed-status' : 'pending-status'}`}>
                          {task.isCompleted ? 'Completed' : 'In progress'}
                        </span>
                      </td>
                      <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}</td>
                      <td>
                        <div className="task-actions">
                          <button
                            className="task-button secondary-button"
                            type="button"
                            onClick={() => startEditing(task)}
                            aria-label={`Edit ${task.title}`}
                          >
                            Edit
                          </button>
                          <button
                            className="task-button danger-button"
                            type="button"
                            onClick={() => handleDelete(task)}
                            disabled={deletingTaskId === task._id}
                            aria-label={`Delete ${task.title}`}
                          >
                            {deletingTaskId === task._id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
