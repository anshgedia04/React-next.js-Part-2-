import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

const employeeStore = (set) => ({
  employees: [],

  addEmployee: (employee) =>
    set(
      (state) => ({
        employees: [
          { id: Date.now(), ...employee },
          ...state.employees,
        ],
      }),
      false,
      "employee/addEmployee"
    ),

  removeEmployee: (employeeId) =>
    set(
      (state) => ({
        employees: state.employees.filter(
          (emp) => emp.id !== employeeId
        ),
      }),
      false,
      "employee/removeEmployee"
    ),
});

export const useEmployeeStore = create(
  devtools(
    persist(employeeStore, {
      name: "employee-storage",
    }),
    { trace: true }
  )
);