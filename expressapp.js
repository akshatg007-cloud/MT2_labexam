import express from "express";

const app = express();
const PORT = 5000;

const employees = [
  { id: 1, name: "Anil Kumar", department: "HR", designation: "Manager", salary: 55000, leavesLeft: 12 },
  { id: 2, name: "Pooja Sharma", department: "IT", designation: "Developer", salary: 60000, leavesLeft: 8 },
  { id: 3, name: "Rahul Verma", department: "IT", designation: "Tester", salary: 45000, leavesLeft: 0 },
];

const requiredFields = ["id", "name", "department", "designation", "salary", "leavesLeft"];

const isPositiveNumber = (value) => typeof value === "number" && value > 0;
const findEmployeeIndex = (id) => employees.findIndex((employee) => employee.id === Number(id));

// Logging middleware (first, so every request is logged)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(express.json());

// Q1: HTML responses
app.get("/", (req, res) => {
  res.status(200).send("<h1>Welcome to TechNova Solutions</h1><p>Employee Directory Application</p>");
});

app.get("/contact", (req, res) => {
  res.status(200).send(`
    <h1>TechNova Solutions</h1>
    <p>Address: 12, Sector 62, Noida, Uttar Pradesh</p>
    <p>Working Hours: Monday to Friday, 9:00 AM to 6:00 PM</p>
  `);
});

// Q2: JSON responses
app.get("/employees", (req, res) => {
  const { department } = req.query;
  if (!department) {
    return res.status(200).json(employees);
  }
  const filtered = employees.filter(
    (employee) => employee.department.toLowerCase() === String(department).toLowerCase()
  );
  res.status(200).json(filtered);
});

app.get("/employees/:id", (req, res) => {
  const index = findEmployeeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Employee not found" });
  }
  res.status(200).json(employees[index]);
});

// Q3: Add, update and delete
app.post("/employees", (req, res) => {
  const body = req.body ?? {};
  const missing = requiredFields.filter((field) => body[field] === undefined || body[field] === "");

  if (missing.length > 0) {
    return res.status(400).json({ message: `Missing fields: ${missing.join(", ")}` });
  }
  if (!isPositiveNumber(body.salary)) {
    return res.status(400).json({ message: "Salary must be a positive number" });
  }
  if (findEmployeeIndex(body.id) !== -1) {
    return res.status(409).json({ message: "Employee id already exists" });
  }

  const { id, name, department, designation, salary, leavesLeft } = body;
  const newEmployee = { id: Number(id), name, department, designation, salary, leavesLeft };
  employees.push(newEmployee);
  res.status(201).json({ message: "Employee added successfully", employee: newEmployee });
});

app.put("/employees/:id", (req, res) => {
  const index = findEmployeeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Employee not found" });
  }

  const updates = req.body ?? {};
  if (updates.salary !== undefined && !isPositiveNumber(updates.salary)) {
    return res.status(400).json({ message: "Salary must be a positive number" });
  }

  employees[index] = { ...employees[index], ...updates, id: employees[index].id };
  res.status(200).json({ message: "Employee updated successfully", employee: employees[index] });
});

app.delete("/employees/:id", (req, res) => {
  const index = findEmployeeIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Employee not found" });
  }
  const [deletedEmployee] = employees.splice(index, 1);
  res.status(200).json({ message: "Employee deleted successfully", employee: deletedEmployee });
});

// Q4: Unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Q4: Error handling
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
