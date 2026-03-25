import { useState, useMemo, useCallback } from 'react';
import { FolderCog, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '../stores/authStore';
import { useProjectStore } from '../stores/projectStore';
import type { Project, ProjectPhase, User } from '../data/types';
import { DEPARTMENTS, STORAGE_KEYS } from '../data/constants';
import { PHASE_CONFIG } from '../data/constants';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ProjectTable } from '../components/tables/ProjectTable';
import { AuditLogTable } from '../components/tables/AuditLogTable';

function getAllUsers(): User[] {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) return [];
  return JSON.parse(raw);
}

interface ProjectFormData {
  projectCode: string;
  projectName: string;
  phase: ProjectPhase;
  department: string;
  budgetHours: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

const emptyForm: ProjectFormData = {
  projectCode: '',
  projectName: '',
  phase: 'planning',
  department: 'Engineering',
  budgetHours: '',
  startDate: '',
  endDate: '',
  isActive: true,
};

export function ProjectAdminPage() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const projects = useProjectStore((s) => s.projects);
  const phaseLog = useProjectStore((s) => s.phaseLog);
  const addProject = useProjectStore((s) => s.addProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const changePhase = useProjectStore((s) => s.changePhase);

  const [phaseFilter, setPhaseFilter] = useState<ProjectPhase | ''>('');
  const [deptFilter, setDeptFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [editProject, setEditProject] = useState<Project | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [form, setForm] = useState<ProjectFormData>(emptyForm);
  const [phaseChangeConfirm, setPhaseChangeConfirm] = useState<{
    from: ProjectPhase;
    to: ProjectPhase;
  } | null>(null);

  const allUsers = useMemo(() => getAllUsers(), []);

  const filteredProjects = useMemo(() => {
    let result = [...projects];
    if (phaseFilter) {
      result = result.filter((p) => p.phase === phaseFilter);
    }
    if (deptFilter) {
      result = result.filter((p) => p.department === deptFilter);
    }
    if (activeFilter === 'active') {
      result = result.filter((p) => p.isActive);
    } else if (activeFilter === 'inactive') {
      result = result.filter((p) => !p.isActive);
    }
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.projectCode.toLowerCase().includes(lower) ||
          p.projectName.toLowerCase().includes(lower),
      );
    }
    return result;
  }, [projects, phaseFilter, deptFilter, activeFilter, searchTerm]);

  const openAdd = useCallback(() => {
    setForm(emptyForm);
    setIsAddMode(true);
    setEditProject(null);
  }, []);

  const openEdit = useCallback((project: Project) => {
    setForm({
      projectCode: project.projectCode,
      projectName: project.projectName,
      phase: project.phase,
      department: project.department,
      budgetHours: project.budgetHours !== null ? String(project.budgetHours) : '',
      startDate: project.startDate,
      endDate: project.endDate ?? '',
      isActive: project.isActive,
    });
    setIsAddMode(false);
    setEditProject(project);
  }, []);

  const closeModal = useCallback(() => {
    setEditProject(null);
    setIsAddMode(false);
    setPhaseChangeConfirm(null);
    setForm(emptyForm);
  }, []);

  const handlePhaseChange = useCallback(
    (newPhase: ProjectPhase) => {
      if (editProject && newPhase !== editProject.phase) {
        setPhaseChangeConfirm({ from: editProject.phase, to: newPhase });
      }
      setForm((prev) => ({ ...prev, phase: newPhase }));
    },
    [editProject],
  );

