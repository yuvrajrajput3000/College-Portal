// ✅ Success
export const successResponse = (res, data = null, message = "Success", statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

// ❌ Error
export const errorResponse = (res, message = "Something went wrong", statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};

// Usage examples:
// successResponse(res, { user }, "Login successful")
// successResponse(res, null, "OTP sent", 201)
// errorResponse(res, "Invalid credentials", 401)
// errorResponse(res, "Not found", 404)