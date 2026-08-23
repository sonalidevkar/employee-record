import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/employees";

function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    email: "",
    phone: "",
    role: "",
    department: "",
    salary: "",
    joiningDate: "",
  };

  const [formData, setFormData] = useState(initialForm);

  // GET ALL EMPLOYEES
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch employees");
      }

      const data = await response.json();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("FETCH ERROR:", err);
      setError("Cannot connect to backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ADD EMPLOYEE
  const handleAddEmployee = () => {
    setEditingId(null);
    setFormData(initialForm);
    setShowForm(true);
  };

  // EDIT EMPLOYEE
  const handleEdit = (employee) => {
    setEditingId(employee._id);

    setFormData({
      name: employee.name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      role: employee.role || "",
      department: employee.department || "",
      salary: employee.salary || "",
      joiningDate: employee.joiningDate
        ? employee.joiningDate.substring(0, 10)
        : "",
    });

    setShowForm(true);
  };

  // CLOSE FORM
  const handleClose = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  // ADD OR UPDATE EMPLOYEE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const isEditing = Boolean(editingId);

      let url = API_URL;
      let method = "POST";

      if (isEditing) {
        url = API_URL + "/" + editingId;
        method = "PUT";
      }

      console.log("URL:", url);
      console.log("METHOD:", method);
      console.log("EDITING ID:", editingId);

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          department: formData.department,
          salary: Number(formData.salary),
          joiningDate: formData.joiningDate,
        }),
      });

      const text = await response.text();

      let data = {};

      try {
        if (text) {
          data = JSON.parse(text);
        }
      } catch (jsonError) {
        console.error("SERVER RESPONSE:", text);

        throw new Error(
          "Invalid server response. Status: " + response.status
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Request failed. Status: " + response.status
        );
      }

      if (isEditing) {
        alert("Employee updated successfully!");
      } else {
        alert("Employee added successfully!");
      }

      await fetchEmployees();
      handleClose();

    } catch (err) {
      console.error("SAVE ERROR:", err);
      alert("Error: " + err.message);
    }
  };

  // DELETE EMPLOYEE
  const handleDelete = async (employee) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete " +
      employee.name +
      "?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const url = API_URL + "/" + employee._id;

      const response = await fetch(url, {
        method: "DELETE",
      });

      const text = await response.text();

      let data = {};

      try {
        if (text) {
          data = JSON.parse(text);
        }
      } catch (jsonError) {
        throw new Error(
          "Invalid server response. Status: " +
          response.status
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete employee"
        );
      }

      alert("Employee deleted successfully!");

      await fetchEmployees();

    } catch (err) {
      console.error("DELETE ERROR:", err);
      alert("Error: " + err.message);
    }
  };

  // STATISTICS
  const totalEmployees = employees.length;

  const totalSalary = employees.reduce((total, employee) => {
    return total + Number(employee.salary || 0);
  }, 0);

  return (
    <div className="app">

      <header className="header">
        <div>
          <h1>Employee Management</h1>
          <p>Manage your employees efficiently</p>
        </div>

        <button
          type="button"
          className="add-btn"
          onClick={handleAddEmployee}
        >
          + Add Employee
        </button>
      </header>

      <section className="stats">

        <div className="stat-card">
          <span>👥</span>
          <div>
            <h2>{totalEmployees}</h2>
            <p>Total Employees</p>
          </div>
        </div>

        <div className="stat-card">
          <span>💼</span>
          <div>
            <h2>{totalEmployees}</h2>
            <p>Active Employees</p>
          </div>
        </div>

        <div className="stat-card">
          <span>💰</span>
          <div>
            <h2>
              ₹{totalSalary.toLocaleString("en-IN")}
            </h2>
            <p>Total Salary</p>
          </div>
        </div>

      </section>

      <section className="employee-section">

        <div className="section-header">
          <h2>Employees</h2>
          <p>Manage all registered employees</p>
        </div>

        {loading && (
          <div className="message">
            Loading employees...
          </div>
        )}

        {!loading && error && (
          <div className="message">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          employees.length === 0 && (
            <div className="message">
              No employees found.
            </div>
          )}

        {!loading &&
          !error &&
          employees.length > 0 && (

            <div className="employee-grid">

              {employees.map((employee) => (
                <div
                  className="employee-card"
                  key={employee._id}
                >

                  <div className="employee-top">

                    <div className="avatar">
                      {employee.name
                        ? employee.name.charAt(0).toUpperCase()
                        : "?"}
                    </div>

                    <div>
                      <h3>{employee.name}</h3>
                      <p>{employee.role}</p>
                    </div>

                  </div>

                  <div className="employee-info">

                    <p>📧 {employee.email}</p>

                    <p>📱 {employee.phone}</p>

                    <p>🏢 {employee.department}</p>

                    <p>
                      💰 ₹
                      {Number(
                        employee.salary || 0
                      ).toLocaleString("en-IN")}
                    </p>

                    <p>
                      📅{" "}
                      {employee.joiningDate
                        ? new Date(
                            employee.joiningDate
                          ).toLocaleDateString("en-IN")
                        : "N/A"}
                    </p>

                  </div>

                  <div className="employee-actions">

                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => handleEdit(employee)}
                    >
                      ✏️ Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(employee)}
                    >
                      🗑️ Delete
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}

      </section>

      {showForm && (

        <div className="form-overlay">

          <div className="employee-form">

            <div className="form-header">

              <div>
                <h2>
                  {editingId
                    ? "Edit Employee"
                    : "Add Employee"}
                </h2>

                <p>
                  {editingId
                    ? "Update employee details"
                    : "Enter employee details"}
                </p>
              </div>

              <button
                type="button"
                className="close-btn"
                onClick={handleClose}
              >
                ✕
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Role</label>
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Department</label>

                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Select Department
                    </option>
                    <option value="IT">IT</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                  </select>

                </div>

                <div className="form-group">
                  <label>Salary</label>
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group full">
                  <label>Joining Date</label>
                  <input
                    type="date"
                    name="joiningDate"
                    value={formData.joiningDate}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleClose}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                >
                  {editingId
                    ? "Update Employee"
                    : "Add Employee"};
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default App;
