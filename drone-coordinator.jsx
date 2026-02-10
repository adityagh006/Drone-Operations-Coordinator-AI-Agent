import React, { useState, useEffect } from 'react';
import { Send, Loader2, AlertTriangle, CheckCircle, XCircle, Calendar, Users, Plane } from 'lucide-react';

const DroneCoordinator = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pilots, setPilots] = useState([]);
  const [drones, setDrones] = useState([]);
  const [missions, setMissions] = useState([]);
  const [sheetsConnected, setSheetsConnected] = useState(false);

  // Sample data fallback (in case Sheets aren't connected)
  const samplePilots = [
    { pilot_id: 'P001', name: 'Arjun', skills: 'Mapping, Survey', certifications: 'DGCA, Night Ops', location: 'Bangalore', status: 'Available', current_assignment: '–', available_from: '2026-02-05' },
    { pilot_id: 'P002', name: 'Neha', skills: 'Inspection', certifications: 'DGCA', location: 'Mumbai', status: 'Assigned', current_assignment: 'PRJ001', available_from: '2026-02-12' },
    { pilot_id: 'P003', name: 'Rohit', skills: 'Inspection, Mapping', certifications: 'DGCA', location: 'Mumbai', status: 'Available', current_assignment: '–', available_from: '2026-02-05' },
    { pilot_id: 'P004', name: 'Sneha', skills: 'Survey, Thermal', certifications: 'DGCA, Night Ops', location: 'Bangalore', status: 'On Leave', current_assignment: '–', available_from: '2026-02-15' }
  ];

  const sampleDrones = [
    { drone_id: 'D001', model: 'DJI M300', capabilities: 'LiDAR, RGB', status: 'Available', location: 'Bangalore', current_assignment: '–', maintenance_due: '2026-03-01' },
    { drone_id: 'D002', model: 'DJI Mavic 3', capabilities: 'RGB', status: 'Maintenance', location: 'Mumbai', current_assignment: '–', maintenance_due: '2026-02-01' },
    { drone_id: 'D003', model: 'DJI Mavic 3T', capabilities: 'Thermal', status: 'Available', location: 'Mumbai', current_assignment: '–', maintenance_due: '2026-04-01' },
    { drone_id: 'D004', model: 'Autel Evo II', capabilities: 'Thermal, RGB', status: 'Available', location: 'Bangalore', current_assignment: '–', maintenance_due: '2026-03-15' }
  ];

  const sampleMissions = [
    { project_id: 'PRJ001', client: 'Client A', location: 'Bangalore', required_skills: 'Mapping', required_certs: 'DGCA', start_date: '2026-02-06', end_date: '2026-02-08', priority: 'High' },
    { project_id: 'PRJ002', client: 'Client B', location: 'Mumbai', required_skills: 'Inspection', required_certs: 'DGCA, Night Ops', start_date: '2026-02-07', end_date: '2026-02-09', priority: 'Urgent' },
    { project_id: 'PRJ003', client: 'Client C', location: 'Bangalore', required_skills: 'Thermal', required_certs: 'DGCA', start_date: '2026-02-10', end_date: '2026-02-12', priority: 'Standard' }
  ];

  useEffect(() => {
    // Initialize with sample data
    setPilots(samplePilots);
    setDrones(sampleDrones);
    setMissions(sampleMissions);
    
    // Add welcome message
    setMessages([{
      role: 'assistant',
      content: `👋 Welcome to Skylark Drone Operations Coordinator!

I'm here to help you manage pilots, drones, and missions. I can:

🎯 **Roster Management**
- Check pilot availability
- Update pilot status
- View assignments

✈️ **Assignment Tracking**  
- Match pilots to projects
- Handle reassignments
- Track active missions

🚁 **Drone Inventory**
- Check fleet status
- Track deployments
- Monitor maintenance

⚠️ **Conflict Detection**
- Detect scheduling conflicts
- Check skill mismatches
- Alert location issues

Try asking me things like:
• "Show me available pilots in Bangalore"
• "Who can do thermal imaging?"
• "Assign Arjun to PRJ001"
• "Check for any conflicts"
• "What drones need maintenance soon?"`,
      timestamp: new Date()
    }]);
  }, []);

  const detectConflicts = () => {
    const conflicts = [];
    const today = new Date('2026-02-10');

    // Check for pilots assigned to overlapping projects
    const assignedPilots = pilots.filter(p => p.current_assignment !== '–');
    assignedPilots.forEach(pilot => {
      const pilotMissions = missions.filter(m => 
        pilots.some(p => p.pilot_id === pilot.pilot_id && p.current_assignment === m.project_id)
      );
      
      if (pilotMissions.length > 1) {
        pilotMissions.forEach((m1, i) => {
          pilotMissions.slice(i + 1).forEach(m2 => {
            const start1 = new Date(m1.start_date);
            const end1 = new Date(m1.end_date);
            const start2 = new Date(m2.start_date);
            const end2 = new Date(m2.end_date);
            
            if ((start1 <= end2) && (start2 <= end1)) {
              conflicts.push({
                type: 'scheduling',
                severity: 'high',
                message: `Pilot ${pilot.name} has overlapping assignments: ${m1.project_id} (${m1.start_date} - ${m1.end_date}) and ${m2.project_id} (${m2.start_date} - ${m2.end_date})`
              });
            }
          });
        });
      }
    });

    // Check for skill mismatches
    missions.forEach(mission => {
      const assignedPilot = pilots.find(p => p.current_assignment === mission.project_id);
      if (assignedPilot) {
        const requiredSkills = mission.required_skills.split(',').map(s => s.trim().toLowerCase());
        const pilotSkills = assignedPilot.skills.split(',').map(s => s.trim().toLowerCase());
        
        const missingSkills = requiredSkills.filter(rs => !pilotSkills.some(ps => ps.includes(rs)));
        if (missingSkills.length > 0) {
          conflicts.push({
            type: 'skill_mismatch',
            severity: 'high',
            message: `Pilot ${assignedPilot.name} assigned to ${mission.project_id} but lacks required skills: ${missingSkills.join(', ')}`
          });
        }

        // Check certifications
        const requiredCerts = mission.required_certs.split(',').map(c => c.trim());
        const pilotCerts = assignedPilot.certifications.split(',').map(c => c.trim());
        
        const missingCerts = requiredCerts.filter(rc => !pilotCerts.includes(rc));
        if (missingCerts.length > 0) {
          conflicts.push({
            type: 'cert_mismatch',
            severity: 'high',
            message: `Pilot ${assignedPilot.name} lacks certifications for ${mission.project_id}: ${missingCerts.join(', ')}`
          });
        }

        // Check location mismatch
        if (assignedPilot.location !== mission.location) {
          conflicts.push({
            type: 'location_mismatch',
            severity: 'medium',
            message: `Pilot ${assignedPilot.name} (${assignedPilot.location}) assigned to project in different location (${mission.location})`
          });
        }
      }
    });

    // Check drones in maintenance assigned to missions
    const dronesInMaintenance = drones.filter(d => d.status === 'Maintenance' && d.current_assignment !== '–');
    dronesInMaintenance.forEach(drone => {
      conflicts.push({
        type: 'equipment',
        severity: 'high',
        message: `Drone ${drone.drone_id} is in maintenance but assigned to ${drone.current_assignment}`
      });
    });

    // Check maintenance due soon
    drones.forEach(drone => {
      const maintenanceDate = new Date(drone.maintenance_due);
      const daysUntil = Math.floor((maintenanceDate - today) / (1000 * 60 * 60 * 24));
      if (daysUntil <= 7 && daysUntil >= 0 && drone.status === 'Available') {
        conflicts.push({
          type: 'maintenance_warning',
          severity: 'low',
          message: `Drone ${drone.drone_id} (${drone.model}) has maintenance due in ${daysUntil} days (${drone.maintenance_due})`
        });
      }
    });

    return conflicts;
  };

  const matchPilotToMission = (missionId) => {
    const mission = missions.find(m => m.project_id === missionId);
    if (!mission) return null;

    const requiredSkills = mission.required_skills.split(',').map(s => s.trim().toLowerCase());
    const requiredCerts = mission.required_certs.split(',').map(c => c.trim());

    const matchingPilots = pilots.filter(pilot => {
      if (pilot.status !== 'Available') return false;
      
      const pilotSkills = pilot.skills.split(',').map(s => s.trim().toLowerCase());
      const pilotCerts = pilot.certifications.split(',').map(c => c.trim());
      
      const hasSkills = requiredSkills.every(rs => pilotSkills.some(ps => ps.includes(rs)));
      const hasCerts = requiredCerts.every(rc => pilotCerts.includes(rc));
      const sameLocation = pilot.location === mission.location;
      
      return hasSkills && hasCerts;
    }).map(pilot => ({
      ...pilot,
      score: pilot.location === mission.location ? 10 : 5
    })).sort((a, b) => b.score - a.score);

    return matchingPilots;
  };

  const processQuery = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    // Available pilots queries
    if (lowerQuery.includes('available pilot')) {
      const locationMatch = lowerQuery.match(/in\s+(\w+)/);
      const location = locationMatch ? locationMatch[1] : null;
      
      let available = pilots.filter(p => p.status === 'Available');
      if (location) {
        available = available.filter(p => p.location.toLowerCase().includes(location.toLowerCase()));
      }
      
      if (available.length === 0) {
        return `No available pilots found${location ? ` in ${location}` : ''}.`;
      }
      
      return `**Available Pilots${location ? ` in ${location}` : ''}:**\n\n` +
        available.map(p => 
          `• **${p.name}** (${p.pilot_id})\n  Skills: ${p.skills}\n  Certifications: ${p.certifications}\n  Location: ${p.location}\n  Available from: ${p.available_from}`
        ).join('\n\n');
    }

    // Skill-based queries
    if (lowerQuery.includes('who can do') || lowerQuery.includes('who has')) {
      const skillMatch = lowerQuery.match(/who can do\s+(.+?)(?:\?|$)/) || 
                        lowerQuery.match(/who has\s+(.+?)(?:\?|$)/);
      if (skillMatch) {
        const skill = skillMatch[1].trim();
        const matchingPilots = pilots.filter(p => 
          p.skills.toLowerCase().includes(skill.toLowerCase()) && 
          p.status === 'Available'
        );
        
        if (matchingPilots.length === 0) {
          return `No available pilots found with "${skill}" skill.`;
        }
        
        return `**Pilots with "${skill}" skill:**\n\n` +
          matchingPilots.map(p => 
            `• **${p.name}** (${p.pilot_id}) - ${p.location}\n  Status: ${p.status}\n  All skills: ${p.skills}`
          ).join('\n\n');
      }
    }

    // Assignment queries
    if (lowerQuery.includes('assign') && lowerQuery.includes('to')) {
      const assignMatch = lowerQuery.match(/assign\s+(\w+)\s+to\s+(\w+)/);
      if (assignMatch) {
        const pilotName = assignMatch[1];
        const projectId = assignMatch[2].toUpperCase();
        
        const pilot = pilots.find(p => p.name.toLowerCase() === pilotName.toLowerCase());
        const mission = missions.find(m => m.project_id === projectId);
        
        if (!pilot) return `Pilot "${pilotName}" not found.`;
        if (!mission) return `Project "${projectId}" not found.`;
        
        // Check if pilot is available
        if (pilot.status !== 'Available') {
          return `⚠️ Cannot assign ${pilot.name} - currently ${pilot.status}${pilot.current_assignment !== '–' ? ` on ${pilot.current_assignment}` : ''}.`;
        }
        
        // Check skills and certifications
        const requiredSkills = mission.required_skills.split(',').map(s => s.trim().toLowerCase());
        const pilotSkills = pilot.skills.split(',').map(s => s.trim().toLowerCase());
        const hasSkills = requiredSkills.every(rs => pilotSkills.some(ps => ps.includes(rs)));
        
        const requiredCerts = mission.required_certs.split(',').map(c => c.trim());
        const pilotCerts = pilot.certifications.split(',').map(c => c.trim());
        const hasCerts = requiredCerts.every(rc => pilotCerts.includes(rc));
        
        if (!hasSkills) {
          return `⚠️ **Skill Mismatch Warning**\n${pilot.name} lacks required skills for ${projectId}.\nRequired: ${mission.required_skills}\nPilot has: ${pilot.skills}`;
        }
        
        if (!hasCerts) {
          return `⚠️ **Certification Mismatch Warning**\n${pilot.name} lacks required certifications for ${projectId}.\nRequired: ${mission.required_certs}\nPilot has: ${pilot.certifications}`;
        }
        
        // Update pilot assignment
        const updatedPilots = pilots.map(p => 
          p.pilot_id === pilot.pilot_id 
            ? { ...p, status: 'Assigned', current_assignment: projectId }
            : p
        );
        setPilots(updatedPilots);
        
        let warning = '';
        if (pilot.location !== mission.location) {
          warning = `\n\n⚠️ **Location Note:** Pilot is in ${pilot.location}, project is in ${mission.location}`;
        }
        
        return `✅ **Assignment Successful**\n\nPilot: ${pilot.name} (${pilot.pilot_id})\nProject: ${projectId} - ${mission.client}\nLocation: ${mission.location}\nDuration: ${mission.start_date} to ${mission.end_date}\nPriority: ${mission.priority}${warning}`;
      }
    }

    // Match pilot to mission
    if (lowerQuery.includes('match') || lowerQuery.includes('recommend') || lowerQuery.includes('suggest')) {
      const projectMatch = lowerQuery.match(/(?:for|to)\s+(prj\d+)/i);
      if (projectMatch) {
        const projectId = projectMatch[1].toUpperCase();
        const matches = matchPilotToMission(projectId);
        const mission = missions.find(m => m.project_id === projectId);
        
        if (!mission) return `Project ${projectId} not found.`;
        
        if (!matches || matches.length === 0) {
          return `⚠️ No suitable pilots found for ${projectId}.\n\nRequired:\n• Skills: ${mission.required_skills}\n• Certifications: ${mission.required_certs}\n• Location: ${mission.location}`;
        }
        
        return `**Recommended Pilots for ${projectId} (${mission.client}):**\n\n` +
          matches.slice(0, 3).map((p, i) => 
            `${i + 1}. **${p.name}** (${p.pilot_id})${p.score === 10 ? ' ⭐ Same location' : ' 📍 Different location'}\n   Skills: ${p.skills}\n   Certifications: ${p.certifications}\n   Location: ${p.location}`
          ).join('\n\n');
      }
    }

    // Conflict detection
    if (lowerQuery.includes('conflict') || lowerQuery.includes('issue') || lowerQuery.includes('problem')) {
      const conflicts = detectConflicts();
      
      if (conflicts.length === 0) {
        return `✅ **No conflicts detected!**\n\nAll assignments look good.`;
      }
      
      const high = conflicts.filter(c => c.severity === 'high');
      const medium = conflicts.filter(c => c.severity === 'medium');
      const low = conflicts.filter(c => c.severity === 'low');
      
      let response = `⚠️ **Conflicts Detected (${conflicts.length} total)**\n\n`;
      
      if (high.length > 0) {
        response += `**🔴 HIGH Priority (${high.length}):**\n` +
          high.map(c => `• ${c.message}`).join('\n') + '\n\n';
      }
      
      if (medium.length > 0) {
        response += `**🟡 MEDIUM Priority (${medium.length}):**\n` +
          medium.map(c => `• ${c.message}`).join('\n') + '\n\n';
      }
      
      if (low.length > 0) {
        response += `**🟢 LOW Priority (${low.length}):**\n` +
          low.map(c => `• ${c.message}`).join('\n');
      }
      
      return response;
    }

    // Drone queries
    if (lowerQuery.includes('drone')) {
      if (lowerQuery.includes('available')) {
        const available = drones.filter(d => d.status === 'Available');
        return `**Available Drones (${available.length}):**\n\n` +
          available.map(d => 
            `• **${d.drone_id}** - ${d.model}\n  Capabilities: ${d.capabilities}\n  Location: ${d.location}\n  Maintenance due: ${d.maintenance_due}`
          ).join('\n\n');
      }
      
      if (lowerQuery.includes('maintenance')) {
        const inMaintenance = drones.filter(d => d.status === 'Maintenance');
        const dueSoon = drones.filter(d => {
          const today = new Date('2026-02-10');
          const dueDate = new Date(d.maintenance_due);
          const daysUntil = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24));
          return daysUntil <= 14 && daysUntil >= 0 && d.status !== 'Maintenance';
        });
        
        let response = '';
        if (inMaintenance.length > 0) {
          response += `**🔧 Drones in Maintenance (${inMaintenance.length}):**\n` +
            inMaintenance.map(d => `• ${d.drone_id} - ${d.model} (${d.location})`).join('\n') + '\n\n';
        }
        
        if (dueSoon.length > 0) {
          response += `**⏰ Maintenance Due Soon:**\n` +
            dueSoon.map(d => {
              const today = new Date('2026-02-10');
              const dueDate = new Date(d.maintenance_due);
              const daysUntil = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24));
              return `• ${d.drone_id} - ${d.model} (Due in ${daysUntil} days - ${d.maintenance_due})`;
            }).join('\n');
        }
        
        return response || 'No maintenance issues found.';
      }
      
      if (lowerQuery.includes('thermal')) {
        const thermal = drones.filter(d => 
          d.capabilities.toLowerCase().includes('thermal') && d.status === 'Available'
        );
        return `**Thermal-capable Drones:**\n\n` +
          thermal.map(d => 
            `• **${d.drone_id}** - ${d.model}\n  Location: ${d.location}\n  Status: ${d.status}`
          ).join('\n\n');
      }
    }

    // Status update
    if (lowerQuery.includes('set') && lowerQuery.includes('status')) {
      const statusMatch = lowerQuery.match(/set\s+(\w+)\s+(?:status\s+)?(?:to\s+)?(\w+(?:\s+\w+)?)/);
      if (statusMatch) {
        const pilotName = statusMatch[1];
        const newStatus = statusMatch[2];
        
        const pilot = pilots.find(p => p.name.toLowerCase() === pilotName.toLowerCase());
        if (!pilot) return `Pilot "${pilotName}" not found.`;
        
        const validStatuses = ['available', 'assigned', 'on leave', 'unavailable'];
        const normalizedStatus = newStatus.toLowerCase();
        
        if (!validStatuses.some(s => normalizedStatus.includes(s))) {
          return `Invalid status. Valid statuses: Available, Assigned, On Leave, Unavailable`;
        }
        
        const statusMap = {
          'available': 'Available',
          'assigned': 'Assigned',
          'on leave': 'On Leave',
          'unavailable': 'Unavailable'
        };
        
        const finalStatus = Object.entries(statusMap).find(([key]) => 
          normalizedStatus.includes(key)
        )[1];
        
        const updatedPilots = pilots.map(p => 
          p.pilot_id === pilot.pilot_id 
            ? { ...p, status: finalStatus, current_assignment: finalStatus === 'Available' ? '–' : p.current_assignment }
            : p
        );
        setPilots(updatedPilots);
        
        return `✅ Updated ${pilot.name}'s status to "${finalStatus}"`;
      }
    }

    // Missions/projects list
    if (lowerQuery.includes('mission') || lowerQuery.includes('project')) {
      if (lowerQuery.includes('urgent')) {
        const urgent = missions.filter(m => m.priority === 'Urgent');
        return `**🚨 Urgent Missions (${urgent.length}):**\n\n` +
          urgent.map(m => 
            `• **${m.project_id}** - ${m.client}\n  Location: ${m.location}\n  Required: ${m.required_skills}\n  Dates: ${m.start_date} to ${m.end_date}`
          ).join('\n\n');
      }
      
      return `**All Missions (${missions.length}):**\n\n` +
        missions.map(m => 
          `• **${m.project_id}** - ${m.client} [${m.priority}]\n  Location: ${m.location}\n  Skills: ${m.required_skills}\n  Dates: ${m.start_date} to ${m.end_date}`
        ).join('\n\n');
    }

    // Show all pilots
    if (lowerQuery.includes('show') && lowerQuery.includes('pilot')) {
      return `**All Pilots (${pilots.length}):**\n\n` +
        pilots.map(p => 
          `• **${p.name}** (${p.pilot_id}) - ${p.status}\n  Skills: ${p.skills}\n  Location: ${p.location}\n  Assignment: ${p.current_assignment}`
        ).join('\n\n');
    }

    // Default helpful response
    return `I can help you with:

• **Check availability**: "Show available pilots in Mumbai"
• **Find skills**: "Who can do thermal imaging?"
• **Assignments**: "Assign Arjun to PRJ001"
• **Recommendations**: "Match pilots to PRJ002"
• **Conflicts**: "Check for conflicts"
• **Drone status**: "Show available drones"
• **Maintenance**: "What drones need maintenance?"
• **Status updates**: "Set Neha status to On Leave"

What would you like to do?`;
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await processQuery(input);
      
      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: 'Check Conflicts', query: 'Check for any conflicts' },
    { label: 'Available Pilots', query: 'Show available pilots' },
    { label: 'Urgent Missions', query: 'Show urgent missions' },
    { label: 'Drone Status', query: 'Show available drones' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <Plane className="w-8 h-8 text-blue-600" />
                Skylark Drone Operations Coordinator
              </h1>
              <p className="text-gray-600 mt-1">AI-powered fleet and pilot management</p>
            </div>
            <div className="flex gap-4">
              <div className="text-center">
                <div className="flex items-center gap-2 text-blue-600">
                  <Users className="w-5 h-5" />
                  <span className="font-bold">{pilots.filter(p => p.status === 'Available').length}</span>
                </div>
                <div className="text-xs text-gray-500">Available Pilots</div>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-2 text-green-600">
                  <Plane className="w-5 h-5" />
                  <span className="font-bold">{drones.filter(d => d.status === 'Available').length}</span>
                </div>
                <div className="text-xs text-gray-500">Available Drones</div>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-2 text-orange-600">
                  <Calendar className="w-5 h-5" />
                  <span className="font-bold">{missions.filter(m => m.priority === 'Urgent').length}</span>
                </div>
                <div className="text-xs text-gray-500">Urgent Missions</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-4">
          <div className="flex gap-2 flex-wrap">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => setInput(action.query)}
                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-medium transition-colors"
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Interface */}
        <div className="bg-white rounded-xl shadow-lg flex flex-col" style={{ height: '600px' }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-3xl px-4 py-3 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  <div className={`text-xs mt-1 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-3 rounded-lg flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-gray-600">Processing...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about pilots, drones, or missions..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-4 text-gray-600 text-sm">
          <p>Skylark Drone Operations Coordinator v1.0 | Current Date: February 10, 2026</p>
        </div>
      </div>
    </div>
  );
};

export default DroneCoordinator;
