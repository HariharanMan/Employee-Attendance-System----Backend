🚀 Employee Attendance System – Backend

A complete attendance tracking backend with Employee and Manager roles.
Built using Node.js, Express, and MongoDB/PostgreSQL (MongoDB recommended).

📌 Tech Stack
Layer	Technology
Backend	Node.js, Express.js
Database	MongoDB (Mongoose) / PostgreSQL
Frontend	React.js + Redux Toolkit / Zustand
🎯 Project Overview

This backend powers an employee attendance system with two user roles:

👨‍💼 Manager

View and manage attendance

Track team performance

Export reports

See dashboards and trends

👨‍🔧 Employee

Mark check-in & checkout

View attendance history

View monthly summary

Personal dashboard & profile

📁 Directory Structure
backend/
│── controllers/
│── middleware/
│── models/
│── routes/
│── database/
│── server.js
│── .env
│── package.json

🛠️ Installation & Setup
1️⃣ Clone the Repository
git clone https://github.com/your-username/employee-attendance-backend.git
cd employee-attendance-backend

2️⃣ Install Dependencies
npm install

3️⃣ Create .env file
PORT=5000
MONGO_URI=mongodb://localhost:27017/attendanceDB
JWT_SECRET=your_secret_key
JWT_EXPIRES=7d

4️⃣ Start the Server
npm run dev   # development (nodemon)
npm start     # production

🧪 API Endpoints
🔐 Auth Routes
Method	Endpoint	Description
POST	/api/auth/register	Register new employee/manager
POST	/api/auth/login	Login & get token
GET	/api/auth/me	Fetch logged-in user
👨‍🔧 Employee APIs
Method	Endpoint	Description
POST	/api/attendance/checkin	Mark check-in
POST	/api/attendance/checkout	Mark check-out
GET	/api/attendance/my-history	Get attendance records
GET	/api/attendance/my-summary	Monthly summary
GET	/api/attendance/today	Today's status
👨‍💼 Manager APIs
Method	Endpoint	Description
GET	/api/attendance/all	Attendance for all employees
GET	/api/attendance/employee/:id	Attendance of a specific employee
GET	/api/attendance/summary	Team attendance summary
GET	/api/attendance/export	Export CSV
GET	/api/attendance/today-status	Today's present list
📊 Dashboard APIs
Method	Endpoint	Description
GET	/api/dashboard/employee	Employee dashboard stats
GET	/api/dashboard/manager	Manager overview dashboard
🧱 Database Schema
📌 Users Collection
{
  "id": "ObjectId",
  "name": "string",
  "email": "string",
  "password": "hashed string",
  "role": "employee | manager",
  "employeeId": "EMP001",
  "department": "IT",
  "createdAt": "Date"
}

📌 Attendance Collection
{
  "id": "ObjectId",
  "userId": "ObjectId",
  "date": "YYYY-MM-DD",
  "checkInTime": "Date",
  "checkOutTime": "Date",
  "status": "present | late | half-day | absent",
  "totalHours": 7.5,
  "createdAt": "Date"
}

📅 Feature Requirements
🔹 Employee Dashboard

Check-in / Check-out button

Monthly stats:

Present

Absent

Late

Total Hours

Recent attendance

Today status

🔹 Manager Dashboard

Total employees

Today's present count

Absent list

Late arrivals

Weekly trend graph (API-supported)

Department-wise attendance

🔹 Reports Page (Manager)

Select date range

Filter by employee

Generate CSV

Show detailed table

🧪 Sample Seed Data
Example Employee
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "role": "employee",
  "employeeId": "EMP001",
  "department": "IT"
}

Example Manager
{
  "name": "Manager One",
  "email": "manager@example.com",
  "password": "123456",
  "role": "manager"
}

🧩 Environment Variables Example

Create .env.example:

PORT=
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES=

🧰 How to Run
Backend
npm run dev

Frontend (React)
npm run dev

🖼️ Screenshots (Add Your Own)

Login Page

Dashboard

Attendance Check-in

Manager Dashboard

Reports Page
