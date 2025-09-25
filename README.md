#This project is a modern, responsive chat UI for a group messaging application. Designed with a clean and vibrant aesthetic, it features gradient backgrounds, rounded message bubbles, and distinct user avatars. The interface includes a header with a group name and member count, a scrollable message log showing real-time conversations, and a text input field for sending new messages. The design prioritizes visual clarity and an engaging user experience, complete with subtle details like message timestamps and read receipts.
# Alignbox Chat UI

This project is a functional chat application built as an internship assignment for Alignbox. The UI is a faithful recreation of the design provided in the Figma link.

**Key Features:**

* **Real-time Messaging:** Users can send and receive messages instantly.
* **Database Integration:** All messages are stored and retrieved from a MySQL database.
* **Persistent Chat History:** Old messages are loaded upon a user joining the chat.
* **Responsive UI:** The chat interface is styled with CSS to match the Figma design.

**Technologies Used:**

* **Front-End:** HTML, CSS, JavaScript
* **Back-End:** Node.js, Express, Socket.IO
* **Database:** MySQL

  Sounds like you've made great progress\! Here are a short description for your `README.md` and a description for Git commit messages.

### README.md Description

```markdown
# Alignbox Chat UI

This project is a functional chat application built as an internship assignment for Alignbox. The UI is a faithful recreation of the design provided in the Figma link.

**Key Features:**

* **Real-time Messaging:** Users can send and receive messages instantly.
* **Database Integration:** All messages are stored and retrieved from a MySQL database.
* **Persistent Chat History:** Old messages are loaded upon a user joining the chat.
* **Responsive UI:** The chat interface is styled with CSS to match the Figma design.

**Technologies Used:**

* **Front-End:** HTML, CSS, JavaScript
* **Back-End:** Node.js, Express, Socket.IO
* **Database:** MySQL
```

-----

### Git Commit Descriptions (for Git Gum)

For Git commit messages, it's best to use a clear, concise format. The "Git Gum" or "50/72" rule is a good guideline: a short summary line (under 50 characters) followed by a more detailed body (wrapped at 72 characters) if needed.

Here are some example commit messages you could use for your project:

**Initial Setup:**

feat: Set up project structure and dependencies

Initial commit with all the necessary files and packages to run the application.
- Added `package.json` with Express, Socket.IO, and MySQL2.
- Created `index.js` for the server and `index.html` for the front-end.


**Front-End Work:**


feat: Implement chat UI from Figma design

Styled the chat interface using CSS to match the provided Figma link.
- Created the main chat container, message display area, and input form.
- Applied colors, fonts, and spacing based on the design.


**Back-End Logic:**

feat: Add real-time messaging with Socket.IO

Configured the server to handle real-time communication between clients.
- Implemented `socket.on` listeners for new connections and messages.
- Broadcasts messages to all connected clients.


**Database Integration:**


feat: Integrate MySQL for message persistence

Connected the application to a MySQL database to store and retrieve messages.
- Created a `messages` table if it doesn't exist.
- Implemented logic to save new messages and fetch chat history on load.


**Final Touches:**


refactor: Clean up code and add comments

Refactored back-end code for better readability and added comments to explain
key sections of the server logic.

**Live Demo**

LINK -- https://chat-app-git-main-vuppu-thanu-srees-projects.vercel.app/
