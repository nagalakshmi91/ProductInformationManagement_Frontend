import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Tabs, Input, Select, Button, FileUploader } from "../components/ui";
import { useToast } from "../contexts/ToastContext";
import client from "../api_client";



export default function ProductEdit() {
  const { id } = useParams();
  const isCreateMode = id === "new";

  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [product, setProduct] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [allCategories, setAllCategories] = useState([]);
  const [allChannels, setAllChannels] = useState([]);

  const emptyProduct = {
    sku: "",
    title: "",
    description: "",
    brand: "",
    status: "draft",
    price: null,
    currency: "USD",
    inventory: null,
    categories: [],
    channels: [],
    attributes: [],
    media: []
  };


  useEffect(() => {
    async function loadData() {
      try {
        // Always load masters
        const [catsRes, chsRes] = await Promise.all([
          client.getCategories(),
          client.getChannels()
        ]);

        setAllCategories(catsRes.data);
        setAllChannels(chsRes.data);

        // CREATE MODE
        if (isCreateMode) {
          setProduct(emptyProduct);
          return;
        }

        // EDIT MODE
        const [
          productRes,
          prodCatsRes,
          prodChsRes,
          prodPriRes
        ] = await Promise.all([
          client.getProduct(id),
          client.getProductCategories(id),
          client.getProductChannels(id),
          client.getProductPricing(id)
        ]);

        const productData = productRes.data.data;
        const pricing = prodPriRes.data?.[0] || {};

        setProduct({
          ...productData,
          categories: prodCatsRes.data.map(c => c.name),
          channels: prodChsRes.data.map(c => c.name),

          price: pricing.price ?? null,
          currency: pricing.currency ?? "USD",
          inventory: pricing.inventory ?? null,

          attributes: productData.attributes || [],
          media: productData.media || []
        });

      } catch (err) {
        console.error(err);
        showError("Failed to load product");
      }
    }

    loadData();
  }, [id]);



  const validateProduct = () => {
    const newErrors = {};

    if (!product.sku?.trim()) newErrors.sku = 'SKU is required';
    if (!product.title?.trim()) newErrors.title = 'Title is required';
    if (!product.brand?.trim()) newErrors.brand = 'Brand is required';
    if (product.price != null && product.price <= 0)
      newErrors.price = 'Price must be greater than 0';

    if (product.inventory != null && product.inventory < 0)
      newErrors.inventory = 'Inventory cannot be negative';


    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildProductPayload = () => ({
    sku: product.sku,
    title: product.title,
    brand: product.brand,

    pricing: {
      price: product.price,
      currency: product.currency,
      inventory: product.inventory
    },

    // IMPORTANT: backend expects IDs, not names
    categories: allCategories
      .filter(c => product.categories.includes(c.name))
      .map(c => c.id),

    channels: allChannels
      .filter(ch => product.channels.includes(ch.name))
      .map(ch => ch.id),

    attributes: product.attributes.map(a => ({
      name: a.name,
      value: a.value
    })),

    media: product.media.map(m => ({
      file_url: m.file_url,
      file_type: m.file_type,
      is_primary: m.is_primary
    }))
  });


  const handleMediaSelect = (files) => {
    if (!files || !files.length) return;

    const newMedia = Array.from(files).map(file => ({
      id: crypto.randomUUID(),       // temp ID for UI
      file,                          // actual File object
      file_url: URL.createObjectURL(file), // preview
      file_type: file.type,
      is_primary: false,
      isNew: true                    // flag for backend upload
    }));

    setProduct(prev => ({
      ...prev,
      media: [...prev.media, ...newMedia]
    }));
  };

  const handleRemoveMedia = (mediaId) => {
    setProduct(prev => ({
      ...prev,
      media: prev.media.filter(m => m.id !== mediaId)
    }));
  };

  const setPrimaryMedia = (mediaId) => {
    setProduct(prev => ({
      ...prev,
      media: prev.media.map(m => ({
        ...m,
        is_primary: m.id === mediaId
      }))
    }));
  };

  const uploadMediaToServer = async (productId) => {
    const newFiles = product.media.filter(m => m.isNew);

    if (!newFiles.length) return;

    const files = newFiles.map(m => m.file);

    const res = await client.uploadProductMedia(productId, files);

    // Replace temp media with saved media from backend
    setProduct(prev => ({
      ...prev,
      media: [
        ...prev.media.filter(m => !m.isNew),
        ...res.data.data.map(m => ({
          ...m,
          file_url: m.file_url
        }))
      ]
    }));
  };

  const handleSave = async () => {
    if (!validateProduct()) {
      showError("Please fix the validation errors");
      return;
    }

    setLoading(true);
    try {
      const payload = buildProductPayload();

      // CREATE MODE
      if (isCreateMode) {
        const res = await client.createProduct(payload);

        const productId = res.data.id;

        await uploadMediaToServer(productId);

        showSuccess("Product created successfully!");
        navigate(`/products/${productId}`);
        return;
      }

      // UPDATE MODE (basic info only for now)
      await client.updateProduct(id, {
        title: product.title,
        description: product.description,
        brand: product.brand,
        status: product.status || "draft"
      });

      showSuccess("Product saved successfully!");
    } catch (error) {
      console.error(error);
      showError("Error saving product");
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (isCreateMode) {
      showError("Please save the product before publishing");
      return;
    }

    if (!validateProduct()) {
      showError("Please fix validation errors before publishing");
      return;
    }

    setLoading(true);
    try {
      await client.updateProduct(id, {
        ...product,
        status: "Published"
      });

      setProduct(prev => ({ ...prev, status: "Published" }));
      showSuccess("Product published successfully!");
    } catch (error) {
      showError("Error publishing product");
    } finally {
      setLoading(false);
    }
  };


  if (!product) return <div className="flex justify-center py-8">Loading...</div>;

  const tabs = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'pricing', label: 'Pricing & Inventory' },
    { id: 'attributes', label: 'Attributes' },
    { id: 'categories', label: 'Categories' },
    { id: 'media', label: 'Media' },
    { id: 'channels', label: 'Channels' },
    { id: 'audit', label: 'Audit' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isCreateMode ? "Create Product" : "Edit Product"}
          </h1>

          {!isCreateMode && (
            <p className="text-gray-600">SKU: {product.sku}</p>
          )}

        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={() => navigate('/products')}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </Button>
          <Button onClick={handlePublish} disabled={loading || product.status === 'Published'}>
            {loading ? 'Publishing...' : 'Publish'}
          </Button>
        </div>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          {activeTab === 'basic' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Input
                  label="SKU"
                  value={product.sku}
                  onChange={(e) => setProduct({ ...product, sku: e.target.value })}
                  error={errors.sku}
                  required
                />
                <Input
                  label="Title"
                  value={product.title}
                  onChange={(e) => setProduct({ ...product, title: e.target.value })}
                  error={errors.title}
                  required
                />
                <Input
                  label="Brand"
                  value={product.brand}
                  onChange={(e) => setProduct({ ...product, brand: e.target.value })}
                  error={errors.brand}
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={product.description}
                    onChange={(e) => setProduct({ ...product, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Product Preview</h3>
                  <div className="aspect-w-1 aspect-h-1 bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">Product Image</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-600">{product.title}</p>
                  <p className="text-sm text-gray-500">{product.brand}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Price"
                    type="number"
                    step="0.01"
                    value={product.price}
                    onChange={(e) => setProduct({ ...product, price: parseFloat(e.target.value) })}
                    error={errors.price}
                    required
                  />
                  <Select
                    label="Currency"
                    options={[
                      { value: 'USD', label: 'USD' },
                      { value: 'EUR', label: 'EUR' },
                      { value: 'GBP', label: 'GBP' },
                    ]}
                    value={product.currency}
                    onChange={(e) => setProduct({ ...product, currency: e.target.value })}
                  />
                </div>
                <Input
                  label="Inventory"
                  type="number"
                  value={product.inventory}
                  onChange={(e) => setProduct({ ...product, inventory: parseInt(e.target.value) })}
                  error={errors.inventory}
                  required
                />
              </div>
            </div>
          )}

          {activeTab === 'attributes' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Product Attributes</h3>
                <Button size="sm">+ Add Attribute</Button>
              </div>
              <div className="space-y-2">
                {product.attributes.map((attr, index) => (
                  <div key={index} className="flex space-x-2">
                    <Input placeholder="Attribute name" value={attr.name} />
                    <Input placeholder="Value" value={attr.value} />
                    <Button variant="danger" size="sm">Remove</Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Categories</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Available Categories</h4>
                  <div className="space-y-1">
                    {allCategories.map(cat => (
                      <label key={cat.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={product.categories.includes(cat.name)}
                          onChange={(e) => {
                            const newCats = e.target.checked
                              ? [...product.categories, cat.name]
                              : product.categories.filter(c => c !== cat.name);
                            setProduct({ ...product, categories: newCats });
                          }}
                          className="mr-2"
                        />
                        {cat.name}
                      </label>
                    ))}

                  </div>
                </div>
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-2">Selected Categories</h4>
                  <div className="space-y-1">
                    {product.categories.map(cat => (
                      <div key={cat} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                        {cat}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Media Gallery</h3>
                <FileUploader onFileSelect={handleMediaSelect} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {product.media.map((item) => (
                  <div key={item.id} className="border rounded-lg p-2 relative">

                    {/* Preview */}
                    <div className="w-full h-32 bg-gray-100 rounded mb-2 overflow-hidden">
                      {item.file_url ? (
                        <img
                          src={item.file_url}
                          alt="media"
                          className="w-full h-full object-cover cursor-pointer"
                          onClick={() => window.open(item.file_url, "_blank")}
                        />
                      ) : (
                        <span className="text-gray-500 text-sm">No Preview</span>
                      )}
                    </div>

                    {/* Primary badge */}
                    {item.is_primary && (
                      <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                        Primary
                      </span>
                    )}

                    {/* Actions */}
                    <div className="flex justify-between items-center">
                      <button
                        className="text-xs text-blue-600"
                        onClick={() => setPrimaryMedia(item.id)}
                      >
                        Set Primary
                      </button>

                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleRemoveMedia(item.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'channels' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Sales Channels</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allChannels.map(ch => (
                  <label key={ch.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={product.channels.includes(ch.name)}
                      onChange={(e) => {
                        const newChannels = e.target.checked
                          ? [...product.channels, ch.name]
                          : product.channels.filter(c => c !== ch.name);
                        setProduct({ ...product, channels: newChannels });
                      }}
                      className="mr-3"
                    />
                    {ch.name}
                  </label>
                ))}

              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Audit Trail</h3>
              <div className="space-y-2">
                <div className="flex justify-between py-2 border-b">
                  <span>Created</span>
                  <span className="text-gray-600">{product.created_at}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Last Updated</span>
                  <span className="text-gray-600">{product.updated_at}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Status</span>
                  <span className="text-gray-600">{product.status}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Actions */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={() => navigate('/products')} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading} className="flex-1">
            {loading ? 'Saving...' : 'Save'}
          </Button>
          <Button onClick={handlePublish} disabled={loading || product.status === 'Published'} className="flex-1">
            {loading ? 'Publishing...' : 'Publish'}
          </Button>
        </div>
      </div>
    </div>
  );
}
