# SaaS Project (Task / Issue Management System)

## Project Overview

This is a full-stack SaaS-based task and issue management system built using Django and a React frontend. The application allows users to create projects, manage tasks and issues, assign members, and track progress.

An analytics dashboard is included to provide insights into project activity, task distribution, and overall performance.

---

## Tech Stack

### Backend

* Django
* Django REST Framework (DRF)
* MySQL (can be upgraded to PostgreSQL)

### Frontend

* React.js
* Axios
* Tailwind CSS / Custom CSS

### Tools

* Git and GitHub
* VS Code

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Jijil11/Mini-Saas-Project.git
cd Mini-Saas-Project
```

---

### 2. Backend Setup

```bash
cd saas
python -m venv venv
```

Activate virtual environment:

Windows:

```bash
venv\\Scripts\\activate
```

```bash
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run migrations:

```bash
python manage.py makemigrations
python manage.py migrate
```

Start server:

```bash
python manage.py runserver
```

---

### 3. Frontend Setup

```bash
cd "saas frontend"
npm install
npm start
```

---

## Architecture

The project follows a modular architecture with clear separation of concerns.

### Backend

* Models define database structure
* Serializers handle data conversion
* Views and services manage business logic
* Permissions control access

### Frontend

* Components handle UI
* Pages represent features
* Axios manages API communication

### Flow

Frontend → API → Backend → Database → Response → UI update

---

## Features

* User authentication
* Project and task management
* Role-based access control
* Analytics dashboard for insights and tracking

---

## Future Improvements

* Deployment on cloud platforms
* Real-time updates using WebSockets
* Enhanced analytics and reporting

---

## Contact

Developed by Jijil Kumar M N
Email: [jijiltecholas@gmail.com](mailto:jijiltecholas@gmail.com)
