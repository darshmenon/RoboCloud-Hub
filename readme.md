# RoboCloud Hub

A scalable cloud-based robotics dashboard designed for real-time control, kinematics computation, and sensor monitoring. RoboCloud Hub enables advanced robotic experimentation through an interactive and intuitive web platform.

---

## Overview

RoboCloud Hub is a modern cloud robotics control system that integrates kinematics calculation, multi-motor actuation, project configuration storage, and real-time sensor visualization. It is built for students, researchers, and engineers who want a powerful web-based robotics interface without hardware dependencies.

---

## Key Features

### Smart Kinematics Calculator

* Forward kinematics support for 3-DOF robotic arms
* Real-time end-effector coordinate computation
* Adjustable link lengths and joint angles
* Graphical workspace visualization

### Real-Time Motor Control

* Control up to three motors simultaneously
* Adjustable speed (0–100%)
* Clockwise and counterclockwise rotation
* Enable and disable individual motors
* Live status indicators

### Sensor Monitoring Dashboard

* Real-time temperature, pressure, distance, and voltage readings
* Auto-refresh cycle every 2 seconds
* Gauge-based visualization with progress bars

### Project Management and Persistence

* Save and load robotic configurations
* Project-specific user storage
* Delete and organize stored profiles
* Automatic persistence using browser storage

### User Interface

* Minimal and modern glass-styled UI
* Fully responsive and touch friendly
* Fast and lightweight rendering
* Smooth transitions and interaction flow

---

## Getting Started

### Prerequisites

* Node.js v16+
* npm or yarn

### Installation

```bash
git clone https://github.com/yourusername/robocloud-hub.git
cd robocloud-hub
npm install
npm run dev
```

Open in browser:

```
http://localhost:5173
```

---

## Project Structure

```
RoboCloud-Hub/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── components/
└── README.md
```

---

## How to Use

### Landing Page

* Navigate to the home page and select Get Started to begin

### Authentication

* Enter any username and password to sign in
* Session automatically persists

### Kinematics Panel

* Adjust joint angles (J1, J2, J3)
* Set link lengths (L1, L2, L3)
* Click Calculate Position
* View computed X, Y, Z coordinates

### Motor Control Page

* Enable motors individually
* Adjust rotation speed and direction
* Monitor current status visually

### Sensor Monitoring Page

* Displays simulated or real sensor values
* Auto-updates every 2 seconds

### Project Management Page

* Save or delete project configurations
* View and load stored profiles

---

## Technologies Used

| Technology          | Purpose                      |
| ------------------- | ---------------------------- |
| React 18            | Application framework        |
| Vite                | Development and build system |
| Tailwind CSS        | Styling and layout           |
| Lucide React        | Icon assets                  |
| Browser Storage API | Persistent project storage   |

---

## Build and Deployment

### Build for Production

```bash
npm run build
npm run preview
```

### Deployment Options

* Vercel (recommended for fastest setup)
* Netlify drag-and-drop deployment
* Any static hosting supporting Vite builds

---

## Configuration

### Storage Functionality

```javascript
const saveData = async (key, value, shared = false) => {
  await window.storage.set(key, JSON.stringify(value), shared);
};
```

### Sensor Refresh Interval

```javascript
const interval = setInterval(simulateSensorData, 2000)
```

---

## Roadmap

* Inverse kinematics support
* 3D visualization workspace
* Hardware communication via API
* Trajectory planner
* Multi-user project sharing
* Custom robotic arm models
* Advanced analytics engine
* Mobile application support

---

## License

This project is licensed under the MIT License. See the LICENSE file for more information.

---

## Support

For help or feedback:

* Open an issue on GitHub
* Submit a feature request
* Contact maintainers directly

---

## Contributions

Contributions are welcome.
Please submit pull requests via GitHub with clear descriptions.

