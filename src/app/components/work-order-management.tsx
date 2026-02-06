import { useState, useEffect } from "react";
import { Calendar, MapPin, User, Clock, CheckCircle, Plus } from "lucide-react";
import { projectId, publicAnonKey } from "/utils/supabase/info";

interface WorkOrder {
  id: string;
  title: string;
  customer: string;
  address: string;
  type: "installation" | "maintenance" | "repair" | "survey" | "recovery";
  status: "scheduled" | "in-progress" | "completed" | "cancelled";
  assignedTo?: string;
  scheduledDate: string;
  priority: "high" | "medium" | "low";
  createdAt: string;
  description?: string;
  equipment?: string[];
}

export function WorkOrderManagement() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [showNewWorkOrder, setShowNewWorkOrder] = useState(false);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const fetchWorkOrders = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/work-orders`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        }
      );
      const data = await response.json();
      setWorkOrders(data.workOrders || []);
    } catch (error) {
      console.error("Error fetching work orders:", error);
    }
  };

  const createWorkOrder = async (orderData: Partial<WorkOrder>) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/work-orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(orderData),
        }
      );
      const data = await response.json();
      if (data.workOrder) {
        setWorkOrders([...workOrders, data.workOrder]);
        setShowNewWorkOrder(false);
      }
    } catch (error) {
      console.error("Error creating work order:", error);
    }
  };

  const updateWorkOrder = async (id: string, updates: Partial<WorkOrder>) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/work-orders/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(updates),
        }
      );
      const data = await response.json();
      if (data.workOrder) {
        setWorkOrders(workOrders.map((wo) => (wo.id === id ? data.workOrder : wo)));
      }
    } catch (error) {
      console.error("Error updating work order:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredOrders = workOrders.filter((order) => {
    if (filter === "all") return true;
    if (filter === "today") {
      const today = new Date().toISOString().split("T")[0];
      return order.scheduledDate.split("T")[0] === today;
    }
    return order.status === filter;
  });

  const stats = {
    scheduled: workOrders.filter((wo) => wo.status === "scheduled").length,
    inProgress: workOrders.filter((wo) => wo.status === "in-progress").length,
    completed: workOrders.filter((wo) => wo.status === "completed").length,
    today: workOrders.filter((wo) => {
      const today = new Date().toISOString().split("T")[0];
      return wo.scheduledDate.split("T")[0] === today;
    }).length,
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Work Order Management</h1>
        <button
          onClick={() => setShowNewWorkOrder(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="size-4" />
          New Work Order
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Scheduled Today</div>
          <div className="text-3xl font-bold text-blue-600">{stats.today}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Scheduled</div>
          <div className="text-3xl font-bold text-indigo-600">{stats.scheduled}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">In Progress</div>
          <div className="text-3xl font-bold text-yellow-600">{stats.inProgress}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Completed</div>
          <div className="text-3xl font-bold text-green-600">{stats.completed}</div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-lg ${
            filter === "all" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
          }`}
        >
          All Orders
        </button>
        <button
          onClick={() => setFilter("today")}
          className={`px-4 py-2 rounded-lg ${
            filter === "today" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
          }`}
        >
          Today
        </button>
        <button
          onClick={() => setFilter("scheduled")}
          className={`px-4 py-2 rounded-lg ${
            filter === "scheduled" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
          }`}
        >
          Scheduled
        </button>
        <button
          onClick={() => setFilter("in-progress")}
          className={`px-4 py-2 rounded-lg ${
            filter === "in-progress" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
          }`}
        >
          In Progress
        </button>
      </div>

      {/* Work orders grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredOrders.map((order) => (
          <div key={order.id} className="bg-white rounded-lg border shadow-sm p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-lg mb-1">{order.title}</h3>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                    order.status
                  )}`}
                >
                  {order.status.replace("-", " ").toUpperCase()}
                </span>
              </div>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                {order.type.toUpperCase()}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="size-4" />
                <span>{order.customer}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="size-4" />
                <span>{order.address}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="size-4" />
                <span>{new Date(order.scheduledDate).toLocaleDateString()}</span>
              </div>
              {order.assignedTo && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="size-4" />
                  <span>Assigned: {order.assignedTo}</span>
                </div>
              )}
            </div>

            {order.description && (
              <p className="text-sm text-gray-600 mb-4">{order.description}</p>
            )}

            <div className="flex gap-2">
              <select
                value={order.status}
                onChange={(e) => updateWorkOrder(order.id, { status: e.target.value as any })}
                className="flex-1 text-sm border rounded px-2 py-1"
              >
                <option value="scheduled">Scheduled</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No work orders found. Create your first work order to get started.
        </div>
      )}

      {/* New work order modal */}
      {showNewWorkOrder && (
        <NewWorkOrderModal
          onClose={() => setShowNewWorkOrder(false)}
          onSubmit={createWorkOrder}
        />
      )}
    </div>
  );
}

function NewWorkOrderModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (data: Partial<WorkOrder>) => void;
}) {
  const [formData, setFormData] = useState({
    title: "",
    customer: "",
    address: "",
    type: "installation" as "installation" | "maintenance" | "repair" | "survey" | "recovery",
    priority: "medium" as "high" | "medium" | "low",
    scheduledDate: new Date().toISOString().split("T")[0],
    assignedTo: "",
    description: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Create New Work Order</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Customer</label>
            <input
              type="text"
              value={formData.customer}
              onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              className="w-full border rounded px-3 py-2"
            >
              <option value="installation">Installation</option>
              <option value="maintenance">Maintenance</option>
              <option value="repair">Repair</option>
              <option value="survey">Survey</option>
              <option value="recovery">Recovery</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              className="w-full border rounded px-3 py-2"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Scheduled Date</label>
            <input
              type="date"
              value={formData.scheduledDate}
              onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Assigned To (Optional)</label>
            <input
              type="text"
              value={formData.assignedTo}
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border rounded px-3 py-2"
              rows={3}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Create Work Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
