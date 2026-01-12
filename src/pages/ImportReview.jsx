import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Select, Input } from "../components/ui";
import api from "../api_client";

export default function ImportReview() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [duplicateStrategy, setDuplicateStrategy] = useState("skip");
  const [failureThreshold, setFailureThreshold] = useState(10);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.submitImport(id, {
        duplicateStrategy,
        failureThreshold
      });
      navigate(`/imports/${id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Review & Submit</h1>

      <div className="bg-white shadow rounded p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium">
            Duplicate SKU Strategy
          </label>
          <Select
            value={duplicateStrategy}
            onChange={e => setDuplicateStrategy(e.target.value)}
            options={[
              { value: "skip", label: "Skip duplicates" },
              { value: "overwrite", label: "Overwrite existing" },
              { value: "error", label: "Fail import" }
            ]}
          />
        </div>

        <div>
          <label className="block text-sm font-medium">
            Failure Threshold (%)
          </label>
          <Input
            type="number"
            min={0}
            max={100}
            value={failureThreshold}
            onChange={e => setFailureThreshold(+e.target.value)}
          />
        </div>

        <div className="flex justify-between pt-4">
          <Button
            variant="secondary"
            onClick={() => navigate(`/imports/${id}/mapping`)}
          >
            ← Back
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Submitting..." : "Submit Import"}
          </Button>
        </div>
      </div>
    </div>
  );
}
