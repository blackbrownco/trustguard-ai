import { Request, Response } from 'express';
import { User } from '../models/User';
import { Role } from '../models/Role';
import { AuthUtils } from '../utils/jwt';
import { v4 as uuidv4 } from 'uuid';

interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

export class AuthController {
  // Register new user
  async register(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName, roleId }: RegisterRequest = req.body;

      // Validate required fields
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({
          error: 'Email, password, first name, and last name are required'
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(409).json({
          error: 'User with this email already exists'
        });
      }

      // Get default role (user) if not provided
      let role = roleId ? await Role.findByPk(roleId) : null;
      if (!role) {
        role = await Role.findOne({ where: { name: 'user' } });
        if (!role) {
          return res.status(500).json({
            error: 'Default role not found'
          });
        }
      }

      // Create new user
      const user = await User.create({
        id: `user_${uuidv4()}`,
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        role_id: role.id
      });

      // Generate token
      const token = AuthUtils.generateToken(user);

      // Return user data without password
      const userData = {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        fullName: user.full_name,
        roleId: user.role_id,
        isActive: user.is_active,
        createdAt: user.created_at
      };

      res.status(201).json({
        message: 'User registered successfully',
        user: userData,
        token
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Registration failed'
      });
    }
  }

  // Login user
  async login(req: Request, res: Response) {
    try {
      const { email, password }: LoginRequest = req.body;

      // Validate required fields
      if (!email || !password) {
        return res.status(400).json({
          error: 'Email and password are required'
        });
      }

      // Find user by email
      const user = await User.findOne({
        where: { email },
        include: [{
          model: Role,
          as: 'role'
        }]
      });

      if (!user) {
        return res.status(401).json({
          error: 'Invalid credentials'
        });
      }

      // Check if user is active
      if (!user.is_active) {
        return res.status(401).json({
          error: 'Account is deactivated'
        });
      }

      // Validate password
      const isValidPassword = await user.validatePassword(password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Invalid credentials'
        });
      }

      // Update last login
      await user.update({ last_login: new Date() });

      // Generate token
      const token = AuthUtils.generateToken(user);

      // Return user data without password
      const userData = {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        fullName: user.full_name,
        roleId: user.role_id,
        roleName: user.role?.name,
        isActive: user.is_active,
        lastLogin: user.last_login,
        createdAt: user.created_at
      };

      res.json({
        message: 'Login successful',
        user: userData,
        token
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Login failed'
      });
    }
  }

  // Get current user profile
  async getProfile(req: Request, res: Response) {
    try {
      const user = (req as any).user as User;
      
      const userData = {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        fullName: user.full_name,
        roleId: user.role_id,
        roleName: user.role?.name,
        isActive: user.is_active,
        lastLogin: user.last_login,
        createdAt: user.created_at
      };

      res.json({
        user: userData
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Failed to get profile'
      });
    }
  }

  // Update user profile
  async updateProfile(req: Request, res: Response) {
    try {
      const user = (req as any).user as User;
      const { firstName, lastName, email } = req.body;

      // Update user data
      const updates: any = {};
      if (firstName) updates.first_name = firstName;
      if (lastName) updates.last_name = lastName;
      if (email) updates.email = email;

      await user.update(updates);

      const updatedUser = {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        fullName: user.full_name,
        roleId: user.role_id,
        roleName: user.role?.name,
        isActive: user.is_active,
        lastLogin: user.last_login,
        createdAt: user.created_at
      };

      res.json({
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Failed to update profile'
      });
    }
  }

  // Change password
  async changePassword(req: Request, res: Response) {
    try {
      const user = (req as any).user as User;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          error: 'Current password and new password are required'
        });
      }

      // Validate current password
      const isValidPassword = await user.validatePassword(currentPassword);
      if (!isValidPassword) {
        return res.status(400).json({
          error: 'Current password is incorrect'
        });
      }

      // Update password
      await user.setPassword(newPassword);
      await user.save();

      res.json({
        message: 'Password changed successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Failed to change password'
      });
    }
  }

  // Logout (client-side token removal)
  async logout(req: Request, res: Response) {
    try {
      res.json({
        message: 'Logged out successfully'
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Logout failed'
      });
    }
  }
}