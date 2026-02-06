import { useState, useEffect } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Activity, Clock } from "lucide-react";
import { projectId, publicAnonKey } from "/utils/supabase/info";

interface Ticket {
  id: string;
  status: string;
  priority: string;
  createdAt: string;
}

interface WorkOrder {
  id: string;
  status: string;
  type: string;
  scheduledDate: string;
  createdAt: string;
}

export function AnalyticsDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ticketsRes, workOrdersRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/tickets`, {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/work-orders`, {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        }),
      ]);

      const ticketsData = await ticketsRes.json();
      const workOrdersData = await workOrdersRes.json();

      setTickets(ticketsData.tickets || []);
      setWorkOrders(workOrdersData.workOrders || []);
    } catch (error) {
      console.error("Error fetching analytics data:", error);
    }
  };

  // Ticket status distribution
  const ticketStatusData = [
    { name: "Open", value: tickets.filter((t) => t.status === "open").length, color: "#ef4444" },
    { name: "Assigned", value: tickets.filter((t) => t.status === "assigned").length, color: "#f59e0b" },
    { name: "In Progress", value: tickets.filter((t) => t.status === "in-progress").length, color: "#3b82f6" },
    { name: "Resolved", value: tickets.filter((t) => t.status === "resolved").length, color: "#10b981" },
  ];

  // Work order type distribution
  const workOrderTypeData = [
    { name: "Installation", value: workOrders.filter((wo) => wo.type === "installation").length },
    { name: "Maintenance", value: workOrders.filter((wo) => wo.type === "maintenance").length },
    { name: "Repair", value: workOrders.filter((wo) => wo.type === "repair").length },
    { name: "Survey", value: workOrders.filter((wo) => wo.type === "survey").length },
    { name: "Recovery", value: workOrders.filter((wo) => wo.type === "recovery").length },
  ];

  // Weekly ticket trend (last 7 days)
  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date.toISOString().split("T")[0]);
    }
    return days;
  };

  const last7Days = getLast7Days();
  const weeklyTicketData = last7Days.map((day) => ({
    date: new Date(day).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    tickets: tickets.filter((t) => t.createdAt.split("T")[0] === day).length,
    resolved: tickets.filter((t) => t.status === "resolved" && t.createdAt.split("T")[0] === day).length,
  }));

  // Priority distribution
  const priorityData = [
    { name: "Critical", value: tickets.filter((t) => t.priority === "critical").length, color: "#dc2626" },
    { name: "High", value: tickets.filter((t) => t.priority === "high").length, color: "#f97316" },
    { name: "Medium", value: tickets.filter((t) => t.priority === "medium").length, color: "#eab308" },
    { name: "Low", value: tickets.filter((t) => t.priority === "low").length, color: "#22c55e" },
  ];

  // Calculate SLA metrics (mock calculation)
  const totalTickets = tickets.length;
  const resolvedTickets = tickets.filter((t) => t.status === "resolved" || t.status === "closed").length;
  const slaCompliance = totalTickets > 0 ? ((resolvedTickets / totalTickets) * 100).toFixed(1) : "0";
  const avgResolutionTime = "4.2"; // Mock data

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Analytics & Reporting</h1>

      {/* Key metrics */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">Total Tickets</div>
            <Activity className="size-4 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-blue-600">{totalTickets}</div>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <TrendingUp className="size-3" />
            12% from last week
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">SLA Compliance</div>
            <TrendingUp className="size-4 text-green-600" />
          </div>
          <div className="text-3xl font-bold text-green-600">{slaCompliance}%</div>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <TrendingUp className="size-3" />
            5% improvement
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">Avg Resolution Time</div>
            <Clock className="size-4 text-yellow-600" />
          </div>
          <div className="text-3xl font-bold text-yellow-600">{avgResolutionTime}h</div>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <TrendingDown className="size-3" />
            8% faster
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-600">Work Orders</div>
            <Activity className="size-4 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-purple-600">{workOrders.length}</div>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <TrendingUp className="size-3" />
            Active this week
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Ticket trend */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Ticket Trend (7 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyTicketData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="tickets" stroke="#3b82f6" strokeWidth={2} name="Created" />
              <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} name="Resolved" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Work order types */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Work Order Types</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={workOrderTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie charts */}
      <div className="grid grid-cols-2 gap-6">
        {/* Ticket status */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Ticket Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={ticketStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {ticketStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Priority distribution */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Priority Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
