const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateProduct = (values) => {
  const errors = {};

  if (!values.name?.trim()) {
    errors.name = "Product name is required";
  }

  if (!values.category?.trim()) {
    errors.category = "Category is required";
  }

  const price = Number(values.price);
  if (values.price === "" || !Number.isFinite(price) || price <= 0) {
    errors.price = "Enter a valid price greater than 0";
  }

  const stock = Number(values.stock);
  if (values.stock === "" || !Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
    errors.stock = "Stock must be a whole number (0 or higher)";
  }

  if (values.reorderLevel !== "" && values.reorderLevel !== undefined) {
    const reorder = Number(values.reorderLevel);
    if (!Number.isFinite(reorder) || reorder < 0 || !Number.isInteger(reorder)) {
      errors.reorderLevel = "Reorder level must be a non-negative integer";
    }
  }

  return errors;
};

export const validateSignup = (values) => {
  const errors = {};

  if (!values.name?.trim() || values.name.trim().length < 2) {
    errors.name = "Enter your full name";
  }

  if (!values.email?.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (!values.password || values.password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
};

export const validateUserCreate = (values) => {
  const errors = {};

  if (!values.name?.trim() || values.name.trim().length < 2) {
    errors.name = "Full name is required";
  }

  if (!values.email?.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Valid email address is required";
  }

  if (!values.password || values.password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  if (!values.role) {
    errors.role = "Select a user role";
  }

  return errors;
};

export const validateOrder = (values) => {
  const errors = {};

  if (!values.customerName?.trim()) {
    errors.customerName = "Customer name is required";
  }

  if (!values.customerEmail?.trim() || !EMAIL_REGEX.test(values.customerEmail.trim())) {
    errors.customerEmail = "Valid customer email is required";
  }

  if (values.customerPhone?.trim() && values.customerPhone.replace(/\D/g, "").length < 7) {
    errors.customerPhone = "Enter a valid phone number";
  }

  if (!Array.isArray(values.items) || values.items.length === 0) {
    errors.items = "Add at least one product line item";
  } else {
    const invalidItem = values.items.find(
      (item) => !item.product || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1
    );
    if (invalidItem) {
      errors.items = "Each item needs a product and whole quantity of at least 1";
    }
  }

  return errors;
};
