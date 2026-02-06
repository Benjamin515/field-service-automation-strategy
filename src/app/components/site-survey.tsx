import { useState, useEffect } from "react";
import { MapPin, Camera, Signal, CheckCircle, Plus, Download } from "lucide-react";
import { projectId, publicAnonKey } from "/utils/supabase/info";

interface Survey {
  id: string;
  customer: string;
  siteAddress: string;
  surveyDate: string;
  technician: string;
  status: "draft" | "completed" | "approved";
  // Site details
  gpsCoordinates?: string;
  siteAccess?: string;
  powerAvailability?: string;
  // RF measurements
  signalStrength?: number;
  noise?: number;
  linkQuality?: number;
  // Installation requirements
  mastHeight?: number;
  cableRun?: number;
  equipmentRequired?: string[];
  // Photos
  photos?: string[];
  notes?: string;
  createdAt: string;
}

export function SiteSurvey() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [showNewSurvey, setShowNewSurvey] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/surveys`,
        {
          headers: { Authorization: `Bearer ${publicAnonKey}` },
        }
      );
      const data = await response.json();
      setSurveys(data.surveys || []);
    } catch (error) {
      console.error("Error fetching surveys:", error);
    }
  };

  const createSurvey = async (surveyData: Partial<Survey>) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/surveys`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(surveyData),
        }
      );
      const data = await response.json();
      if (data.survey) {
        setSurveys([...surveys, data.survey]);
        setShowNewSurvey(false);
      }
    } catch (error) {
      console.error("Error creating survey:", error);
    }
  };

  const updateSurvey = async (id: string, updates: Partial<Survey>) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-5651a4e7/surveys/${id}`,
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
      if (data.survey) {
        setSurveys(surveys.map((s) => (s.id === id ? data.survey : s)));
        if (selectedSurvey?.id === id) {
          setSelectedSurvey(data.survey);
        }
      }
    } catch (error) {
      console.error("Error updating survey:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "approved":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const stats = {
    draft: surveys.filter((s) => s.status === "draft").length,
    completed: surveys.filter((s) => s.status === "completed").length,
    approved: surveys.filter((s) => s.status === "approved").length,
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Site Survey Management</h1>
        <button
          onClick={() => setShowNewSurvey(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="size-4" />
          New Survey
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Draft Surveys</div>
          <div className="text-3xl font-bold text-gray-600">{stats.draft}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Completed</div>
          <div className="text-3xl font-bold text-blue-600">{stats.completed}</div>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Approved</div>
          <div className="text-3xl font-bold text-green-600">{stats.approved}</div>
        </div>
      </div>

      {/* Surveys grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {surveys.map((survey) => (
          <div
            key={survey.id}
            className="bg-white rounded-lg border shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setSelectedSurvey(survey)}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-lg mb-1">{survey.customer}</h3>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                    survey.status
                  )}`}
                >
                  {survey.status.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="size-4" />
                <span className="truncate">{survey.siteAddress}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Camera className="size-4" />
                <span>{survey.technician}</span>
              </div>
              {survey.signalStrength && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Signal className="size-4" />
                  <span>Signal: {survey.signalStrength} dBm</span>
                </div>
              )}
            </div>

            <div className="text-xs text-gray-500">
              {new Date(survey.surveyDate).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {surveys.length === 0 && (
        <div className="text-center py-12 text-gray-500 bg-white rounded-lg border">
          No site surveys yet. Create your first survey to get started.
        </div>
      )}

      {/* New survey modal */}
      {showNewSurvey && (
        <NewSurveyModal onClose={() => setShowNewSurvey(false)} onSubmit={createSurvey} />
      )}

      {/* Survey detail modal */}
      {selectedSurvey && (
        <SurveyDetailModal
          survey={selectedSurvey}
          onClose={() => setSelectedSurvey(null)}
          onUpdate={(updates) => updateSurvey(selectedSurvey.id, updates)}
        />
      )}
    </div>
  );
}

function NewSurveyModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (data: Partial<Survey>) => void;
}) {
  const [formData, setFormData] = useState({
    customer: "",
    siteAddress: "",
    surveyDate: new Date().toISOString().split("T")[0],
    technician: "",
    gpsCoordinates: "",
    siteAccess: "",
    powerAvailability: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Create New Site Survey</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-sm font-medium mb-1">Site Address</label>
            <input
              type="text"
              value={formData.siteAddress}
              onChange={(e) => setFormData({ ...formData, siteAddress: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Survey Date</label>
            <input
              type="date"
              value={formData.surveyDate}
              onChange={(e) => setFormData({ ...formData, surveyDate: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Technician</label>
            <input
              type="text"
              value={formData.technician}
              onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">GPS Coordinates (Optional)</label>
            <input
              type="text"
              value={formData.gpsCoordinates}
              onChange={(e) => setFormData({ ...formData, gpsCoordinates: e.target.value })}
              placeholder="-1.2921, 36.8219"
              className="w-full border rounded px-3 py-2"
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
              Create Survey
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SurveyDetailModal({
  survey,
  onClose,
  onUpdate,
}: {
  survey: Survey;
  onClose: () => void;
  onUpdate: (updates: Partial<Survey>) => void;
}) {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(survey);

  const handleSave = () => {
    onUpdate(formData);
    setEditMode(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Site Survey Details</h2>
          <div className="flex gap-2">
            {!editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Edit
              </button>
            )}
            <button onClick={onClose} className="px-3 py-1 text-sm border rounded hover:bg-gray-50">
              Close
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Customer</label>
              <input
                type="text"
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                disabled={!editMode}
                className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                disabled={!editMode}
                className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
              >
                <option value="draft">Draft</option>
                <option value="completed">Completed</option>
                <option value="approved">Approved</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Site Address</label>
            <input
              type="text"
              value={formData.siteAddress}
              onChange={(e) => setFormData({ ...formData, siteAddress: e.target.value })}
              disabled={!editMode}
              className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Technician</label>
              <input
                type="text"
                value={formData.technician}
                onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
                disabled={!editMode}
                className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">GPS Coordinates</label>
              <input
                type="text"
                value={formData.gpsCoordinates || ""}
                onChange={(e) => setFormData({ ...formData, gpsCoordinates: e.target.value })}
                disabled={!editMode}
                className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
              />
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">RF Measurements</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Signal Strength (dBm)</label>
                <input
                  type="number"
                  value={formData.signalStrength || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, signalStrength: parseFloat(e.target.value) })
                  }
                  disabled={!editMode}
                  className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Noise (dBm)</label>
                <input
                  type="number"
                  value={formData.noise || ""}
                  onChange={(e) => setFormData({ ...formData, noise: parseFloat(e.target.value) })}
                  disabled={!editMode}
                  className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Link Quality (%)</label>
                <input
                  type="number"
                  value={formData.linkQuality || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, linkQuality: parseFloat(e.target.value) })
                  }
                  disabled={!editMode}
                  className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Installation Requirements</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Mast Height (m)</label>
                <input
                  type="number"
                  value={formData.mastHeight || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, mastHeight: parseFloat(e.target.value) })
                  }
                  disabled={!editMode}
                  className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Cable Run (m)</label>
                <input
                  type="number"
                  value={formData.cableRun || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, cableRun: parseFloat(e.target.value) })
                  }
                  disabled={!editMode}
                  className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={formData.notes || ""}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              disabled={!editMode}
              className="w-full border rounded px-3 py-2 disabled:bg-gray-50"
              rows={4}
            />
          </div>

          {editMode && (
            <div className="flex gap-2 justify-end border-t pt-4">
              <button
                onClick={() => {
                  setFormData(survey);
                  setEditMode(false);
                }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
