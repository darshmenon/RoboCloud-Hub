import React, { useState, useEffect } from 'react';
import { Camera, Cpu, Gauge, Zap, Settings, User, LogOut, Menu, X, Save, Trash2, FileText } from 'lucide-react';

const RoboCloudHub = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('kinematics');
  const [menuOpen, setMenuOpen] = useState(false);
  const [savedProjects, setSavedProjects] = useState([]);

  // Kinematics Calculator State
  const [jointAngles, setJointAngles] = useState({ j1: 0, j2: 0, j3: 0 });
  const [linkLengths, setLinkLengths] = useState({ l1: 100, l2: 80, l3: 60 });
  const [endEffector, setEndEffector] = useState({ x: 0, y: 0, z: 0 });

  // Motor Controller State
  const [motors, setMotors] = useState([
    { id: 1, name: 'Motor 1', speed: 0, direction: 'CW', enabled: false },
    { id: 2, name: 'Motor 2', speed: 0, direction: 'CW', enabled: false },
    { id: 3, name: 'Motor 3', speed: 0, direction: 'CW', enabled: false }
  ]);

  // Sensor Monitor State
  const [sensors, setSensors] = useState({
    temperature: 25,
    pressure: 101.3,
    distance: 50,
    voltage: 12.0
  });

  // Load data from storage
  useEffect(() => {
    loadUserData();
    if (activeTab === 'sensors') {
      const interval = setInterval(simulateSensorData, 2000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  const loadUserData = async () => {
    try {
      const authResult = await window.storage.get('robocloud_auth', false);
      if (authResult) {
        const auth = JSON.parse(authResult.value);
        setIsAuthenticated(true);
        setCurrentUser(auth.username);
        
        const projectsResult = await window.storage.get(`projects_${auth.username}`, false);
        if (projectsResult) {
          setSavedProjects(JSON.parse(projectsResult.value));
        }
      }
    } catch (error) {
      console.log('No existing session');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;

    if (username && password) {
      await window.storage.set('robocloud_auth', JSON.stringify({ username, timestamp: Date.now() }), false);
      setCurrentUser(username);
      setIsAuthenticated(true);
      loadUserData();
    }
  };

  const handleLogout = async () => {
    await window.storage.delete('robocloud_auth', false);
    setIsAuthenticated(false);
    setCurrentUser(null);
    setSavedProjects([]);
  };

  const saveProject = async () => {
    const project = {
      id: Date.now(),
      name: `Project ${savedProjects.length + 1}`,
      timestamp: new Date().toISOString(),
      data: { jointAngles, linkLengths, motors, sensors }
    };

    const updated = [...savedProjects, project];
    setSavedProjects(updated);
    await window.storage.set(`projects_${currentUser}`, JSON.stringify(updated), false);
    alert('Project saved successfully!');
  };

  const deleteProject = async (id) => {
    const updated = savedProjects.filter(p => p.id !== id);
    setSavedProjects(updated);
    await window.storage.set(`projects_${currentUser}`, JSON.stringify(updated), false);
  };

  const calculateForwardKinematics = () => {
    const { j1, j2, j3 } = jointAngles;
    const { l1, l2, l3 } = linkLengths;

    const j1Rad = (j1 * Math.PI) / 180;
    const j2Rad = (j2 * Math.PI) / 180;
    const j3Rad = (j3 * Math.PI) / 180;

    const x = Math.cos(j1Rad) * (l1 * Math.cos(j2Rad) + l2 * Math.cos(j2Rad + j3Rad));
    const y = Math.sin(j1Rad) * (l1 * Math.cos(j2Rad) + l2 * Math.cos(j2Rad + j3Rad));
    const z = l1 * Math.sin(j2Rad) + l2 * Math.sin(j2Rad + j3Rad) + l3;

    setEndEffector({ x: x.toFixed(2), y: y.toFixed(2), z: z.toFixed(2) });
  };

  const updateMotor = (id, field, value) => {
    setMotors(motors.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const simulateSensorData = () => {
    setSensors({
      temperature: (20 + Math.random() * 10).toFixed(1),
      pressure: (100 + Math.random() * 5).toFixed(1),
      distance: (Math.random() * 100).toFixed(1),
      voltage: (11 + Math.random() * 2).toFixed(2)
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
              <Cpu className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">RoboCloud Hub</h1>
            <p className="text-gray-600 mt-2">Your Robotics Control Center</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                type="text"
                name="username"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                name="password"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter password"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cpu className="w-8 h-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-800">RoboCloud Hub</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={saveProject} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Save className="w-4 h-4" />
              Save Project
            </button>
            <div className="flex items-center gap-2 text-gray-700">
              <User className="w-5 h-5" />
              <span className="font-medium">{currentUser}</span>
            </div>
            <button onClick={handleLogout} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm p-2 mb-6 flex flex-wrap gap-2">
          {[
            { id: 'kinematics', label: 'Kinematics', icon: Settings },
            { id: 'motors', label: 'Motor Control', icon: Zap },
            { id: 'sensors', label: 'Sensors', icon: Gauge },
            { id: 'projects', label: 'Projects', icon: FileText }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === id
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>

        {/* Kinematics Calculator */}
        {activeTab === 'kinematics' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Joint Angles (degrees)</h2>
              {Object.keys(jointAngles).map((joint) => (
                <div key={joint} className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {joint.toUpperCase()}: {jointAngles[joint]}°
                  </label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={jointAngles[joint]}
                    onChange={(e) => setJointAngles({ ...jointAngles, [joint]: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
              ))}

              <h2 className="text-xl font-bold text-gray-800 mb-4 mt-6">Link Lengths (mm)</h2>
              {Object.keys(linkLengths).map((link) => (
                <div key={link} className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {link.toUpperCase()}
                  </label>
                  <input
                    type="number"
                    value={linkLengths[link]}
                    onChange={(e) => setLinkLengths({ ...linkLengths, [link]: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}

              <button
                onClick={calculateForwardKinematics}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors mt-4"
              >
                Calculate Position
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">End Effector Position</h2>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-sm text-gray-600">X Position</div>
                  <div className="text-3xl font-bold text-blue-600">{endEffector.x} mm</div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="text-sm text-gray-600">Y Position</div>
                  <div className="text-3xl font-bold text-green-600">{endEffector.y} mm</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="text-sm text-gray-600">Z Position</div>
                  <div className="text-3xl font-bold text-purple-600">{endEffector.z} mm</div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-2">Workspace Visualization</h3>
                <div className="relative w-full h-64 bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
                  <svg className="w-full h-full">
                    <line x1="50%" y1="100%" x2="50%" y2="0%" stroke="#ddd" strokeWidth="1" strokeDasharray="4" />
                    <line x1="0%" y1="50%" x2="100%" y2="50%" stroke="#ddd" strokeWidth="1" strokeDasharray="4" />
                    <circle cx="50%" cy="50%" r="80" fill="none" stroke="#e5e7eb" strokeWidth="2" />
                    <circle cx="50%" cy="50%" r="120" fill="none" stroke="#e5e7eb" strokeWidth="2" />
                    <circle 
                      cx={`${50 + parseFloat(endEffector.x) / 5}%`} 
                      cy={`${50 - parseFloat(endEffector.z) / 5}%`} 
                      r="8" 
                      fill="#4f46e5"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Motor Control */}
        {activeTab === 'motors' && (
          <div className="grid md:grid-cols-3 gap-6">
            {motors.map((motor) => (
              <div key={motor.id} className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">{motor.name}</h3>
                
                <div className="mb-4">
                  <label className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      checked={motor.enabled}
                      onChange={(e) => updateMotor(motor.id, 'enabled', e.target.checked)}
                      className="w-5 h-5 text-indigo-600"
                    />
                    <span className="font-medium text-gray-700">Enable Motor</span>
                  </label>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Speed: {motor.speed}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={motor.speed}
                    disabled={!motor.enabled}
                    onChange={(e) => updateMotor(motor.id, 'speed', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Direction</label>
                  <select
                    value={motor.direction}
                    disabled={!motor.enabled}
                    onChange={(e) => updateMotor(motor.id, 'direction', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="CW">Clockwise</option>
                    <option value="CCW">Counter-Clockwise</option>
                  </select>
                </div>

                <div className={`w-full h-24 rounded-lg flex items-center justify-center ${
                  motor.enabled ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <Zap className={`w-12 h-12 ${motor.enabled ? 'text-green-600' : 'text-gray-400'}`} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sensor Monitor */}
        {activeTab === 'sensors' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700">Temperature</h3>
                <Gauge className="w-6 h-6 text-red-500" />
              </div>
              <div className="text-4xl font-bold text-gray-800">{sensors.temperature}°C</div>
              <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-500 transition-all duration-300"
                  style={{ width: `${(sensors.temperature / 50) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700">Pressure</h3>
                <Gauge className="w-6 h-6 text-blue-500" />
              </div>
              <div className="text-4xl font-bold text-gray-800">{sensors.pressure} kPa</div>
              <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${((sensors.pressure - 95) / 10) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700">Distance</h3>
                <Gauge className="w-6 h-6 text-green-500" />
              </div>
              <div className="text-4xl font-bold text-gray-800">{sensors.distance} cm</div>
              <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all duration-300"
                  style={{ width: `${sensors.distance}%` }}
                />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700">Voltage</h3>
                <Gauge className="w-6 h-6 text-yellow-500" />
              </div>
              <div className="text-4xl font-bold text-gray-800">{sensors.voltage}V</div>
              <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-500 transition-all duration-300"
                  style={{ width: `${(sensors.voltage / 15) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Projects */}
        {activeTab === 'projects' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Saved Projects</h2>
            {savedProjects.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>No saved projects yet. Start by saving your current work!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedProjects.map((project) => (
                  <div key={project.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-800">{project.name}</h3>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600">{new Date(project.timestamp).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoboCloudHub;