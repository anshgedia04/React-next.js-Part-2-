import { useEmployeeStore } from "../store/employeeStore";

export default function EmployeeList() {
  const employees = useEmployeeStore((state) => state.employees);
  const removeEmployee = useEmployeeStore((state) => state.removeEmployee);

  return (
    <div>
      <h2>Employee List</h2>

      {employees.length === 0 ? (
        <p>No employees added.</p>
      ) : (
        <ul>
          {employees.map((emp) => (
            <li key={emp.id} style={{ marginBottom: "10px" }}>
              <strong>{emp.name}</strong> — ₹{emp.salary}
              <button
                style={{ marginLeft: "10px" }}
                onClick={() => removeEmployee(emp.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}