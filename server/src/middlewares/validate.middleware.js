export const validate = (schema) => (req, res, next) => {
  if (!schema || typeof schema.safeParse !== "function") {
    return next(new TypeError("A valid validation schema is required"));
  }

  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join(".") : "body",
      message: issue.message,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      data: { errors },
    });
  }

  return next();
};
