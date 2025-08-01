import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Middleware function that verifies JWT and sets req.user if valid
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    res.status(401).json({ message: 'No token provided' });
    return;
  }

  try {
    // Attempt to verify the token using the JWT secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    // Attach decoded user info to the request object
    (req as any).user = decoded; 
    next();
  } catch {
    res.status(403).json({ message: 'Invalid token' });
  }
};
