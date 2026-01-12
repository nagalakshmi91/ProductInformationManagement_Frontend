import React, { useState, useEffect } from 'react';
import { Button, Input, Select, FileUploader, Drawer } from '../components/ui';
import client from "../api_client";

// const mockMedia = [
//   { id: 1, name: 'product-image-1.jpg', type: 'image', size: '2.3 MB', uploadedAt: '2024-01-15', assignedTo: 'PROD-001', primary: true },
//   { id: 2, name: 'product-image-2.png', type: 'image', size: '1.8 MB', uploadedAt: '2024-01-14', assignedTo: 'PROD-002', primary: false },
//   { id: 3, name: 'user-manual.pdf', type: 'document', size: '5.2 MB', uploadedAt: '2024-01-13', assignedTo: 'PROD-001', primary: false },
//   { id: 4, name: 'product-specs.pdf', type: 'document', size: '3.1 MB', uploadedAt: '2024-01-12', assignedTo: 'PROD-003', primary: false },
//   { id: 5, name: 'hero-banner.jpg', type: 'image', size: '4.7 MB', uploadedAt: '2024-01-11', assignedTo: null, primary: false },
//   { id: 6, name: 'thumbnail.png', type: 'image', size: '0.8 MB', uploadedAt: '2024-01-10', assignedTo: 'PROD-002', primary: false },
// ];

export default function Media() {
  const [media, setMedia] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploadDrawerOpen, setIsUploadDrawerOpen] = useState(false);
  const [isDetailsDrawerOpen, setIsDetailsDrawerOpen] = useState(false);

  const filteredMedia = media.filter(item => {
    const matchesType = !filterType || item.type === filterType;
    const matchesSearch = !searchTerm ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.assignedTo && item.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesType && matchesSearch;
  });

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    try {
      const res = await client.getAllMedia();

      const formatted = res.data.data.map(item => ({
        id: item.id,
        name: item.file_url.split("/").pop(),
        type: item.file_type.startsWith("image") ? "image" : "document",
        size: "—",
        uploadedAt: new Date(item.created_at).toISOString().split("T")[0],
        assignedTo: item.sku,
        primary: item.is_primary,
        url: item.file_url
      }));

      setMedia(formatted);
    } catch (err) {
      console.error(err);
    }
  };
const handleDelete = async () => {
  await client.deleteMedia(selectedMedia.id);
  setIsDetailsDrawerOpen(false);
  loadMedia();
};

  const handleMediaClick = (item) => {
    setSelectedMedia(item);
    setIsDetailsDrawerOpen(true);
  };

  const handleFileUpload = (files) => {
    // In real app: upload files
    const newMedia = files.map((file, index) => ({
      id: media.length + index + 1,
      name: file.name,
      type: file.type.startsWith('image/') ? 'image' : 'document',
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      uploadedAt: new Date().toISOString().split('T')[0],
      assignedTo: null,
      primary: false,
    }));
    setMedia([...media, ...newMedia]);
    setIsUploadDrawerOpen(false);
  };

  const getTypeIcon = (type) => {
    return type === 'image' ? '🖼️' : '📄';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Media Manager</h1>
          <p className="text-gray-600">Manage product images and documents</p>
        </div>
        <Button onClick={() => setIsUploadDrawerOpen(true)}>
          Upload Media
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Search by name or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            placeholder="All Types"
            options={[
              { value: 'image', label: 'Images' },
              { value: 'document', label: 'Documents' },
            ]}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          />
          <div className="flex justify-end">
            <Button
              variant="secondary"
              onClick={() => {
                setSearchTerm('');
                setFilterType('');
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Media Grid */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {filteredMedia.map((item) => (
            <div
              key={item.id}
              onClick={() => handleMediaClick(item)}
              className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="text-center">
                {item.type === "image" ? (
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-24 w-full object-cover rounded"
                  />
                ) : (
                  <div className="text-4xl mb-2">📄</div>
                )}

                <div className="text-sm font-medium text-gray-900 truncate" title={item.name}>
                  {item.name}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {item.size}
                </div>
                {item.primary && (
                  <div className="text-xs text-blue-600 font-medium mt-1">
                    Primary
                  </div>
                )}
                {item.assignedTo && (
                  <div className="text-xs text-gray-600 mt-1">
                    {item.assignedTo}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredMedia.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📁</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No media found</h3>
            <p className="text-gray-600">Try adjusting your filters or upload some media.</p>
          </div>
        )}
      </div>

      {/* Upload Drawer */}
      <Drawer
        isOpen={isUploadDrawerOpen}
        onClose={() => setIsUploadDrawerOpen(false)}
        title="Upload Media"
      >
        <div className="space-y-4">
          <FileUploader
            accept="image/*,.pdf,.doc,.docx"
            multiple
            onFileSelect={handleFileUpload}
          />
          <p className="text-sm text-gray-600">
            Supported formats: Images (JPG, PNG, WebP), Documents (PDF, DOC, DOCX)
          </p>
        </div>
      </Drawer>

      {/* Details Drawer */}
      <Drawer
        isOpen={isDetailsDrawerOpen}
        onClose={() => setIsDetailsDrawerOpen(false)}
        title="Media Details"
      >
        {selectedMedia && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-6xl mb-4">{getTypeIcon(selectedMedia.type)}</div>
              <h3 className="text-lg font-medium text-gray-900">{selectedMedia.name}</h3>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-500">Type:</span>
                <span className="text-sm text-gray-900 capitalize">{selectedMedia.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-500">Size:</span>
                <span className="text-sm text-gray-900">{selectedMedia.size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-500">Uploaded:</span>
                <span className="text-sm text-gray-900">{selectedMedia.uploadedAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-500">Assigned to:</span>
                <span className="text-sm text-gray-900">{selectedMedia.assignedTo || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-500">Primary:</span>
                <span className="text-sm text-gray-900">{selectedMedia.primary ? 'Yes' : 'No'}</span>
              </div>
            </div>

            <div className="flex space-x-2 pt-4">
              <Button className="flex-1">Preview</Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => window.open(selectedMedia.url, "_blank")}
              >
                Download
              </Button>
            </div>
            <div className="flex space-x-2">
              <Button variant="secondary" className="flex-1">Assign to Product</Button>
              <Button variant="danger" className="flex-1">Delete</Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}