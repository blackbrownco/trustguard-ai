import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Role } from '../models/Role';

interface JwtPayload {
  userId: string;
  email: string;
  roleId: string;
}

export class AuthUtils {
  static generateToken(user: User): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      roleId: user.role_id
    };

    return jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret', {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });
  }

  static async verifyToken(token: string): Promise<JwtPayload | null> {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as JwtPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }

  static async getUserFromToken(token: string): Promise<User | null> {
    try {
      const decoded = await this.verifyToken(token);
      if (!decoded) return null;

      const user = await User.findByPk(decoded.userId, {
        include: [{
          model: Role,
          as: 'role'
        }]
      });

      return user && user.is_active ? user : null;
    } catch (error) {
      return null;
    }
  }
}

// Authentication middleware
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: 'Access token required'
      });
    }

    const user = await AuthUtils.getUserFromToken(token);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid or expired token'
      });
    }

    // Attach user to request
    (req as any).user = user;
    next();
  } catch (error) {
    res.status(500).json({
      error: 'Authentication failed'
    });
  }
};

// RBAC middleware
export const requirePermission = (permission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user as User;
      
      if (!user || !user.role) {
        return res.status(403).json({
          error: 'Insufficient permissions'
        });
      }

      // Parse permissions from role
      const permissions = JSON.parse(user.role.permissions || '[]');
      
      if (!permissions.includes(permission)) {
        return res.status(403).json({
          error: 'Insufficient permissions'
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        error: 'Permission check failed'
      });
    }
  };
};

// Role-based middleware
export const requireRole = (roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user as User;
      
      if (!user || !user.role) {
        return res.status(403).json({
          error: 'Insufficient permissions'
        });
      }

      if (!roles.includes(user.role.name)) {
        return res.status(403).json({
          error: 'Insufficient role permissions'
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        error: 'Role check failed'
      });
    }
  };
};