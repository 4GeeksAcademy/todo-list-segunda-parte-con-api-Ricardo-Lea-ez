import React, { useState, useEffect } from "react";

const API_URL = "https://playground.4geeks.com/todo/todos/ricardodev";

export default function TodoList() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");

  // Crear usuario al iniciar
  useEffect(() => {
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([])
    }).finally(fetchTasks);
  }, []);

  // Cargar tareas
  const fetchTasks = () => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setTasks(data))
      .catch(err => console.error("Error al cargar tareas:", err));
  };

  // Agregar tarea
  const addTask = () => {
    if (!input.trim()) return;
    const newTask = { label: input, is_done: false };

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTask)
    })
      .then(() => {
        setInput("");
        fetchTasks();
      });
  };

  // Eliminar tarea
  const deleteTask = (id) => {
    fetch(`${API_URL}/${id}`, { method: "DELETE" })
      .then(() => fetchTasks());
  };

  // Limpiar todas las tareas
  const clearAll = () => {
    fetch(API_URL, { method: "DELETE" })
      .then(() => setTasks([]));
  };

  return (
    <div>
      <h1>TODO List</h1>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Nueva tarea"
      />
      <button onClick={addTask}>Agregar</button>
      <button onClick={clearAll}>Limpiar todo</button>

      <ul>
        {tasks.map(task => (
          <li key={task.id}>
            {task.label}
            <button onClick={() => deleteTask(task.id)}>❌</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
