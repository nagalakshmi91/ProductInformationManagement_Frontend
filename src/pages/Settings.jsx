import React, { useState } from 'react';
import { Button, Input, Select, Table, Modal } from '../components/ui';

const mockUsers = [
  { id: 1, email: 'admin@pim.local', role: 'Admin', status: 'Active', lastLogin: '2024-01-15T14:30:00Z' },
  { id: 2, email: 'editor@pim.local', role: 'Editor', status: 'Active', lastLogin: '2024-01-14T09:15:00Z' },
  { id: 3, email: 'viewer@pim.local', role: 'Viewer', status: 'Inactive', lastLogin: '2024-01-10T16:45:00Z' },
];

const mockApiKeys = [
  { id: 1, name: 'Production API', key: 'pk_live_...', created: '2024-01-01', lastUsed: '2024-01-15T14:30:00Z' },
  { id: 2, name: 'Development API', key: 'pk_test_...', created: '2024-01-05', lastUsed: '2024-01-14T09:15:00Z' },
];

const mockTemplates = [
  { id: 1, name: 'Default Product Import', fields: ['sku', 'title', 'brand', 'price'], created: '2024-01-01', usage: 25 },
  { id: 2, name: 'Extended Product Import', fields: ['sku', 'title', 'brand', 'price', 'description'], created: '2024-01-05', usage: 12 },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState('users');
  const [users, setUsers] = useState(mockUsers);
  const [apiKeys, setApiKeys] = useState(mockApiKeys);
  const [templates, setTemplates] = useState(mockTemplates);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddApiKeyModal, setShowAddApiKeyModal] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', role: 'Viewer' });
  const [newApiKey, setNewApiKey] = useState({ name: '' });

  const sections = [
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'api-keys', label: 'API Keys', icon: '🔑' },
    { id: 'templates', label: 'Import Templates', icon: '📋' },
  ];

  const handleAddUser = () => {
    const user = {
      id: Math.max(...users.map(u => u.id)) + 1,
      email: newUser.email,
      role: newUser.role,
      status: 'Active',
      lastLogin: null,
    };
    setUsers([...users, user]);
    setNewUser({ email: '', role: 'Viewer' });
    setShowAddUserModal(false);
  };

  const handleAddApiKey = () => {
    const apiKey = {
      id: Math.max(...apiKeys.map(k => k.id)) + 1,
      name: newApiKey.name,
      key: `pk_${Math.random().toString(36).substr(2, 9)}_...`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: null,
    };
    setApiKeys([...apiKeys, apiKey]);
    setNewApiKey({ name: '' });
    setShowAddApiKeyModal(false);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'users':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Users</h2>
              <Button onClick={() => setShowAddUserModal(true)}>+ Add User</Button>
            </div>
            <Table
              columns={[
                { header: 'Email', key: 'email' },
                { header: 'Role', key: 'role' },
                {
                  header: 'Status',
                  key: 'status',
                  render: (row) => (
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      row.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {row.status}
                    </span>
                  )
                },
                {
                  header: 'Last Login',
                  key: 'lastLogin',
                  render: (row) => row.lastLogin ? new Date(row.lastLogin).toLocaleDateString() : 'Never'
                },
                {
                  header: 'Actions',
                  key: 'actions',
                  render: (row) => (
                    <div className="flex space-x-2">
                      <Button variant="secondary" size="sm">Edit</Button>
                      <Button variant="danger" size="sm">Delete</Button>
                    </div>
                  )
                },
              ]}
              data={users}
            />
          </div>
        );

      case 'api-keys':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">API Keys</h2>
              <Button onClick={() => setShowAddApiKeyModal(true)}>+ Add API Key</Button>
            </div>
            <Table
              columns={[
                { header: 'Name', key: 'name' },
                { header: 'Key', key: 'key' },
                { header: 'Created', key: 'created' },
                {
                  header: 'Last Used',
                  key: 'lastUsed',
                  render: (row) => row.lastUsed ? new Date(row.lastUsed).toLocaleDateString() : 'Never'
                },
                {
                  header: 'Actions',
                  key: 'actions',
                  render: (row) => (
                    <Button variant="danger" size="sm">Revoke</Button>
                  )
                },
              ]}
              data={apiKeys}
            />
          </div>
        );

      case 'templates':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Import Templates</h2>
              <Button>+ Create Template</Button>
            </div>
            <Table
              columns={[
                { header: 'Name', key: 'name' },
                {
                  header: 'Fields',
                  key: 'fields',
                  render: (row) => row.fields.join(', ')
                },
                { header: 'Created', key: 'created' },
                { header: 'Usage Count', key: 'usage' },
                {
                  header: 'Actions',
                  key: 'actions',
                  render: (row) => (
                    <div className="flex space-x-2">
                      <Button variant="secondary" size="sm">Edit</Button>
                      <Button variant="secondary" size="sm">Duplicate</Button>
                      <Button variant="danger" size="sm">Delete</Button>
                    </div>
                  )
                },
              ]}
              data={templates}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage users, API keys, and system configuration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow rounded-lg p-4">
            <nav className="space-y-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                    activeSection === section.id
                      ? 'bg-blue-100 text-blue-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span className="mr-3">{section.icon}</span>
                  {section.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="bg-white shadow rounded-lg p-6">
            {renderSection()}
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        title="Add User"
      >
        <div className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            required
          />
          <Select
            label="Role"
            options={[
              { value: 'Admin', label: 'Admin' },
              { value: 'Editor', label: 'Editor' },
              { value: 'Viewer', label: 'Viewer' },
            ]}
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
          />
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setShowAddUserModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddUser}>Add User</Button>
          </div>
        </div>
      </Modal>

      {/* Add API Key Modal */}
      <Modal
        isOpen={showAddApiKeyModal}
        onClose={() => setShowAddApiKeyModal(false)}
        title="Add API Key"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={newApiKey.name}
            onChange={(e) => setNewApiKey({ ...newApiKey, name: e.target.value })}
            required
          />
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setShowAddApiKeyModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddApiKey}>Create API Key</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}