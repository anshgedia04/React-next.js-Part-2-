import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useState } from "react";

// ================= API FUNCTIONS =================

// Fetch all todos
const fetchTodos = async () => {
  const res = await fetch("/todos");
  if (!res.ok) throw new Error("Failed to fetch todos");
  return res.json();
};

// Add new todo
const addTodo = async (newTodo) => {
  const res = await fetch("/todo/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newTodo),
  });

  if (!res.ok) throw new Error("Failed to add todo");
  return res.json();
};

// Delete todo
const deleteTodo = async (id) => {
  const res = await fetch(`/todo/delete/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) throw new Error("Failed to delete todo");
  return id;
};

// Update todo
const updateTodo = async ({ id, updatedData }) => {
  const res = await fetch(`/todo/update/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedData),
  });

  if (!res.ok) throw new Error("Failed to update todo");
  return res.json();
};

// ================= COMPONENT =================

function App() {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();
  const [editingId, setEditingId] = useState(null);

  // 🔵 Fetch Todos
  const { data: todos, isLoading } = useQuery({
    queryKey: ["todos"],
    queryFn: fetchTodos,
  });

  // 🟢 ADD TODO (Optimistic Update)
  const addMutation = useMutation({
    mutationFn: addTodo,

    onMutate: async (newTodo) => {
      await queryClient.cancelQueries({ queryKey: ["todos"] });

      const previousTodos = queryClient.getQueryData(["todos"]);

      // Optimistically update UI
      queryClient.setQueryData(["todos"], (old = []) => [
        ...old,
        { id: Date.now(), ...newTodo }, // temporary ID
      ]);

      return { previousTodos };
    },

    onError: (err, newTodo, context) => {
      // Rollback
      queryClient.setQueryData(["todos"], context.previousTodos);
    },

    onSettled: () => {
      // Refetch real data
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  // 🔴 DELETE TODO (Optimistic)
  const deleteMutation = useMutation({
    mutationFn: deleteTodo,

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["todos"] });

      const previousTodos = queryClient.getQueryData(["todos"]);

      queryClient.setQueryData(["todos"], (old) =>
        old.filter((todo) => todo.id !== id)
      );

      return { previousTodos };
    },

    onError: (err, id, context) => {
      queryClient.setQueryData(["todos"], context.previousTodos);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  // 🟡 UPDATE TODO (Optimistic)
  const updateMutation = useMutation({
    mutationFn: updateTodo,

    onMutate: async ({ id, updatedData }) => {
      await queryClient.cancelQueries({ queryKey: ["todos"] });

      const previousTodos = queryClient.getQueryData(["todos"]);

      queryClient.setQueryData(["todos"], (old) =>
        old.map((todo) =>
          todo.id === id ? { ...todo, ...updatedData } : todo
        )
      );

      return { previousTodos };
    },

    onError: (err, variables, context) => {
      queryClient.setQueryData(["todos"], context.previousTodos);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  // Handle form submit (Add or Update)
  const onSubmit = (data) => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, updatedData: data });
      setEditingId(null);
    } else {
      addMutation.mutate(data);
    }

    reset();
  };

  if (isLoading) return <p>Loading Todos...</p>;

  return (
    <div style={{ width: "400px", margin: "40px auto" }}>
      <h2>Todo Application</h2>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <input
          {...register("title", { required: true })}
          placeholder="Enter todo"
        />
        <button type="submit">
          {editingId ? "Update" : "Add"}
        </button>
      </form>

      <hr />

      {/* Todo List */}
      {todos?.map((todo) => (
        <div key={todo.id} style={{ marginTop: "10px" }}>
          <span>{todo.title}</span>

          <button
            onClick={() => {
              setEditingId(todo.id);
              reset({ title: todo.title });
            }}
            style={{ marginLeft: "10px" }}
          >
            Edit
          </button>

          <button
            onClick={() => deleteMutation.mutate(todo.id)}
            style={{ marginLeft: "5px" }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;