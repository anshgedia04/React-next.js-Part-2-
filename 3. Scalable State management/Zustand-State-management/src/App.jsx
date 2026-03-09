import EmployeeForm from "./components/EmployeeForm";
import EmployeeList from "./components/EmployeeList";

function App() {
  return (
    <div style={{ padding: "40px" }}>
      <h1>Employee Management App</h1>
      <EmployeeForm />
      <EmployeeList />
    </div>
  );
}

export default App;