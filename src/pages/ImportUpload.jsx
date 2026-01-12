import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileUploader, Button, Table } from "../components/ui";
import client from "../api_client";

export default function ImportUpload() {
  const navigate = useNavigate();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = async (files) => {
    if (!files.length) return;

    const file = files[0];
    setUploadedFile(file);
    setLoading(true);

    try {
      // 1️⃣ Upload
      const uploadRes = await client.uploadImportFile(file);
      const jobId = uploadRes.data.jobId;

      // 2️⃣ Preview
      const previewRes = await client.previewImport(jobId);
      setPreviewData(previewRes.data.preview);

      // 3️⃣ Go to mapping
      navigate(`/imports/${jobId}/mapping`);
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = await client.downloadImportTemplate();

      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "product_import_template.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Template download failed", err);
    }
  };


  const handleContinue = () => {
    // In real app: navigate with jobId
    navigate('/imports/1/mapping');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bulk Import Products</h1>
        <p className="text-gray-600">Upload a CSV or Excel file to import multiple products</p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-6">
          <div className="flex justify-end mb-4">
            <Button variant="secondary" onClick={handleDownloadTemplate}>
              ⬇ Download Import Template
            </Button>
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Step 1: Upload File</h2>
            <FileUploader
              accept=".csv,.xlsx,.xls"
              onFileSelect={handleFileSelect}
              className="mb-4"
            />
            {uploadedFile && (
              <div className="text-sm text-gray-600">
                Selected file: {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)
              </div>
            )}
          </div>

          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Processing file...</p>
            </div>
          )}

          {previewData.length > 0 && (
            <div>
              <h3 className="text-md font-medium text-gray-900 mb-4">Preview (First 5 Rows)</h3>
              <Table
                columns={[
                  { header: 'SKU', key: 'sku' },
                  { header: 'Title', key: 'title' },
                  { header: 'Brand', key: 'brand' },
                  { header: 'Price', key: 'price' },
                ]}
                data={previewData}
              />
              <div className="mt-6 flex justify-end">
                <Button onClick={handleContinue}>
                  Continue to Mapping →
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
