import React, { useState } from 'react';
import { Table, Input, Select, Button } from '../components/ui';

const mockAuditLogs = [
  { id: 1, timestamp: '2024-01-15T14:30:00Z', user: 'admin@pim.local', action: 'CREATE', entity: 'Product', entityId: 'PROD-001', details: 'Created new product "Wireless Headphones"' },
  { id: 2, timestamp: '2024-01-15T14:25:00Z', user: 'admin@pim.local', action: 'UPDATE', entity: 'Product', entityId: 'PROD-001', details: 'Updated price from $199.99 to $189.99' },
  { id: 3, timestamp: '2024-01-15T14:20:00Z', user: 'admin@pim.local', action: 'UPLOAD', entity: 'Import', entityId: '1', details: 'Uploaded products_batch_1.csv (150 rows)' },
  { id: 4, timestamp: '2024-01-14T16:45:00Z', user: 'admin@pim.local', action: 'DELETE', entity: 'Media', entityId: '5', details: 'Deleted unused image file' },
  { id: 5, timestamp: '2024-01-14T16:30:00Z', user: 'admin@pim.local', action: 'UPDATE', entity: 'Category', entityId: '2', details: 'Renamed category from "Audio Devices" to "Audio"' },
  { id: 6, timestamp: '2024-01-14T10:15:00Z', user: 'admin@pim.local', action: 'PUBLISH', entity: 'Product', entityId: 'PROD-002', details: 'Published product to all channels' },
  { id: 7, timestamp: '2024-01-13T09:00:00Z', user: 'admin@pim.local', action: 'IMPORT', entity: 'Import', entityId: '1', details: 'Completed import job with 145/150 successful rows' },
];

export default function Audit() {
  const [logs, setLogs] = useState(mockAuditLogs);
  const [filteredLogs, setFilteredLogs] = useState(mockAuditLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');

  React.useEffect(() => {
    let filtered = logs.filter(log =>
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entityId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (actionFilter) filtered = filtered.filter(log => log.action === actionFilter);
    if (entityFilter) filtered = filtered.filter(log => log.entity === entityFilter);
    if (userFilter) filtered = filtered.filter(log => log.user === userFilter);

    setFilteredLogs(filtered);
  }, [logs, searchTerm, actionFilter, entityFilter, userFilter]);

  const actions = [...new Set(logs.map(log => log.action))];
  const entities = [...new Set(logs.map(log => log.entity))];
  const users = [...new Set(logs.map(log => log.user))];

  const clearFilters = () => {
    setSearchTerm('');
    setActionFilter('');
    setEntityFilter('');
    setUserFilter('');
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'CREATE': return 'bg-green-100 text-green-800';
      case 'UPDATE': return 'bg-blue-100 text-blue-800';
      case 'DELETE': return 'bg-red-100 text-red-800';
      case 'UPLOAD': return 'bg-yellow-100 text-yellow-800';
      case 'IMPORT': return 'bg-purple-100 text-purple-800';
      case 'PUBLISH': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Group logs by date for mobile view
  const groupedLogs = filteredLogs.reduce((groups, log) => {
    const date = new Date(log.timestamp).toLocaleDateString();
    if (!groups[date]) groups[date] = [];
    groups[date].push(log);
    return groups;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-gray-600">Track all system activities and changes</p>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            placeholder="All Actions"
            options={actions.map(action => ({ value: action, label: action }))}
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          />
          <Select
            placeholder="All Entities"
            options={entities.map(entity => ({ value: entity, label: entity }))}
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
          />
          <Select
            placeholder="All Users"
            options={users.map(user => ({ value: user, label: user }))}
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
          />
          <Button variant="secondary" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white shadow rounded-lg">
        <Table
          columns={[
            {
              header: 'Timestamp',
              key: 'timestamp',
              render: (row) => new Date(row.timestamp).toLocaleString()
            },
            { header: 'User', key: 'user' },
            {
              header: 'Action',
              key: 'action',
              render: (row) => (
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getActionColor(row.action)}`}>
                  {row.action}
                </span>
              )
            },
            { header: 'Entity', key: 'entity' },
            { header: 'Entity ID', key: 'entityId' },
            { header: 'Details', key: 'details' },
          ]}
          data={filteredLogs}
        />
      </div>

      {/* Mobile Grouped List */}
      <div className="md:hidden space-y-4">
        {Object.entries(groupedLogs).map(([date, dateLogs]) => (
          <div key={date} className="bg-white shadow rounded-lg">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">{date}</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {dateLogs.map((log) => (
                <div key={log.id} className="px-4 py-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getActionColor(log.action)}`}>
                      {log.action}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm">
                      <span className="font-medium">User:</span> {log.user}
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Entity:</span> {log.entity} ({log.entityId})
                    </div>
                    <div className="text-sm text-gray-600">
                      {log.details}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filteredLogs.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No audit logs found</h3>
          <p className="text-gray-600">Try adjusting your filters.</p>
        </div>
      )}
    </div>
  );
}