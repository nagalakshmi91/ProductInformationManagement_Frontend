import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Input, Select, Button, Drawer } from "../components/ui";
import client from "../api_client";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  useEffect(() => {
    client.getProducts()
      .then(r => setProducts(r.data.data))
      .catch(() => setProducts([]));
  }, []);



  useEffect(() => {
    let filtered = products.filter(product =>
      product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (categoryFilter) filtered = filtered.filter(p => p.category === categoryFilter);
    if (brandFilter) filtered = filtered.filter(p => p.brand === brandFilter);
    if (statusFilter) filtered = filtered.filter(p => p.status === statusFilter);

    setFilteredProducts(filtered);
  }, [products, searchTerm, categoryFilter, brandFilter, statusFilter]);

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const brands = [...new Set(products.map(p => p.brand).filter(Boolean))];
  const statuses = [...new Set(products.map(p => p.status).filter(Boolean))];


  const clearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
    setBrandFilter('');
    setStatusFilter('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your product catalog</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Link to="/imports">
            <Button variant="secondary">Import Products</Button>
          </Link>
          <Link to="/products/new">
            <Button>+ Create Product</Button>
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white shadow rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <Input
              placeholder="Search by SKU or title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select
            placeholder="All Categories"
            options={categories.map(cat => ({ value: cat, label: cat }))}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          />
          <Select
            placeholder="All Brands"
            options={brands.map(brand => ({ value: brand, label: brand }))}
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
          />
        </div>

        {/* Mobile Filter Button */}
        <div className="mt-4 md:hidden">
          <Button
            variant="secondary"
            onClick={() => setIsFilterDrawerOpen(true)}
            className="w-full"
          >
            Filters ({[categoryFilter, brandFilter, statusFilter].filter(Boolean).length})
          </Button>
        </div>

        {/* Desktop Status Filter */}
        <div className="hidden md:flex mt-4 space-x-4">
          <Select
            placeholder="All Statuses"
            options={statuses.map(status => ({ value: status, label: status }))}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
          <Button variant="secondary" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white shadow rounded-lg">
        <Table
          columns={[
            { header: 'SKU', key: 'sku' },
            { header: 'Title', key: 'title' },
            { header: 'Brand', key: 'brand' },
            { header: 'Category', key: 'category' },
            {
              header: 'Status', key: 'status', render: (row) => (
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${row.status === 'Published' ? 'bg-green-100 text-green-800' :
                    row.status === 'Draft' ? 'bg-gray-100 text-gray-800' :
                      'bg-yellow-100 text-yellow-800'
                  }`}>
                  {row.status}
                </span>
              )
            },
            {
              header: 'Actions', key: 'actions', render: (row) => (
                <Link to={`/products/${row.id}`} className="text-blue-600 hover:text-blue-900">
                  Edit
                </Link>
              )
            },
          ]}
          data={filteredProducts}
        />
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        title="Filters"
      >
        <div className="space-y-4">
          <Select
            label="Status"
            placeholder="All Statuses"
            options={statuses.map(status => ({ value: status, label: status }))}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
          <div className="flex space-x-2">
            <Button onClick={() => setIsFilterDrawerOpen(false)} className="flex-1">
              Apply
            </Button>
            <Button variant="secondary" onClick={clearFilters} className="flex-1">
              Clear
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
