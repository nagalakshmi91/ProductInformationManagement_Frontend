import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Table } from "../components/ui";
import api from "../api_client";

export default function ImportStatus() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await api.getImportStatus(id);
      setJob(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!job) return <p>Loading status...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Import Status</h1>

      <div className="bg-white shadow rounded p-6">
        <p><b>Status:</b> {job.status}</p>
        <p><b>Total Rows:</b> {job.total_rows}</p>
        <p><b>Processed:</b> {job.processed_rows}</p>
        <p><b>Success:</b> {job.success_count}</p>
        <p><b>Errors:</b> {job.error_count}</p>
      </div>

      {job.errors?.length > 0 && (
        <Table
          columns={[
            { header: "Row", key: "row_number" },
            { header: "SKU", key: "sku" },
            { header: "Error", key: "error_message" }
          ]}
          data={job.errors}
        />
      )}

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => navigate("/imports")}>
          ← Back
        </Button>
        <Button onClick={() => navigate("/products")}>
          View Products
        </Button>
      </div>
    </div>
  );
}
