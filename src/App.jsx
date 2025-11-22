import React, { useState, useEffect } from 'react';
import { Camera, Cpu, Gauge, Zap, Settings, User, LogOut, Menu, X, Save, Trash2, FileText, ArrowRight, Shield, Rocket, Brain } from 'lucide-react';

const RoboCloudHub = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('kinematics');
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
  }, []);

  useEffect(() => {
    if (activeTab === 'sensors' && isAuthenticated) {
      const interval = setInterval(simulateSensorData, 2000);
      return () => clearInterval(interval);
    }
  }, [activeTab, isAuthenticated]);

  const loadUserData = async () => {
    try {
      const authResult = await window.storage.get('robocloud_auth', false);
      if (authResult) {
        const auth = JSON.parse(authResult.value);
        setIsAuthenticated(true);
        setCurrentUser(auth.username);
        setShowLanding(false);
        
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
      try {
        await window.storage.set('robocloud_auth', JSON.stringify({ username, timestamp: Date.now() }), false);
        setCurrentUser(username);
        setIsAuthenticated(true);
        setShowLanding(false);
        await loadUserData();
      } catch (error) {
        console.error('Login failed:', error);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await window.storage.delete('robocloud_auth', false);
      setIsAuthenticated(false);
      setCurrentUser(null);
      setSavedProjects([]);
      setShowLanding(true);
    } catch (error) {
      console.error('Logout failed:', error);
    }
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
    try {
      await window.storage.set(`projects_${currentUser}`, JSON.stringify(updated), false);
      alert('Project saved successfully!');
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save project');
    }
  };

  const deleteProject = async (id) => {
    const updated = savedProjects.filter(p => p.id !== id);
    setSavedProjects(updated);
    try {
      await window.storage.set(`projects_${currentUser}`, JSON.stringify(updated), false);
    } catch (error) {
      console.error('Delete failed:', error);
    }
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

  // Landing Page
  if (showLanding && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse top-0 left-0"></div>
          <div className="absolute w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse bottom-0 right-0 animation-delay-2000"></div>
          <div className="absolute w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse top-1/2 left-1/2 animation-delay-4000"></div>
        </div>

        {/* Content */}
        <div className="relative z-10">
          {/* Navigation */}
          <nav className="px-6 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-xl">
                <Cpu className="w-8 h-8 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">RoboCloud Hub</span>
            </div>
            <button
              onClick={() => setShowLanding(false)}
              className="px-6 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 border border-white/20"
            >
              Sign In
            </button>
          </nav>

          {/* Hero Section */}
          <div className="max-w-7xl mx-auto px-6 py-20 text-center">
            <div className="inline-block mb-6 px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-full border border-cyan-500/30 backdrop-blur-sm">
              <span className="text-cyan-300 font-semibold">Next-Gen Robotics Platform</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Control Your Robots
              <br />
              <span className="bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">
                From Anywhere
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
              Advanced kinematics, real-time motor control, and comprehensive sensor monitoring in one powerful cloud platform. Built for the future of robotics.
            </p>

            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={() => setShowLanding(false)}
                className="group px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 flex items-center gap-2"
              >
                Get Started
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <a
                href="https://robocloud-dashboard.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-4 bg-white/10 backdrop-blur-md text-white rounded-xl font-bold text-lg hover:bg-white/20 transition-all duration-300 border border-white/20"
              >
                View Demo
              </a>
            </div>
          </div>

          {/* Features Grid */}
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-8 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300 group">
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Smart Kinematics</h3>
                <p className="text-gray-300">
                  Advanced forward kinematics calculations for precise robot arm positioning and movement planning.
                </p>
              </div>

              <div className="p-8 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300 group">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Motor Control</h3>
                <p className="text-gray-300">
                  Real-time motor speed and direction control with intuitive interfaces for precise movement.
                </p>
              </div>

              <div className="p-8 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300 group">
                <div className="w-14 h-14 bg-gradient-to-br from-pink-400 to-pink-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Gauge className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Live Sensors</h3>
                <p className="text-gray-300">
                  Monitor temperature, pressure, distance, and voltage in real-time with beautiful visualizations.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="max-w-7xl mx-auto px-6 py-12 border-t border-white/10">
            <div className="text-center text-gray-400">
              <p>© 2024 RoboCloud Hub. Powering the future of robotics.</p>
              <p className="mt-2">
                <a href="https://robocloud-dashboard.vercel.app/" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                  Live Demo
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Login Page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse top-0 left-0"></div>
          <div className="absolute w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse bottom-0 right-0"></div>
        </div>

        <div className="relative z-10 bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 w-full max-w-md border border-white/20">
          <button
            onClick={() => setShowLanding(true)}
            className="mb-4 text-gray-300 hover:text-white transition-colors flex items-center gap-2"
          >
            ← Back to Home
          </button>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-2xl mb-4 shadow-lg">
              <Cpu className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">Welcome Back</h1>
            <p className="text-gray-300">Sign in to access your robotics dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">Username</label>
              <input
                type="text"
                name="username"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm"
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">Password</label>
              <input
                type="password"
                name="password"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-white placeholder-gray-400 backdrop-blur-sm"
                placeholder="Enter password"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white py-3 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl shadow-lg border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-xl shadow-lg">
              <Cpu className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-purple-600 bg-clip-text text-transparent">
              RoboCloud Hub
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={saveProject}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 font-semibold"
            >
              <Save className="w-4 h-4" />
              Save Project
            </button>
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-slate-100 to-slate-200 rounded-xl">
              <User className="w-5 h-5 text-slate-600" />
              <span className="font-semibold text-slate-700">{currentUser}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Navigation Tabs */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-2 mb-6 flex flex-wrap gap-2 border border-gray-200">
          {[
            { id: 'kinematics', label: 'Kinematics', icon: Settings, gradient: 'from-blue-500 to-cyan-500' },
            { id: 'motors', label: 'Motor Control', icon: Zap, gradient: 'from-purple-500 to-pink-500' },
            { id: 'sensors', label: 'Sensors', icon: Gauge, gradient: 'from-green-500 to-emerald-500' },
            { id: 'projects', label: 'Projects', icon: FileText, gradient: 'from-orange-500 to-red-500' }
          ].map(({ id, label, icon: Icon, gradient }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                activeTab === id
                  ? `bg-gradient-to-r ${gradient} text-white shadow-lg`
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
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-6">
                Joint Angles (degrees)
              </h2>
              {Object.keys(jointAngles).map((joint) => (
                <div key={joint} className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {joint.toUpperCase()}: {jointAngles[joint]}°
                  </label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={jointAngles[joint]}
                    onChange={(e) => setJointAngles({ ...jointAngles, [joint]: parseInt(e.target.value) })}
                    className="w-full h-2 bg-gradient-to-r from-blue-200 to-cyan-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              ))}

              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-6 mt-8">
                Link Lengths (mm)
              </h2>
              {Object.keys(linkLengths).map((link) => (
                <div key={link} className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {link.toUpperCase()}
                  </label>
                  <input
                    type="number"
                    value={linkLengths[link]}
                    onChange={(e) => setLinkLengths({ ...linkLengths, [link]: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
              ))}

              <button
                onClick={calculateForwardKinematics}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 mt-6"
              >
                Calculate Position
              </button>
            </div>

            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-6">
                End Effector Position
              </h2>
              <div className="space-y-4">
                <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border-2 border-blue-200">
                  <div className="text-sm font-semibold text-blue-600 mb-1">X Position</div>
                  <div className="text-4xl font-bold text-blue-600">{endEffector.x} mm</div>
                </div>
                <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200">
                  <div className="text-sm font-semibold text-green-600 mb-1">Y Position</div>
                  <div className="text-4xl font-bold text-green-600">{endEffector.y} mm</div>
                </div>
                <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-200">
                  <div className="text-sm font-semibold text-purple-600 mb-1">Z Position</div>
                  <div className="text-4xl font-bold text-purple-600">{endEffector.z} mm</div>
                </div>
              </div>

              <div className="mt-6 p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border-2 border-slate-200">
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Workspace Visualization</h3>
                <div className="relative w-full h-64 bg-white rounded-xl overflow-hidden shadow-inner border-2 border-gray-200">
                  <svg className="w-full h-full">
                    <line x1="50%" y1="100%" x2="50%" y2="0%" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="6" />
                    <line x1="0%" y1="50%" x2="100%" y2="50%" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="6" />
                    <circle cx="50%" cy="50%" r="80" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                    <circle cx="50%" cy="50%" r="120" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                    <circle 
                      cx={`${50 + parseFloat(endEffector.x) / 5}%`} 
                      cy={`${50 - parseFloat(endEffector.z) / 5}%`} 
                      r="10" 
                      fill="url(#gradient1)"
                      className="drop-shadow-lg"
                    />
                    <defs>
                      <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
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
              <div key={motor.id} className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200">
                <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
                  {motor.name}
                </h3>
                
                <div className="mb-6">
                  <label className="flex items-center gap-3 p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl cursor-pointer hover:from-slate-100 hover:to-slate-200 transition-all">
                    <input
                      type="checkbox"
                      checked={motor.enabled}
                      onChange={(e) => updateMotor(motor.id, 'enabled', e.target.checked)}
                      className="w-5 h-5 text-purple-600 rounded"
                    />
                    <span className="font-semibold text-gray-700">Enable Motor</span>
                  </label>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Speed: {motor.speed}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={motor.speed}
                    disabled={!motor.enabled}
                    onChange={(e) => updateMotor(motor.id, 'speed', parseInt(e.target.value))}
                    className="w-full h-2 bg-gradient-to-r from-purple-200 to-pink-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Direction</label>
                  <select
                    value={motor.direction}
                    disabled={!motor.enabled}
                    onChange={(e) => updateMotor(motor.id, 'direction', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50"
                  >
                    <option value="CW">Clockwise</option>
                    <option value="CCW">Counter-Clockwise</option>
                  </select>
                </div>

                <div className={`w-full h-32 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                  motor.enabled
                    ? 'bg-gradient-to-br from-green-100 to-emerald-100 shadow-lg shadow-green-500/20'
                    : 'bg-gradient-to-br from-gray-100 to-gray-200'
                }`}>
                  <Zap className={`w-16 h-16 transition-all duration-300 ${
                    motor.enabled ? 'text-green-600 animate-pulse' : 'text-gray-400'
                  }`} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sensor Monitor */}
        {activeTab === 'sensors' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-700">Temperature</h3>
                <Gauge className="w-6 h-6 text-red-500" />
              </div>
              <div className="text-5xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent mb-2">
                {sensors.temperature}°C
              </div>
              <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-500 rounded-full"
                  style={{ width: `${(sensors.temperature / 50) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-700">Pressure</h3>
                <Gauge className="w-6 h-6 text-blue-500" />
              </div>
              <div className="text-5xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent mb-2">
                {sensors.pressure} kPa
              </div>
              <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-500 rounded-full"
                  style={{ width: `${((sensors.pressure - 95) / 10) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-700">Distance</h3>
                <Gauge className="w-6 h-6 text-green-500" />
              </div>
              <div className="text-5xl font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent mb-2">
                {sensors.distance} cm
              </div>
              <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${sensors.distance}%` }}
                />
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-700">Voltage</h3>
                <Gauge className="w-6 h-6 text-yellow-500" />
              </div>
              <div className="text-5xl font-bold bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent mb-2">
                {sensors.voltage}V
              </div>
              <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-500 rounded-full"
                  style={{ width: `${(sensors.voltage / 15) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Projects */}
        {activeTab === 'projects' && (
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg p-8 border border-gray-200">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-8">
              Saved Projects
            </h2>
            {savedProjects.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-orange-100 to-red-100 rounded-3xl mb-6">
                  <FileText className="w-12 h-12 text-orange-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Projects Yet</h3>
                <p className="text-gray-500">Start by saving your current work!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedProjects.map((project) => (
                  <div 
                    key={project.id} 
                    className="group border-2 border-gray-200 rounded-2xl p-6 hover:shadow-xl hover:border-orange-300 transition-all duration-300 bg-gradient-to-br from-white to-orange-50"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <h3 className="font-bold text-gray-800 text-lg mb-2">{project.name}</h3>
                    <p className="text-sm text-gray-600">
                      {new Date(project.timestamp).toLocaleDateString()} at{' '}
                      {new Date(project.timestamp).toLocaleTimeString()}
                    </p>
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