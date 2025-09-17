import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [taskInput, setTaskInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // URL base de la API - CORREGIDA según documentación
  const API_BASE = 'https://playground.4geeks.com/todo'
  const USERNAME = 'Ricarlea2000'

  // Obtener tareas al cargar el componente
  useEffect(() => {
    fetchTasks()
  }, [])

  // Función para obtener las tareas - CORREGIDA
  const fetchTasks = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/users/${USERNAME}`)
      
      if (!response.ok) {
        // Si el usuario no existe, lo creamos
        if (response.status === 404) {
          await createUser()
          setTasks([])
          return
        }
        throw new Error('Error al cargar las tareas')
      }
      
      const data = await response.json()
      setTasks(data.todos || [])
      setError(null)
    } catch (err) {
      setError(err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Función para crear el usuario - CORREGIDA
  const createUser = async () => {
    try {
      const response = await fetch(`${API_BASE}/users/${USERNAME}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: USERNAME
        })
      })
      
      if (!response.ok) {
        throw new Error('Error al crear el usuario')
      }
      
      console.log('Usuario creado exitosamente')
    } catch (err) {
      setError(err.message)
      console.error('Error:', err)
    }
  }

  // Función para agregar una tarea - CORREGIDA (estructura de datos)
  const addTask = async () => {
    if (!taskInput.trim()) return
    
    try {
      const response = await fetch(`${API_BASE}/todos/${USERNAME}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          label: taskInput,  // Cambiado de "title" a "label"
          is_done: false     // Cambiado de "done" a "is_done"
        })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Detalles del error:', errorData)
        throw new Error('Error al agregar la tarea: ' + (errorData.message || response.status))
      }
      
      // Actualizar la lista de tareas
      await fetchTasks()
      setTaskInput('')
    } catch (err) {
      setError(err.message)
      console.error('Error:', err)
    }
  }

  // Función para eliminar una tarea
  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(`${API_BASE}/todos/${taskId}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Error al eliminar la tarea')
      }
      
      // Actualizar la lista de tareas
      await fetchTasks()
    } catch (err) {
      setError(err.message)
      console.error('Error:', err)
    }
  }

  // Función para limpiar todas las tareas
  const clearAllTasks = async () => {
    try {
      // Primero obtenemos todas las tareas
      const response = await fetch(`${API_BASE}/users/${USERNAME}`)
      if (!response.ok) {
        throw new Error('Error al obtener las tareas')
      }
      
      const data = await response.json()
      const userTasks = data.todos || []
      
      // Eliminar cada tarea individualmente
      for (const task of userTasks) {
        const deleteResponse = await fetch(`${API_BASE}/todos/${task.id}`, {
          method: 'DELETE'
        })
        
        if (!deleteResponse.ok) {
          console.warn(`No se pudo eliminar la tarea con ID: ${task.id}`)
        }
      }
      
      // Actualizar la lista de tareas
      await fetchTasks()
    } catch (err) {
      setError(err.message)
      console.error('Error:', err)
    }
  }

  // Manejar la tecla Enter en el input
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTask()
    }
  }

  return (
    <div className="app">
      <div className="container">
        <h1>TODO List</h1>
        <p className="user-info">Usuario: {USERNAME}</p>
        
        <div className="input-section">
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Agregar una nueva tarea..."
            className="task-input"
          />
          <button onClick={addTask} className="add-btn">
            Agregar
          </button>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="tasks-section">
          {loading ? (
            <div className="loading">Cargando tareas...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">No hay tareas. ¡Agrega una nueva!</div>
          ) : (
            <>
              <ul className="task-list">
                {tasks.map((task) => (
                  <li key={task.id} className="task-item">
                    <span className="task-text">{task.label || task.title}</span>
                    <button 
                      onClick={() => deleteTask(task.id)} 
                      className="delete-btn"
                    >
                      Eliminar
                    </button>
                  </li>
                ))}
              </ul>
              
              <div className="actions">
                <button onClick={clearAllTasks} className="clear-btn">
                  Limpiar todas las tareas
                </button>
              </div>
              
              <div className="tasks-count">
                {tasks.length} tarea{tasks.length !== 1 ? 's' : ''} en total
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default App