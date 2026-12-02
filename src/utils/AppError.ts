export type TError = {
  message: string;
  field?: string;
};

class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public errors?: TError[],
  ) {
    super(message);
    this.name = "AppError";

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
