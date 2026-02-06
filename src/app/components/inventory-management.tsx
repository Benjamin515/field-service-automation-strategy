import { useState, useEffect } from "react";
import { Package, AlertTriangle, TrendingUp, Search } from "lucide-react";
import { projectId, publicAnonKey } from "/utils/supabase/info";

interface InventoryItem {
  id: string;
  name: string;
  category: "antenna" | "cpe" | "cable" | "power" | "tools" | "misc";
  quantity: number;
  reorderLevel: number;
  location: string;
  unitCost: number;
  supplier?: string;
  status: "in-stock" | "low-stock" | "out-of-stock";
  lastUpdated?: string;
}

export function InventoryManagement() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/inventory`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        }
      );
      const data = await response.json();
      const items = data.inventory || [];
      
      // Set status based on quantity vs reorder level
      const itemsWithStatus = items.map((item: InventoryItem) => ({
        ...item,
        status:
          item.quantity === 0
            ? "out-of-stock"
            : item.quantity <= item.reorderLevel
            ? "low-stock"
            : "in-stock",
      }));
      
      setInventory(itemsWithStatus);
    } catch (error) {
      console.error("Error fetching inventory:", error);
    }
  };

  const updateInventory = async (id: string, updates: Partial<InventoryItem>) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/inventory/${id}`,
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
      if (data.item) {
        const itemWithStatus = {
          ...data.item,
          status:
            data.item.quantity === 0
              ? "out-of-stock"
              : data.item.quantity <= data.item.reorderLevel
              ? "low-stock"
              : "in-stock",
        };
        setInventory(inventory.map((item) => (item.id === id ? itemWithStatus : item)));
      }
    } catch (error) {
      console.error("Error updating inventory:", error);
    }
  };

  const initializeSampleData = async () => {
    const sampleItems = [
      {
        id: "antenna-ubiquiti-5ghz",
        name: "Ubiquiti 5GHz Sector Antenna",
        category: "antenna",
        quantity: 12,
        reorderLevel: 5,
        location: "Main Depot - Nairobi",
        unitCost: 15000,
        supplier: "Ubiquiti Kenya",
      },
      {
        id: "cpe-mikrotik-rb951",
        name: "MikroTik RB951 CPE",
        category: "cpe",
        quantity: 45,
        reorderLevel: 20,
        location: "Main Depot - Nairobi",
        unitCost: 8500,
        supplier: "MikroTik East Africa",
      },
      {
        id: "cable-cat6-outdoor",
        name: "CAT6 Outdoor Cable (305m Roll)",
        category: "cable",
        quantity: 3,
        reorderLevel: 5,
        location: "Main Depot - Nairobi",
        unitCost: 12000,
        supplier: "TechCables Ltd",
      },
      {
        id: "power-poe-injector",
        name: "PoE Injector 48V 1A",
        category: "power",
        quantity: 28,
        reorderLevel: 15,
        location: "Main Depot - Nairobi",
        unitCost: 2500,
        supplier: "PowerTech Kenya",
      },
      {
        id: "antenna-cambium-pmp",
        name: "Cambium PMP 450 Subscriber Module",
        category: "antenna",
        quantity: 7,
        reorderLevel: 10,
        location: "Main Depot - Nairobi",
        unitCost: 32000,
        supplier: "Cambium Networks",
      },
    ];

    for (const item of sampleItems) {
      await updateInventory(item.id, item as any);
    }
  };

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    totalItems: inventory.reduce((sum, item) => sum + item.quantity, 0),
    totalValue: inventory.reduce((sum, item) => sum + item.quantity * item.unitCost, 0),
    lowStock: inventory.filter((item) => item.status === "low-stock").length,
    outOfStock: inventory.filter((item) => item.status === "out-of-stock").length,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in-stock":
        return "bg-green-100 text-green-800";
      case "low-stock":
        return "bg-yellow-100 text-yellow-800";
      case "out-of-stock":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Inventory Management</h1>
        {inventory.length === 0 && (
          <button
            onClick={initializeSampleData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Load Sample Data
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Items</div>
          <div className="text-3xl font-bold text-blue-600">{stats.totalItems}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Value</div>
          <div className="text-3xl font-bold text-green-600">
            KES {(stats.totalValue / 1000).toFixed(0)}K
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Low Stock Items</div>
          <div className="text-3xl font-bold text-yellow-600">{stats.lowStock}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Out of Stock</div>
          <div className="text-3xl font-bold text-red-600">{stats.outOfStock}</div>
        </div>
      </div>

      {/* Search and filter */}
      <div className="flex gap-4 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="border rounded-lg px-4 py-2"
        >
          <option value="all">All Categories</option>
          <option value="antenna">Antenna</option>
          <option value="cpe">CPE</option>
          <option value="cable">Cable</option>
          <option value="power">Power</option>
          <option value="tools">Tools</option>
          <option value="misc">Miscellaneous</option>
        </select>
      </div>

      {/* Inventory table */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Item</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Category</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Location</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Quantity</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                  Reorder Level
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                  Unit Cost
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{item.name}</div>
                    {item.supplier && (
                      <div className="text-xs text-gray-500">{item.supplier}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm capitalize">{item.category}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{item.location}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateInventory(item.id, { quantity: parseInt(e.target.value) || 0 })
                        }
                        className="w-20 border rounded px-2 py-1 text-sm"
                        min="0"
                      />
                      {item.quantity <= item.reorderLevel && (
                        <AlertTriangle className="size-4 text-yellow-600" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">{item.reorderLevel}</td>
                  <td className="px-4 py-3 text-sm">KES {item.unitCost.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                        item.status
                      )}`}
                    >
                      {item.status.replace("-", " ").toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {item.status !== "in-stock" && (
                      <button
                        onClick={() =>
                          alert(
                            `Reorder request for ${item.name}\nQuantity needed: ${
                              item.reorderLevel * 2
                            }\nSupplier: ${item.supplier}`
                          )
                        }
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Reorder
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredInventory.length === 0 && (
        <div className="text-center py-12 text-gray-500 bg-white rounded-lg border">
          {inventory.length === 0
            ? "No inventory items yet. Click 'Load Sample Data' to get started."
            : "No items match your search criteria."}
        </div>
      )}
    </div>
  );
}
