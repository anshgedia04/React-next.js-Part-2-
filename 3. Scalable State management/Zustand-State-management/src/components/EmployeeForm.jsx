import { useForm } from "react-hook-form";
import { useEmployeeStore } from "../store/employeeStore";

export default function EmployeeForm() {
  const { register, handleSubmit, reset } = useForm();
  const addEmployee = useEmployeeStore((state) => state.addEmployee);

  const onSubmit = (data) => {
    addEmployee({
      name: data.name,
      salary: Number(data.salary),
    });

    reset();
  };

  return (
    <div style={{ marginBottom: "30px" }}>
      <h2>Add Employee</h2>

      <form onSubmit={handleSubmit(onSubmit)}>
        <input
          placeholder="Employee Name"
          {...register("name", { required: true })}
        />

        <input
          type="number"
          placeholder="Salary"
          {...register("salary", { required: true })}
        />

        <button type="submit">Add</button>
      </form>
    </div>
  );
}