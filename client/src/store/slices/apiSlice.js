import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "../../config/env";
import { handleDemoRequest, isDemoMode } from "../../demo/demoStore";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem("token");
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  if (isDemoMode()) {
    return handleDemoRequest(args);
  }

  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    if (
      window.location.pathname !== "/login" &&
      window.location.pathname !== "/signup" &&
      window.location.pathname !== "/"
    ) {
      window.location.href = "/login";
    }
  }

  return result;
};

const ALL_TAGS = ["Dashboard", "Users", "Products", "Orders", "Stock"];

const resolveTagsFromUrl = (url = "") => {
  if (url.startsWith("/products")) return ["Products", "Stock", "Dashboard"];
  if (url.startsWith("/orders")) return ["Orders", "Products", "Stock", "Dashboard"];
  if (url.startsWith("/stock")) return ["Stock", "Products", "Dashboard"];
  if (url.startsWith("/users")) return ["Users", "Dashboard"];
  if (url.startsWith("/dashboard")) return ["Dashboard"];
  return ALL_TAGS;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ALL_TAGS,
  endpoints: (builder) => ({
    // Generic flexible hooks (kept for compatibility & smart tagging)
    getApi: builder.query({
      query: ({ url, params = {} }) => ({
        url,
        method: "GET",
        params,
      }),
      providesTags: (_result, _error, arg) => resolveTagsFromUrl(arg?.url),
    }),
    postApi: builder.mutation({
      query: ({ url, body }) => ({
        url,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, arg) =>
        arg?.url?.startsWith("/ai") ? [] : resolveTagsFromUrl(arg?.url),
    }),
    updateApi: builder.mutation({
      query: ({ url, data }) => ({
        url,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, arg) => resolveTagsFromUrl(arg?.url),
    }),
    deleteApi: builder.mutation({
      query: ({ url }) => ({
        url,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, arg) => resolveTagsFromUrl(arg?.url),
    }),

    // Dedicated domain endpoints with clean cache tags
    getDashboard: builder.query({
      query: () => "/dashboard/admin",
      providesTags: ["Dashboard"],
    }),
    getProducts: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => ({
        url: "/products",
        params: { page, limit },
      }),
      providesTags: ["Products"],
    }),
    createProduct: builder.mutation({
      query: (body) => ({
        url: "/products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Products", "Stock", "Dashboard"],
    }),
    updateProduct: builder.mutation({
      query: ({ id, data }) => ({
        url: `/products/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Products", "Stock", "Dashboard"],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Products", "Stock", "Dashboard"],
    }),
    getOrders: builder.query({
      query: () => "/orders",
      providesTags: ["Orders"],
    }),
    createOrder: builder.mutation({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Orders", "Products", "Stock", "Dashboard"],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/orders/${id}/status`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: ["Orders", "Dashboard"],
    }),
    getStockLogs: builder.query({
      query: ({ productId, changeType } = {}) => {
        const params = {};
        if (productId) params.productId = productId;
        if (changeType) params.changeType = changeType;
        return { url: "/stock/logs", params };
      },
      providesTags: ["Stock"],
    }),
    updateStock: builder.mutation({
      query: (body) => ({
        url: "/stock/update",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Stock", "Products", "Dashboard"],
    }),
    getUsersList: builder.query({
      query: ({ page = 1, limit = 10, role, search } = {}) => {
        const params = { page, limit };
        if (role) params.role = role;
        if (search) params.search = search;
        return { url: "/users", params };
      },
      providesTags: ["Users"],
    }),
    createUserAccount: builder.mutation({
      query: (body) => ({
        url: "/users",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Users", "Dashboard"],
    }),
    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: `/users/${id}/role`,
        method: "PUT",
        body: { role },
      }),
      invalidatesTags: ["Users"],
    }),
    deactivateUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users", "Dashboard"],
    }),
    askAiAssistant: builder.mutation({
      query: (message) => ({
        url: "/ai/chat",
        method: "POST",
        body: { message },
      }),
    }),
  }),
});

export const {
  useGetApiQuery,
  useLazyGetApiQuery,
  usePostApiMutation,
  useDeleteApiMutation,
  useUpdateApiMutation,
  useGetDashboardQuery,
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
  useGetStockLogsQuery,
  useUpdateStockMutation,
  useGetUsersListQuery,
  useCreateUserAccountMutation,
  useUpdateUserRoleMutation,
  useDeactivateUserMutation,
  useAskAiAssistantMutation,
} = apiSlice;
