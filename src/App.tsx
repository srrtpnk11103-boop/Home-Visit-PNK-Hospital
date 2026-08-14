import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SmartMap } from './components/SmartMap';
import { DashboardOverview } from './components/DashboardOverview';
import { PatientDetailModal } from './components/PatientDetailModal';
import { NewVisitModal } from './components/NewVisitModal';
import { NewPatientModal } from './components/NewPatientModal';
import { EditPatientModal } from './components/EditPatientModal';
import { EditTeamAndAppointmentModal } from './components/EditTeamAndAppointmentModal';
import { DeletePatientConfirmModal } from './components/DeletePatientConfirmModal';
import { ClearAllDataModal } from './components/ClearAllDataModal';
import { RoutePlannerModal } from './components/RoutePlannerModal';
import { ExportModal } from './components/ExportModal';
import { PrintVisitSheetModal } from './components/PrintVisitSheetModal';
import { LoginScreen } from './components/LoginScreen';
import { UserProfileModal } from './components/UserProfileModal';
import { UserManagementModal } from './components/UserManagementModal';
import { Patient, VisitRecord, User } from './types';
import { initialMockPatients } from './data/mockPatients';
import { getStoredCurrentUser, setStoredCurrentUser } from './data/mockUsers';

export default function App() {
  // Authentication state
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    // Check persistent storage first
    const persistent = getStoredCurrentUser();
    if (persistent) return persistent;
    // Check session storage
    try {
      const temp = sessionStorage.getItem('pnk_current_user_temp');
      if (temp) return JSON.parse(temp);
    } catch (e) {
      console.error('Failed to parse session user', e);
    }
    return null;
  });

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showUserManagementModal, setShowUserManagementModal] = useState(false);

  // Main Navigation state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map'>('dashboard');

  // Master patient state (persists in localStorage if available)
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem('pnk_patients');
    if (saved !== null) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved patients', e);
      }
    }
    // Default to empty array as requested by user to allow fresh registration
    return [];
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('pnk_patients', JSON.stringify(patients));
  }, [patients]);

  // Modals state
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [visitModalPatient, setVisitModalPatient] = useState<Patient | null>(null);
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [editingTeamPatient, setEditingTeamPatient] = useState<Patient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
  const [showClearAllModal, setShowClearAllModal] = useState(false);
  const [showRoutePlanner, setShowRoutePlanner] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [printPatient, setPrintPatient] = useState<Patient | null>(null);

  // Focus patient on map
  const [focusedMapPatient, setFocusedMapPatient] = useState<Patient | null>(null);

  // Auth Handlers
  const handleLogout = () => {
    setStoredCurrentUser(null);
    sessionStorage.removeItem('pnk_current_user_temp');
    setCurrentUser(null);
    setShowProfileModal(false);
    setShowUserManagementModal(false);
  };

  // Handlers
  const handleSaveVisit = (newVisit: VisitRecord, updatedPatientFields?: Partial<Patient>) => {
    if (!visitModalPatient) return;

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === visitModalPatient.id) {
          const updatedHistory = [newVisit, ...p.history];
          return {
            ...p,
            ...updatedPatientFields,
            history: updatedHistory,
          };
        }
        return p;
      })
    );

    // Update selected patient modal view if open
    if (selectedPatient && selectedPatient.id === visitModalPatient.id) {
      setSelectedPatient((prev) =>
        prev
          ? {
              ...prev,
              ...updatedPatientFields,
              history: [newVisit, ...prev.history],
            }
          : null
      );
    }

    setVisitModalPatient(null);
  };

  const handleSaveNewPatient = (newPatient: Patient) => {
    setPatients((prev) => [newPatient, ...prev]);
    setShowNewPatientModal(false);
    setSelectedPatient(newPatient);
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === updatedPatient.id ? updatedPatient : p))
    );
    setEditingPatient(null);
    if (selectedPatient && selectedPatient.id === updatedPatient.id) {
      setSelectedPatient(updatedPatient);
    }
  };

  const handleDeletePatient = (patientToDelete: Patient) => {
    setPatients((prev) => prev.filter((p) => p.id !== patientToDelete.id));
    setDeletingPatient(null);
    if (selectedPatient && selectedPatient.id === patientToDelete.id) {
      setSelectedPatient(null);
    }
    if (editingPatient && editingPatient.id === patientToDelete.id) {
      setEditingPatient(null);
    }
  };

  const handleClearAllPatients = () => {
    setPatients([]);
    setSelectedPatient(null);
    setEditingPatient(null);
    setDeletingPatient(null);
    setVisitModalPatient(null);
    localStorage.setItem('pnk_patients', JSON.stringify([]));
  };

  const handleResetToSampleData = () => {
    setPatients(initialMockPatients);
    localStorage.setItem('pnk_patients', JSON.stringify(initialMockPatients));
  };

  const handleSelectPatientOnMap = (patient: Patient) => {
    setFocusedMapPatient(patient);
    setActiveTab('map');
  };

  // If user is not authenticated, show Login Screen
  if (!currentUser) {
    return <LoginScreen onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Bar */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentUser={currentUser}
        onOpenProfile={() => setShowProfileModal(true)}
        onOpenUserManagement={() => setShowUserManagementModal(true)}
        onLogout={handleLogout}
        onOpenNewPatient={() => setShowNewPatientModal(true)}
        onOpenRoutePlanner={() => setShowRoutePlanner(true)}
        onOpenExport={() => setShowExportModal(true)}
        onOpenClearAllData={() => setShowClearAllModal(true)}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-6">
        {activeTab === 'dashboard' ? (
          <DashboardOverview
            patients={patients}
            onSelectPatient={(p) => setSelectedPatient(p)}
            onLogVisit={(p) => setVisitModalPatient(p)}
            onOpenNewPatient={() => setShowNewPatientModal(true)}
            onOpenRoutePlanner={() => setShowRoutePlanner(true)}
            onSelectPatientOnMap={handleSelectPatientOnMap}
            onEditPatient={(p) => setEditingPatient(p)}
            onEditTeam={(p) => setEditingTeamPatient(p)}
            onDeletePatient={(p) => setDeletingPatient(p)}
            onOpenClearAllData={() => setShowClearAllModal(true)}
            onResetToSample={handleResetToSampleData}
          />
        ) : (
          <div className="h-[calc(100vh-130px)] min-h-[580px]">
            <SmartMap
              patients={patients}
              onSelectPatient={(p) => setSelectedPatient(p)}
              onLogVisit={(p) => setVisitModalPatient(p)}
              focusedPatient={focusedMapPatient}
            />
          </div>
        )}
      </main>

      {/* MODALS */}
      {/* User Profile & Password Change Modal */}
      {showProfileModal && (
        <UserProfileModal
          currentUser={currentUser}
          onClose={() => setShowProfileModal(false)}
          onLogout={handleLogout}
          onUserUpdated={(u) => setCurrentUser(u)}
          onOpenUserManagement={() => setShowUserManagementModal(true)}
        />
      )}

      {/* Admin User Management Modal */}
      {showUserManagementModal && (
        <UserManagementModal
          currentUser={currentUser}
          onClose={() => setShowUserManagementModal(false)}
          onCurrentUserUpdated={(u) => setCurrentUser(u)}
        />
      )}

      {/* 1. Comprehensive Patient Detail & Longitudinal Tracking Modal */}
      {selectedPatient && (
        <PatientDetailModal
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
          onLogVisit={(p) => {
            setVisitModalPatient(p);
          }}
          onPrintSheet={(p) => {
            setPrintPatient(p);
          }}
          onEditPatient={(p) => setEditingPatient(p)}
          onDeletePatient={(p) => setDeletingPatient(p)}
          onUpdatePatient={handleUpdatePatient}
        />
      )}

      {/* 2. Log New Home Visit Modal (Vitals + ADL + AI SOAP) */}
      {visitModalPatient && (
        <NewVisitModal
          patient={visitModalPatient}
          onClose={() => setVisitModalPatient(null)}
          onSaveVisit={handleSaveVisit}
        />
      )}

      {/* 3. Register New Patient with GPS Auto-Pin & Link Parsing */}
      {showNewPatientModal && (
        <NewPatientModal
          onClose={() => setShowNewPatientModal(false)}
          onSavePatient={handleSaveNewPatient}
        />
      )}

      {/* 4. Edit Patient Information & GPS Location */}
      {editingPatient && (
        <EditPatientModal
          patient={editingPatient}
          onClose={() => setEditingPatient(null)}
          onSavePatient={handleUpdatePatient}
          onDeletePatient={(p) => {
            setEditingPatient(null);
            setDeletingPatient(p);
          }}
        />
      )}

      {/* 4.1 Edit Primary Care Team & Appointment */}
      {editingTeamPatient && (
        <EditTeamAndAppointmentModal
          patient={editingTeamPatient}
          onClose={() => setEditingTeamPatient(null)}
          onSave={(updatedFields) => {
            const updated: Patient = {
              ...editingTeamPatient,
              assignedTo: updatedFields.assignedTo,
              nextVisitDueDate: updatedFields.nextVisitDueDate,
              status: updatedFields.status,
              deviceDueDates: updatedFields.deviceDueDates,
              notes: updatedFields.notes !== undefined ? updatedFields.notes : editingTeamPatient.notes,
            };
            handleUpdatePatient(updated);
            setEditingTeamPatient(null);
          }}
        />
      )}

      {/* 5. Delete Patient Confirmation Modal */}
      {deletingPatient && (
        <DeletePatientConfirmModal
          patient={deletingPatient}
          onClose={() => setDeletingPatient(null)}
          onConfirmDelete={handleDeletePatient}
        />
      )}

      {/* 6. Clear All Data Confirmation Modal */}
      {showClearAllModal && (
        <ClearAllDataModal
          patientCount={patients.length}
          onClose={() => setShowClearAllModal(false)}
          onConfirmClear={handleClearAllPatients}
          onResetToSample={handleResetToSampleData}
        />
      )}

      {/* 7. Smart Route Planner & Multi-Stop Waypoint GPS */}
      {showRoutePlanner && (
        <RoutePlannerModal
          patients={patients}
          onClose={() => setShowRoutePlanner(false)}
          onSelectPatient={(p) => {
            setShowRoutePlanner(false);
            setSelectedPatient(p);
          }}
        />
      )}

      {/* 8. Export to CSV / JSON / Production Deployment Architecture Blueprint */}
      {showExportModal && (
        <ExportModal
          patients={patients}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {/* 9. Ministry of Public Health Standard Printable Visit Record Sheet */}
      {printPatient && (
        <PrintVisitSheetModal
          patient={printPatient}
          onClose={() => setPrintPatient(null)}
        />
      )}
    </div>
  );
}
