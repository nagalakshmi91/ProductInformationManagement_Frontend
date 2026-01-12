import axios from "axios"; const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api"; const client = axios.create({ baseURL: API_BASE, timeout: 20000 }); client.interceptors.request.use(cfg => { const token = localStorage.getItem("pim_token"); if (token) cfg.headers.Authorization = `Bearer ${token}`; return cfg; }); export default {
    // Categories
    getCategories: () => client.get("/categories"),
    getProductCategories: (id) => client.get(`/products/${id}/categories`),
    createCategory: (payload) => client.post("/categories", payload),
    updateCategory: (id, payload) => client.put(`/categories/${id}`, payload),
    deleteCategory: (id) => client.delete(`/categories/${id}`),

    // Channels
    getChannels: () => client.get("/channels"),
    getProductChannels: (id) => client.get(`/products/${id}/channels`),

    // Products
    getProducts: (params = {}) => client.get("/products", { params }),
    getProduct: (id) => client.get(`/products/${id}`),
    createProduct: (payload) => client.post("/products", payload),
    updateProduct: (id, payload) => client.put(`/products/${id}`, payload),

    //Pricing & Inventory
    getProductPricing: (id) => client.get(`/products/${id}/pricing`),

    // Product Media
    uploadProductMedia: (productId, files) => {
        const formData = new FormData();
        files.forEach(file => formData.append("files", file));

        return client.post(
            `/products/${productId}/media`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
        );
    },
    //Media
    getAllMedia: () => client.get("/media"),
    deleteMedia: (id) => client.delete(`/media/${id}`),

    //Import
    uploadImportFile: (file) => {
        const formData = new FormData();
        formData.append("file", file);

        return client.post(
            "/imports/upload",
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
        );
    },

    previewImport: (importId) =>
        client.get(`/imports/${importId}/preview`),

    saveImportMapping: (importId, mappings) =>
        client.post(`/imports/${importId}/mapping`, { mappings }),

    submitImport: (importId, payload) =>
        client.post(`/imports/${importId}/submit`, payload),

    getImportStatus: (importId) =>
        client.get(`/imports/${importId}`),

    downloadImportTemplate: () =>
        client.get("/imports/template", { responseType: "blob" }),

};