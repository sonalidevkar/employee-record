const express = require("express");
const mongoose = require("mongoose");
const Employee = require("../models/Employee");

const router = express.Router();

// ==========================================
// GET /api/employees/test
// Test Route
// ==========================================

router.get("/test", (req, res) => {
  res.status(200).json({
    message: "Employee routes are working!",
  });
});

// ==========================================
// GET /api/employees
// Get All Employees
// ==========================================

router.get("/", async (req, res) => {
  try {
    const employees = await Employee.find().sort({
      createdAt: -1,
    });

    res.status(200).json(employees);
  } catch (error) {
    console.error("GET ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch employees",
      error: error.message,
    });
  }
});

// ==========================================
// POST /api/employees
// Add New Employee
// ==========================================

router.post("/", async (req, res) => {
  try {
    const employee = new Employee({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      role: req.body.role,
      department: req.body.department,
      salary: Number(req.body.salary),
      joiningDate: req.body.joiningDate,
    });

    const savedEmployee = await employee.save();

    res.status(201).json(savedEmployee);
  } catch (error) {
    console.error("POST ERROR:", error);

    res.status(400).json({
      message: "Failed to add employee",
      error: error.message,
    });
  }
});

// ==========================================
// PUT /api/employees/:id
// Update Employee
// ==========================================

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    console.log("--------------------------------");
    console.log("UPDATE REQUEST");
    console.log("Employee ID:", id);
    console.log("New Data:", req.body);
    console.log("--------------------------------");

    // Check MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid employee ID",
      });
    }

    const updatedEmployee =
      await Employee.findByIdAndUpdate(
        id,
        {
          name: req.body.name,
          email: req.body.email,
          phone: req.body.phone,
          role: req.body.role,
          department: req.body.department,
          salary: Number(req.body.salary),
          joiningDate: req.body.joiningDate,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!updatedEmployee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    console.log(
      "UPDATED SUCCESSFULLY:",
      updatedEmployee
    );

    res.status(200).json(updatedEmployee);
  } catch (error) {
    console.error("UPDATE ERROR:", error);

    res.status(400).json({
      message: "Failed to update employee",
      error: error.message,
    });
  }
});

// ==========================================
// DELETE /api/employees/:id
// Delete Employee
// ==========================================

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid employee ID",
      });
    }

    const deletedEmployee =
      await Employee.findByIdAndDelete(id);

    if (!deletedEmployee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    res.status(200).json({
      message: "Employee deleted successfully",
      employee: deletedEmployee,
    });
  } catch (error) {
    console.error("DELETE ERROR:", error);

    res.status(500).json({
      message: "Failed to delete employee",
      error: error.message,
    });
  }
});

module.exports = router;