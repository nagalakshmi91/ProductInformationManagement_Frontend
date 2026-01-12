import React from 'react';
import { Table } from '../components/ui';

const kpiData = [
  { title: 'Total Products', value: '1,234', change: '+12%', icon: '📦' },
  { title: 'Published Products', value: '987', change: '+8%', icon: '✅' },
  { title: 'Pending Imports', value: '45', change: '-5%', icon: '⏳' },
];

const recentImports = [
  { id: 1, file: 'products_batch_1.csv', status: 'Completed', rows: 150, date: '2024-01-15' },
  { id: 2, file: 'products_batch_2.csv', status: 'Processing', rows: 200, date: '2024-01-14' },
  { id: 3, file: 'products_batch_3.csv', status: 'Failed', rows: 75, date: '2024-01-13' },
];

const recentProducts = [
  { id: 1, sku: 'PROD-001', title: 'Wireless Headphones', brand: 'TechCorp', status: 'Published' },
  { id: 2, sku: 'PROD-002', title: 'Bluetooth Speaker', brand: 'AudioMax', status: 'Draft' },
  { id: 3, sku: 'PROD-003', title: 'Smart Watch', brand: 'WearTech', status: 'Published' },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to your PIM Portal</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {kpiData.map((kpi, index) => (
          <div key={index} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-2xl">{kpi.icon}</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {kpi.title}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {kpi.value}
                      </div>
                      <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                        kpi.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {kpi.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Imports */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Recent Imports
            </h3>
            <Table
              columns={[
                { header: 'File', key: 'file' },
                { header: 'Status', key: 'status', render: (row) => (
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    row.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    row.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {row.status}
                  </span>
                )},
                { header: 'Rows', key: 'rows' },
                { header: 'Date', key: 'date' },
              ]}
              data={recentImports}
            />
          </div>
        </div>

        {/* Recent Products */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Recent Products
            </h3>
            <Table
              columns={[
                { header: 'SKU', key: 'sku' },
                { header: 'Title', key: 'title' },
                { header: 'Brand', key: 'brand' },
                { header: 'Status', key: 'status', render: (row) => (
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    row.status === 'Published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {row.status}
                  </span>
                )},
              ]}
              data={recentProducts}
            />
          </div>
        </div>
      </div>
    </div>
  );
}