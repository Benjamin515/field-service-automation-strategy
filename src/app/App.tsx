import { useState } from "react";
import {
  Radio,
  Wrench,
  Package,
  MapPin,
  BarChart3,
  Menu,
  X,
} from "lucide-react";
import { NOCDashboard } from "./components/noc-dashboard";
import { WorkOrderManagement } from "./components/work-order-management";
import { InventoryManagement } from "./components/inventory-management";
import { SiteSurvey } from "./components/site-survey";
import { AnalyticsDashboard } from "./components/analytics-dashboard";

type View = "noc" | "work-orders" | "inventory" | "surveys" | "analytics";

export default function App() {
  const [currentView, setCurrentView] = useState<View>("noc");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigation = [
    { id: "noc" as View, name: "NOC Dashboard", icon: Radio },
    { id: "work-orders" as View, name: "Work Orders", icon: Wrench },
    { id: "inventory" as View, name: "Inventory", icon: Package },
    { id: "surveys" as View, name: "Site Surveys", icon: MapPin },
    { id: "analytics" as View, name: "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="size-full flex bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-64" : "w-0"
        } h-dvh bg-gray-900 text-white transition-all duration-300 overflow-hidden`}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <Radio className="size-8 text-blue-500" />
            <div>
              <h1 className="text-xl font-bold">Mawingu FSM</h1>
              <p className="text-xs text-gray-400">Field Service Management</p>
            </div>
          </div>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    currentView === item.id
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-800"
                  }`}
                >
                  <Icon className="size-5" />
                  <span className="font-medium">{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t-0 border-gray-800">
          <div className="text-xs text-gray-400">
            <div className="font-medium text-white mb-1">
              Mawingu Technical Ops
            </div>
            <div>Kenya SME/Enterprise Market</div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium">Operations Manager</div>
              <div className="text-xs text-gray-500">Nairobi HQ</div>
            </div>
            <div className="size-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
              OM
            </div>
          </div>
        </div>

        {/* View content */}
        <div className="flex-1 overflow-auto">
          {currentView === "noc" && <NOCDashboard />}
          {currentView === "work-orders" && <WorkOrderManagement />}
          {currentView === "inventory" && <InventoryManagement />}
          {currentView === "surveys" && <SiteSurvey />}
          {currentView === "analytics" && <AnalyticsDashboard />}
        </div>
      </div>
    </div>
  );
}
