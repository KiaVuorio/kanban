CT30A3204 Advanced Web Applications - Project 

Kia Vuorio 

 

This project is auth-based react app, kanban board.  Users can register, login and access a protected board page.  

Technology choices: 

React as a frontend framework 
-To build dynamic user interfaces and component-based architecture 

React router DOM as router 
-Handles client-side navigation and protects routes 

Axios as HTTP requests 
-Makes sure there is reliable communication with baackend using HTTP 

Tailwind CSS as UI styling 
-For fast and responsive UI without traditional stylesheets 

React hooks like useState and useEffect as state management 
-Streamlines state management in function components 

JWT tokens as local storage 
-Securily stores tokens to protect routes 

Backend: Node.js/Express API 
-Serves the authentication logic and data 
-runs on localhost:5001 
 

Installation guidelines: 

npm install 
npm run dev 
Backend and frontend are both running so I run them in seperate terminals 
 

 

User manual: 

Authentication/Log in/Register 
    -Users are redirecting to registration page, users must fill in username and password. 
    -After registration, users are redirected to Login Page. Also an option if you have an account you can click Login so no multiple registrations with the same name. 
    -With succesfull login, users are redirected to Board Page, where columns and cards are 
    -The JWT token is stored in localStorage and it protects the routes 
 

Task Board 
    -Add, remove, and rename columns 
    -Add, move, and delete cards 
    -Double-click any editable text to update headers or card descriptions 
    -Set card colors for visual organization 
    -Search cards by keyword using a built-in filter 
    -Securely logout when finished 
 

 

 

 

List of features implemented and points aiming at: 

Feature and points
Basic features with well written documentation 
Add/remove/rename columns to/of their own board 
Add/move/remove cards on/of their own board 
Cards should be movable to both up and down and between columns (you can simply build buttons or have drag and drop feature) 
Logout  
25 points

Utilization of a frontside framework, such as React 
3 points

User can set the color of a card 
1 point

Provide a search that can filter out only those cards that have the searched keyword 
3 points

User has the option just to double click any edible content (like header or card description) and edit it 
4 points

TOTAL : 36 

 

 

AI USAGE: 

ChatGPT 

Giving the structure of the project folder 
Helped with using right typescript so no any types in the code 
Helping how to compound some of the features like changing cards position 
Provided suggestions for frontend architecture and routing logic 
All code and written content was ultimately created, reviewed, and finalized by the developer. AI tools were used for inspiration and assistance, not for replacing original work. The final logic, structure, and decisions were manually implemented by the developer. 

 

 

 