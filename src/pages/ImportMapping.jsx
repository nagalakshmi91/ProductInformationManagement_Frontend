import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Select, Table } from "../components/ui";
import api from "../api_client";

const pimFields = [
  { value: "sku", label: "SKU" },
  { value: "title", label: "Title" },
  { value: "brand", label: "Brand" },
  { value: "description", label: "Description" },
  { value: "price", label: "Price" },
  { value: "inventory", label: "Inventory" },
  { value: "category_path", label: "Category Path" },
  { value: "channel", label: "Channel" },
  { value: "image_urls", label: "Image URLs" }
];

export default function ImportMapping() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [headers, setHeaders] = useState([]);
  const [preview, setPreview] = useState([]);
  const [mappings, setMappings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPreview();
  }, []);

  const loadPreview = async () => {
    try {
      const res = await api.previewImport(id);
      setHeaders(res.data.headers);
      setPreview(res.data.preview);

      // auto map identical names
      const autoMap = {};
      res.data.headers.forEach(h => {
        const found = pimFields.find(f =>
          f.value.toLowerCase() === h.toLowerCase()
        );
        if (found) autoMap[h] = found.value;
      });
      setMappings(autoMap);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (column, value) => {
    setMappings({ ...mappings, [column]: value });
  };

  const handleContinue = async () => {
    await api.saveImportMapping(id, mappings);
    navigate(`/imports/${id}/review`);
  };

  if (loading) return <p>Loading mapping...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Import Mapping</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {headers.map(col => (
          <div key={col}>
            <label className="text-sm font-medium">{col}</label>
            <Select
              options={pimFields}
              value={mappings[col] || ""}
              onChange={e => handleChange(col, e.target.value)}
            />
          </div>
        ))}
      </div>

      <Table
        columns={headers.map(h => ({
          header: `${h} → ${mappings[h] || "Not mapped"}`,
          key: h
        }))}
        data={preview}
      />

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => navigate("/imports")}>
          ← Back
        </Button>
        <Button onClick={handleContinue}>
          Continue →
        </Button>
      </div>
    </div>
  );
}
