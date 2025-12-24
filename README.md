# To-Do Web Application

A complete, modern To-Do web application built with HTML, CSS, and JavaScript that connects to JSON Server for persistent data storage.

## Features

### Core Functionality
- ✅ **Add Tasks** - Create new tasks with title, description, category, and due date
- ✅ **Display Tasks** - View all tasks in a clean, modern card layout
- ✅ **Mark Complete** - Toggle task completion status with checkboxes
- ✅ **Edit Tasks** - Modify existing tasks with inline editing
- ✅ **Delete Tasks** - Remove tasks with confirmation dialog

### Advanced Features
- 🔍 **Search** - Real-time search across task titles and descriptions
- 🏷️ **Category Filter** - Filter tasks by Work, Personal, or Shopping categories
- 📅 **Sorting** - Sort tasks by due date, title, or category
- 🌙 **Dark Theme** - Toggle between light and dark modes with persistence

### Technical Features
- 🌐 **REST API Integration** - Full CRUD operations using JSON Server
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile
- ⚡ **Real-time Updates** - Instant UI updates with server synchronization
- 🎨 **Modern UI** - Clean, professional design with smooth animations
- 🔄 **Loading States** - Visual feedback during API operations
- ❌ **Error Handling** - Graceful error handling with user feedback

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the JSON Server:**
   ```bash
   npm run server
   ```
   This will start the server on `http://localhost:3000`

3. **Open the application:**
   Open `index.html` in your web browser or serve it using a local server.

### Alternative Setup
If you prefer to install JSON Server globally:
```bash
npm install -g json-server
json-server --watch db.json --port 3000
```

## API Endpoints

The application uses the following REST API endpoints:

- `GET /todos` - Fetch all tasks
- `GET /todos?q=searchText` - Search tasks
- `GET /todos?category=work` - Filter by category
- `GET /todos?_sort=dueDate&_order=asc` - Sort tasks
- `POST /todos` - Create new task
- `PATCH /todos/:id` - Update existing task
- `DELETE /todos/:id` - Delete task

## Data Structure

Each task contains the following fields:
```json
{
  "id": 1,
  "title": "Task title",
  "description": "Task description",
  "category": "work|personal|shopping",
  "dueDate": "2024-01-15",
  "completed": false
}
```

## Usage

### Adding a Task
1. Click the "+ Add Task" button
2. Fill in the required fields (title, category, due date)
3. Optionally add a description
4. Click "Save Task"

### Managing Tasks
- **Complete**: Check the checkbox next to any task
- **Edit**: Click the "Edit" button on any task card
- **Delete**: Click the "Delete" button and confirm

### Filtering and Search
- **Search**: Type in the search box to find tasks by title or description
- **Filter**: Click category buttons (All, Work, Personal, Shopping)
- **Sort**: Use the dropdown to sort by due date, title, or category

### Theme Toggle
Click the moon/sun icon in the header to switch between light and dark themes.

## File Structure

```
todo-app/
├── index.html          # Main HTML file
├── styles.css          # CSS styles with theme support
├── script.js           # JavaScript application logic
├── db.json            # JSON Server database
├── package.json       # Node.js dependencies
└── README.md          # This file
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.