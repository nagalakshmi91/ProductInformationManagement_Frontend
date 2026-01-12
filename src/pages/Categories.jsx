import React, { useEffect, useState } from "react";
import client from "../api_client";
import { Button, Input } from "../components/ui";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(false);

  /** Load categories */
  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await client.getCategories();
      setCategories(res.data);
    } catch (err) {
      console.error("Failed to load categories", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  /** Save (Create / Update) */
  const handleSave = async () => {
    if (!categoryName.trim()) return;

    try {
      if (selectedCategory) {
        await client.updateCategory(selectedCategory.id, {
          name: categoryName
        });
      } else {
        await client.createCategory({ name: categoryName });
      }

      setCategoryName("");
      setSelectedCategory(null);
      loadCategories();
    } catch (err) {
      console.error("Failed to save category", err);
    }
  };

  /** Delete */
  const handleDelete = async () => {
    if (!selectedCategory) return;

    try {
      await client.deleteCategory(selectedCategory.id);
      setSelectedCategory(null);
      setCategoryName("");
      loadCategories();
    } catch (err) {
      console.error("Failed to delete category", err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category List */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-lg font-semibold mb-4">
          Categories
        </h2>

        {loading && (
          <p className="text-gray-500">Loading...</p>
        )}

        {!loading && categories.length === 0 && (
          <p className="text-gray-500">
            No categories found
          </p>
        )}

        <div className="space-y-2">
          {categories.map(cat => (
            <div
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat);
                setCategoryName(cat.name);
              }}
              className={`p-2 rounded cursor-pointer ${
                selectedCategory?.id === cat.id
                  ? "bg-blue-100 text-blue-700"
                  : "hover:bg-gray-100"
              }`}
            >
              {cat.name}
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-lg font-semibold mb-4">
          {selectedCategory
            ? "Edit Category"
            : "Add Category"}
        </h2>

        <Input
          label="Category Name"
          value={categoryName}
          onChange={e =>
            setCategoryName(e.target.value)
          }
        />

        <div className="flex gap-3 mt-4">
          <Button onClick={handleSave}>
            {selectedCategory ? "Update" : "Create"}
          </Button>

          {selectedCategory && (
            <Button
              variant="danger"
              onClick={handleDelete}
            >
              Delete
            </Button>
          )}

          {selectedCategory && (
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedCategory(null);
                setCategoryName("");
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