  const handleSave = useCallback(() => {
    if (!form.projectCode.trim() || !form.projectName.trim()) {
      toast.error('Project code and name are required');
      return;
    }

    const budgetHours = form.budgetHours ? Number(form.budgetHours) : null;

    if (isAddMode) {
      const newProject: Project = {
        id: `proj-${Date.now()}`,
        organisationId: currentUser.organisationId,
        projectCode: form.projectCode.trim(),
        projectName: form.projectName.trim(),
        phase: form.phase,
        department: form.department,
        isActive: form.isActive,
        budgetHours,
        startDate: form.startDate || new Date().toISOString().split('T')[0],
        endDate: form.endDate || null,
      };
      addProject(newProject);
      toast.success(`Project ${form.projectCode} created`);
    } else if (editProject) {
      if (phaseChangeConfirm) {
        changePhase(
          editProject.id,
          form.phase,
          currentUser.id,
          `Changed from ${PHASE_CONFIG[phaseChangeConfirm.from].label} to ${PHASE_CONFIG[phaseChangeConfirm.to].label}`,
        );
      }

      updateProject(editProject.id, {
        projectCode: form.projectCode.trim(),
        projectName: form.projectName.trim(),
        phase: phaseChangeConfirm ? undefined : form.phase,
        department: form.department,
        isActive: form.isActive,
        budgetHours,
        startDate: form.startDate,
        endDate: form.endDate || null,
      });
      toast.success(`Project ${form.projectCode} updated`);
    }

    closeModal();
  }, [
    form,
    isAddMode,
    editProject,
    phaseChangeConfirm,
    addProject,
    updateProject,
    changePhase,
    currentUser,
    closeModal,
  ]);

  const isModalOpen = isAddMode || editProject !== null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <FolderCog className="w-6 h-6 text-navy" />
          <h1 className="text-2xl font-bold text-text-primary">Project Register</h1>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openAdd}>
          New Project
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects..."
            className="pl-9 pr-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral w-56"
          />
        </div>
        <select
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value as ProjectPhase | '')}
          className="px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
        >
          <option value="">All Phases</option>
          <option value="planning">Planning</option>
          <option value="execution">Execution</option>
          <option value="warranty">Warranty</option>
        </select>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-1.5 text-sm border border-border rounded-lg bg-white focus:outline-none focus:border-coral cursor-pointer"
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <div className="flex items-center border border-border rounded-lg overflow-hidden">
          {(['all', 'active', 'inactive'] as const).map((val) => (
            <button
              key={val}
              onClick={() => setActiveFilter(val)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeFilter === val
                  ? 'bg-navy text-white'
                  : 'bg-white text-text-secondary hover:bg-gray-50'
              }`}
            >
              {val.charAt(0).toUpperCase() + val.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <Card padding={false}>
        <ProjectTable projects={filteredProjects} onRowClick={openEdit} />
      </Card>

      <AuditLogTable phaseLog={phaseLog} users={allUsers} />

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={isAddMode ? 'New Project' : `Edit — ${editProject?.projectCode ?? ''}`}
        size="lg"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={closeModal}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              {isAddMode ? 'Create Project' : 'Save Changes'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">
                Project Code
              </label>
              <input
                type="text"
                value={form.projectCode}
                onChange={(e) => setForm((p) => ({ ...p, projectCode: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30"
                placeholder="e.g. EX-014"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">
                Project Name
              </label>
              <input
                type="text"
                value={form.projectName}
                onChange={(e) => setForm((p) => ({ ...p, projectName: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30"
                placeholder="e.g. Solar North Phase 2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">Phase</label>
              <select
                value={form.phase}
                onChange={(e) => handlePhaseChange(e.target.value as ProjectPhase)}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral cursor-pointer"
              >
                <option value="planning">Planning</option>
                <option value="execution">Execution</option>
                <option value="warranty">Warranty</option>
              </select>
              {phaseChangeConfirm && (
                <p className="mt-1 text-xs text-warning">
                  Phase will change from {PHASE_CONFIG[phaseChangeConfirm.from].label} to{' '}
                  {PHASE_CONFIG[phaseChangeConfirm.to].label}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">
                Department
              </label>
              <select
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral cursor-pointer"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">
                Budget Hours
              </label>
              <input
                type="number"
                value={form.budgetHours}
                onChange={(e) => setForm((p) => ({ ...p, budgetHours: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30"
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30 cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1">
                End Date
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-success" />
            </label>
            <span className="text-sm text-text-secondary">
              {form.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
