import React, { useState, useEffect } from 'react';
import { Cpu, Gauge, Zap, Settings, User, LogOut, Save, Trash2, FileText, ArrowRight, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';

const RoboCloudHub = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('kinematics');
  const [savedProjects, setSavedProjects] = useState<any[]>([]);

  // Kinematics Calculator State
  const [jointAngles, setJointAngles] = useState({ j1: 0, j2: 0, j3: 0 });
  const [linkLengths, setLinkLengths] = useState({ l1: 100, l2: 80, l3: 60 });
  const [endEffector, setEndEffector] = useState({ x: '0.00', y: '0.00', z: '0.00' });

  // Motor Controller State
  const [motors, setMotors] = useState([
    { id: 1, name: 'Motor 1', speed: 0, direction: 'CW', enabled: false },
    { id: 2, name: 'Motor 2', speed: 0, direction: 'CW', enabled: false },
    { id: 3, name: 'Motor 3', speed: 0, direction: 'CW', enabled: false }
  ]);

  // Sensor Monitor State
  const [sensors, setSensors] = useState({
    temperature: '25.0',
    pressure: '101.3',
    distance: '50.0',
    voltage: '12.00'
  });

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    if (activeTab === 'sensors' && isAuthenticated) {
      const interval = setInterval(simulateSensorData, 2000);
      return () => clearInterval(interval);
    }
  }, [activeTab, isAuthenticated]);

  const loadUserData = () => {
    try {
      const authData = localStorage.getItem('robocloud_auth');
      if (authData) {
        const auth = JSON.parse(authData);
        setIsAuthenticated(true);
        setCurrentUser(auth.username);
        setShowLanding(false);
        
        const projectsData = localStorage.getItem(`projects_${auth.username}`);
        if (projectsData) {
          setSavedProjects(JSON.parse(projectsData));
        }
      }
    } catch (error) {
      console.log('No existing session');
    }
  };

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;

    if (username && password) {
      try {
        localStorage.setItem('robocloud_auth', JSON.stringify({ username, timestamp: Date.now() }));
        setCurrentUser(username);
        setIsAuthenticated(true);
        setShowLanding(false);
        loadUserData();
      } catch (error) {
        console.error('Login failed:', error);
      }
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('robocloud_auth');
      setIsAuthenticated(false);
      setCurrentUser(null);
      setSavedProjects([]);
      setShowLanding(true);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const saveProject = () => {
    const project = {
      id: Date.now(),
      name: `Project ${savedProjects.length + 1}`,
      timestamp: new Date().toISOString(),
      data: { jointAngles, linkLengths, motors, sensors }
    };

    const updated = [...savedProjects, project];
    setSavedProjects(updated);
    try {
      localStorage.setItem(`projects_${currentUser}`, JSON.stringify(updated));
      alert('Project saved successfully!');
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save project');
    }
  };

  const deleteProject = (id: number) => {
    const updated = savedProjects.filter(p => p.id !== id);
    setSavedProjects(updated);
    try {
      localStorage.setItem(`projects_${currentUser}`, JSON.stringify(updated));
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

  const updateMotor = (id: number, field: string, value: any) => {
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        {/* Navigation */}
        <nav className="px-6 py-4 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Cpu className="w-7 h-7 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">RoboCloud Hub</span>
          </div>
          <Button onClick={() => setShowLanding(false)} variant="outline" className="font-medium">
            Sign In
          </Button>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="inline-block mb-6 px-4 py-1.5 bg-blue-light rounded-full border border-primary/20">
            <span className="text-sm font-medium text-primary">Next-Generation Robotics Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Control Your Robots
            <br />
            <span className="text-primary">From Anywhere</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Advanced kinematics, real-time motor control, and comprehensive sensor monitoring in one powerful cloud platform.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Button onClick={() => setShowLanding(false)} size="lg" className="font-semibold gap-2">
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-8 bg-card rounded-xl border border-border hover:shadow-lg transition-all duration-smooth">
              <div className="w-12 h-12 bg-blue-light rounded-lg flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Smart Kinematics</h3>
              <p className="text-muted-foreground">
                Advanced forward kinematics calculations for precise robot arm positioning.
              </p>
            </div>

            <div className="p-8 bg-card rounded-xl border border-border hover:shadow-lg transition-all duration-smooth">
              <div className="w-12 h-12 bg-green-light rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-green-success" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Motor Control</h3>
              <p className="text-muted-foreground">
                Real-time motor speed and direction control with intuitive interfaces.
              </p>
            </div>

            <div className="p-8 bg-card rounded-xl border border-border hover:shadow-lg transition-all duration-smooth">
              <div className="w-12 h-12 bg-orange-light rounded-lg flex items-center justify-center mb-4">
                <Gauge className="w-6 h-6 text-orange-warning" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Live Sensors</h3>
              <p className="text-muted-foreground">
                Monitor temperature, pressure, distance, and voltage in real-time.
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl shadow-xl p-8 w-full max-w-md border border-border">
          <button
            onClick={() => setShowLanding(true)}
            className="mb-6 text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Home
          </button>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-xl mb-4">
              <Cpu className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h1>
            <p className="text-muted-foreground">Sign in to access your dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Username</label>
              <input
                type="text"
                name="username"
                required
                className="w-full px-4 py-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent text-foreground placeholder-muted-foreground"
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Password</label>
              <input
                type="password"
                name="password"
                required
                className="w-full px-4 py-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent text-foreground placeholder-muted-foreground"
                placeholder="Enter password"
              />
            </div>
            <Button type="submit" className="w-full" size="lg">
              Sign In
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-md shadow-sm border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Cpu className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">RoboCloud Hub</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <Button onClick={saveProject} className="gap-2 font-medium">
              <Save className="w-4 h-4" />
              Save Project
            </Button>
            <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium text-foreground">{currentUser}</span>
            </div>
            <Button onClick={handleLogout} variant="ghost" size="icon">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Navigation Tabs */}
        <div className="bg-card rounded-xl shadow-sm p-2 mb-6 flex flex-wrap gap-2 border border-border">
          {[
            { id: 'kinematics', label: 'Kinematics', icon: Settings },
            { id: 'motors', label: 'Motor Control', icon: Zap },
            { id: 'sensors', label: 'Sensors', icon: Gauge },
            { id: 'projects', label: 'Projects', icon: FileText }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-base ${
                activeTab === id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Kinematics Calculator */}
        {activeTab === 'kinematics' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-card rounded-xl shadow-sm p-6 border border-border">
              <h2 className="text-xl font-semibold text-foreground mb-6">Joint Angles</h2>
              {Object.keys(jointAngles).map((joint) => (
                <div key={joint} className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-foreground">{joint.toUpperCase()}</label>
                    <span className="text-sm font-semibold text-primary">{jointAngles[joint as keyof typeof jointAngles]}°</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={jointAngles[joint as keyof typeof jointAngles]}
                    onChange={(e) => setJointAngles({ ...jointAngles, [joint]: parseInt(e.target.value) })}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>
              ))}

              <h2 className="text-xl font-semibold text-foreground mb-6 mt-8">Link Lengths</h2>
              {Object.keys(linkLengths).map((link) => (
                <div key={link} className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-2">{link.toUpperCase()} (mm)</label>
                  <input
                    type="number"
                    value={linkLengths[link as keyof typeof linkLengths]}
                    onChange={(e) => setLinkLengths({ ...linkLengths, [link]: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent bg-background"
                  />
                </div>
              ))}

              <Button onClick={calculateForwardKinematics} className="w-full mt-6" size="lg">
                Calculate Position
              </Button>
            </div>

            <div className="bg-card rounded-xl shadow-sm p-6 border border-border">
              <h2 className="text-xl font-semibold text-foreground mb-6">End Effector Position</h2>
              <div className="space-y-4">
                <div className="p-5 bg-blue-light rounded-xl border border-primary/20">
                  <div className="text-sm font-medium text-primary mb-1">X Position</div>
                  <div className="text-3xl font-bold text-primary">{endEffector.x} mm</div>
                </div>
                <div className="p-5 bg-green-light rounded-xl border border-green-success/20">
                  <div className="text-sm font-medium text-green-success mb-1">Y Position</div>
                  <div className="text-3xl font-bold text-green-success">{endEffector.y} mm</div>
                </div>
                <div className="p-5 bg-orange-light rounded-xl border border-orange-warning/20">
                  <div className="text-sm font-medium text-orange-warning mb-1">Z Position</div>
                  <div className="text-3xl font-bold text-orange-warning">{endEffector.z} mm</div>
                </div>
              </div>

              <div className="mt-6 p-5 bg-muted rounded-xl border border-border">
                <h3 className="font-semibold text-foreground mb-4">Workspace Visualization</h3>
                <div className="relative w-full h-64 bg-card rounded-lg overflow-hidden border border-border">
                  <svg className="w-full h-full">
                    <line x1="50%" y1="100%" x2="50%" y2="0%" stroke="currentColor" strokeWidth="1" strokeDasharray="4" className="text-border" />
                    <line x1="0%" y1="50%" x2="100%" y2="50%" stroke="currentColor" strokeWidth="1" strokeDasharray="4" className="text-border" />
                    <circle cx="50%" cy="50%" r="80" fill="none" stroke="currentColor" strokeWidth="1" className="text-border" />
                    <circle cx="50%" cy="50%" r="120" fill="none" stroke="currentColor" strokeWidth="1" className="text-border" />
                    <circle 
                      cx={`${50 + parseFloat(endEffector.x) / 5}%`} 
                      cy={`${50 - parseFloat(endEffector.z) / 5}%`} 
                      r="8" 
                      className="fill-primary"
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
              <div key={motor.id} className="bg-card rounded-xl shadow-sm p-6 border border-border">
                <h3 className="text-lg font-semibold text-foreground mb-6">{motor.name}</h3>
                
                <div className="mb-6">
                  <label className="flex items-center gap-3 p-3 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                    <input
                      type="checkbox"
                      checked={motor.enabled}
                      onChange={(e) => updateMotor(motor.id, 'enabled', e.target.checked)}
                      className="w-4 h-4 text-primary rounded border-border focus:ring-2 focus:ring-ring"
                    />
                    <span className="font-medium text-foreground">Enable Motor</span>
                  </label>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-foreground">Speed</label>
                    <span className="text-sm font-semibold text-primary">{motor.speed}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={motor.speed}
                    disabled={!motor.enabled}
                    onChange={(e) => updateMotor(motor.id, 'speed', parseInt(e.target.value))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer disabled:opacity-50 accent-primary"
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-foreground mb-2">Direction</label>
                  <select
                    value={motor.direction}
                    disabled={!motor.enabled}
                    onChange={(e) => updateMotor(motor.id, 'direction', e.target.value)}
                    className="w-full px-4 py-2.5 border border-input rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 bg-background"
                  >
                    <option value="CW">Clockwise</option>
                    <option value="CCW">Counter-Clockwise</option>
                  </select>
                </div>

                <div className={`w-full h-28 rounded-lg flex items-center justify-center transition-all duration-smooth ${
                  motor.enabled ? 'bg-green-light' : 'bg-muted'
                }`}>
                  <Zap className={`w-12 h-12 transition-all duration-smooth ${
                    motor.enabled ? 'text-green-success' : 'text-muted-foreground'
                  }`} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sensor Monitor */}
        {activeTab === 'sensors' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-card rounded-xl shadow-sm p-6 border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Temperature</h3>
                <Gauge className="w-5 h-5 text-red-error" />
              </div>
              <div className="text-4xl font-bold text-foreground mb-4">{sensors.temperature}°C</div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-error transition-all duration-smooth rounded-full"
                  style={{ width: `${(parseFloat(sensors.temperature) / 50) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-card rounded-xl shadow-sm p-6 border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Pressure</h3>
                <Gauge className="w-5 h-5 text-primary" />
              </div>
              <div className="text-4xl font-bold text-foreground mb-4">{sensors.pressure} kPa</div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-smooth rounded-full"
                  style={{ width: `${((parseFloat(sensors.pressure) - 95) / 10) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-card rounded-xl shadow-sm p-6 border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Distance</h3>
                <Gauge className="w-5 h-5 text-green-success" />
              </div>
              <div className="text-4xl font-bold text-foreground mb-4">{sensors.distance} cm</div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-success transition-all duration-smooth rounded-full"
                  style={{ width: `${sensors.distance}%` }}
                />
              </div>
            </div>

            <div className="bg-card rounded-xl shadow-sm p-6 border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">Voltage</h3>
                <Gauge className="w-5 h-5 text-orange-warning" />
              </div>
              <div className="text-4xl font-bold text-foreground mb-4">{sensors.voltage}V</div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-orange-warning transition-all duration-smooth rounded-full"
                  style={{ width: `${(parseFloat(sensors.voltage) / 15) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Projects */}
        {activeTab === 'projects' && (
          <div className="bg-card rounded-xl shadow-sm p-8 border border-border">
            <h2 className="text-2xl font-semibold text-foreground mb-8">Saved Projects</h2>
            {savedProjects.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-muted rounded-2xl mb-6">
                  <FileText className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No Projects Yet</h3>
                <p className="text-muted-foreground">Start by saving your current work!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedProjects.map((project) => (
                  <div 
                    key={project.id} 
                    className="border border-border rounded-xl p-6 hover:shadow-md transition-all duration-smooth bg-card"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-blue-light rounded-lg">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="font-semibold text-foreground text-lg mb-2">{project.name}</h3>
                    <p className="text-sm text-muted-foreground">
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
