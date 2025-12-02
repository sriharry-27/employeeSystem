# ✅ **README.md (Complete & GitHub-Ready)**

# Employee Directory System

**ASP.NET Core 8 Web API + React 18 + SQL Server**
A fully-featured Employee Directory Management System with CRUD operations, soft delete & restore, search, validation, and modern UI.

---

## 🚀 Features

* ✔️ Add, edit, delete employees
* ✔️ Soft delete → Previous Employees section
* ✔️ Restore deleted employees
* ✔️ Permanent delete option
* ✔️ Search across ALL employees
* ✔️ Real-time validation (frontend + backend)
* ✔️ API with Clean Architecture principles
* ✔️ SQL Server + EF Core Migrations
* ✔️ Modern React UI with Bootstrap 5
* ✔️ Toast notifications & animations

---

# 🏗️ Project Architecture

```
EmployeeDirectory/
├── backend/
│   └── EmployeeAPI/
│       ├── Controllers/
│       ├── Models/
│       ├── Data/
│       ├── Migrations/
│       └── Program.cs
│
└── frontend/
    └── employee-ui/
        ├── src/
        ├── public/
        ├── package.json
        └── App.js
```

---

# 🛠️ Technology Stack

### **Backend**

* .NET 8 Web API
* EF Core 8
* SQL Server 2022
* Swagger API Docs

### **Frontend**

* React 18
* Bootstrap 5
* Axios
* React Toastify

---

# ⚙️ Backend Setup (API)

### 1️⃣ Navigate to backend folder

```sh
cd EmployeeDirectory/backend/EmployeeAPI
```

### 2️⃣ Install Dependencies

```sh
dotnet restore
```

### 3️⃣ Update Database

```sh
dotnet ef database update
```

### 4️⃣ Run API

```sh
dotnet run
```

API runs at:
👉 **[https://localhost:5082](https://localhost:5082)**
Swagger UI:
👉 **[https://localhost:5082/swagger](https://localhost:5082/swagger)**

---

# 🎨 Frontend Setup (React)

### 1️⃣ Navigate to frontend

```sh
cd EmployeeDirectory/frontend/employee-ui
```

### 2️⃣ Install packages

```sh
npm install
```

### 3️⃣ Start frontend

```sh
npm start
```

Runs at:
👉 **[http://localhost:3000](http://localhost:3000)**

---

# 🗄️ Database Migrations

### Create migration

```sh
dotnet ef migrations add InitialCreate
```

### Apply migration

```sh
dotnet ef database update
```

---

# 🔍 API Endpoints

| Method | Endpoint                      | Description            |
| ------ | ----------------------------- | ---------------------- |
| GET    | /api/employees                | Get active employees   |
| GET    | /api/employees/previous       | Get inactive employees |
| GET    | /api/employees/{id}           | Get employee by ID     |
| GET    | /api/employees/search?query=  | Search employees       |
| POST   | /api/employees                | Create employee        |
| PUT    | /api/employees/{id}           | Update employee        |
| DELETE | /api/employees/{id}           | Soft delete            |
| DELETE | /api/employees/{id}/permanent | Hard delete            |
| POST   | /api/employees/{id}/restore   | Restore employee       |

---

# 💡 Best Practices Used

* Clean Architecture patterns
* Controller-service separation
* EF Core fluent configuration
* DTO validation + annotations
* CORS configured for React
* API logging with ILogger
* React state separation & reusable components

---

# 🧪 Testing

### Backend Tests:

* Use Swagger for manual API testing
* Postman for CRUD testing

### Frontend Tests:

* Form field validation
* Search results
* Soft delete & restore workflows

---

# 🧰 Troubleshooting

### ❌ API not connecting to database?

* Check `appsettings.json`
* Ensure SQL Server is running
* Enable `TrustServerCertificate=true`

### ❌ React cannot reach backend?

Add correct API URL in:

```
employee-ui/src/services/employeeService.js
```