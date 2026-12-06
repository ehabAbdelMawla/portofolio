// EDIT THIS FILE. Each entry becomes one card in the projects grid (max 10 shown).
// Cover images live in assets/projects/. Replace a cover by dropping a file there and changing `image`
// (screenshots work best, about 16:10). `link` = live demo, `repo` = code; use "" to hide a button.
window.SITE_CONFIG = {
  whatsappNumber: "201284113003", // international format, no + or spaces
  // Profile photo: replace assets/profile.png (square works best), or change this path.
  profilePhoto: "assets/profile.png"
};

window.PROJECTS = [
  { title: "Kafka Live Tracker", description: "Learning Apache Kafka by building something real: share your phone's live GPS position and anyone with the link watches it move on a map.", tags: ["TypeScript", "Kafka"], image: "project-01.svg", link: "", repo: "https://github.com/ehabAbdelMawla/kafka-live-tracker" },
  { title: "Email Service", description: "Compose HTML emails, group recipients, send through a message queue and track delivery status per recipient.", tags: ["NestJS", "PostgreSQL", "RabbitMQ"], image: "project-02.svg", link: "", repo: "https://github.com/ehabAbdelMawla/Email-Service" },
  { title: "Auth Module (NestJS + React)", description: "Full-stack authentication with signup, login, protected routes and JWT. Built as a hiring task.", tags: ["NestJS", "React", "JWT"], image: "project-03.svg", link: "", repo: "https://github.com/ehabAbdelMawla/Easygenerator-Fullstack-Task" },
  { title: "Chat App", description: "Simple chat application over WebSocket with sending messages and typing events.", tags: ["Node.js", "WebSocket"], image: "project-04.svg", link: "", repo: "https://github.com/ehabAbdelMawla/Chat-App" },
  { title: "Quiz Server", description: "CRUD quiz API using GraphQL queries and mutations, storing data in a JSON file.", tags: ["TypeScript", "GraphQL"], image: "project-05.svg", link: "", repo: "https://github.com/ehabAbdelMawla/Quiz-Server" },
  { title: "Push Notification Service", description: "Server for sending custom push notifications to users.", tags: ["JavaScript", "Node.js"], image: "project-06.svg", link: "", repo: "https://github.com/ehabAbdelMawla/PushNotification-Service" },
  { title: "HTTPS to HTTP Proxy", description: "Node.js proxy that fixes mixed-content errors between an HTTPS front end and an HTTP back end.", tags: ["Node.js", "Proxy"], image: "project-07.svg", link: "", repo: "https://github.com/ehabAbdelMawla/Proxy" },
  { title: "img-loading", description: "React package that shows a placeholder image while the real image loads and an error image if loading fails.", tags: ["React", "JavaScript"], image: "project-08.svg", link: "", repo: "https://github.com/ehabAbdelMawla/img-loading" },
  { title: "Custom Electron Titlebar", description: "React package that adds a custom title bar to Electron apps.", tags: ["React", "Electron"], image: "project-09.svg", link: "", repo: "https://github.com/ehabAbdelMawla/custom-react-electron-titlebar" },
  { title: "AR Image Tracking", description: "Minimal example of image tracking in the browser with AR.js and MindAR: detects a target image through the camera and overlays an image.", tags: ["AR.js", "MindAR"], image: "project-10.svg", link: "", repo: "https://github.com/ehabAbdelMawla/mindar-image-tracking" }
];
