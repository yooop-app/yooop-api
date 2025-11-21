import { User } from '../../models/';

// Extend Express Request interface to include user property (in order to have req.user available in routes)
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}
